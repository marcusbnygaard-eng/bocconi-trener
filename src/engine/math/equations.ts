import { Frac } from '../../lib/frac';
import { lin, par, poly, setTex, signed, xMinus } from '../../lib/fmt';
import { F, I, N, S, T, gridPoints } from '../opt';
import type { Opt, Template } from '../types';

const coefTex = (a: number) => (a === 1 ? '' : a === -1 ? '-' : String(a));
const fsetOpt = (fs: Frac[]) => {
  const sorted = [...fs].sort((a, b) => a.value - b.value).filter((f, i, arr) => i === 0 || !f.eq(arr[i - 1]));
  return S(setTex(sorted), sorted.map((f) => f.value));
};
const opTex: Record<string, string> = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' };
const cmp = (v: number, op: string) => (op === '<' ? v < 0 : op === '>' ? v > 0 : op === '<=' ? v <= 0 : v >= 0);
const flip: Record<string, string> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };

/** solution set lo..hi inside or outside with inclusivity flags */
function region(inside: boolean, lo: number, loIn: boolean, hi: number, hiIn: boolean): Opt {
  if (inside) {
    return I(`${lo} ${loIn ? '\\le' : '<'} x ${hiIn ? '\\le' : '<'} ${hi}`, (x) => (loIn ? x >= lo : x > lo) && (hiIn ? x <= hi : x < hi));
  }
  return I(`x ${loIn ? '\\le' : '<'} ${lo} \\text{ or } x ${hiIn ? '\\ge' : '>'} ${hi}`, (x) => (loIn ? x <= lo : x < lo) || (hiIn ? x >= hi : x > hi));
}
export const gridAgrees = (opt: Opt, truth: (x: number) => boolean) => gridPoints.length > 0 && opt.key === I('', truth).key;

export const equations: Template[] = [
  {
    id: 'eq-linear',
    topic: 'equations',
    name: 'Linear equation',
    gen(r) {
      const a = r.intNZ(-5, 5), b = r.intNZ(-6, 6), c = r.int(-9, 9), x0 = r.int(-8, 8);
      let d;
      do d = r.intNZ(-5, 5);
      while (d === a);
      const e = a * (x0 + b) - c - d * x0;
      return {
        prompt: `Solve for $x$: $${coefTex(a)}(${xMinus(-b)})${signed(-c)} = ${lin(d, e)}$`,
        correct: N(x0),
        distractors: [
          F(new Frac(e - b + c, a - d)),
          a + d === 0 ? N(x0 + 1) : F(new Frac(e + c - a * b, a + d)),
          N(-x0),
          F(new Frac(e + c + a * b, a - d)),
          F(new Frac(e - c - a * b, a - d)),
        ],
        explanation: [
          `Expand: $${lin(a, a * b)}${signed(-c)} = ${lin(d, e)}$.`,
          `Collect $x$-terms on the left and constants on the right: $${coefTex(a - d)}x = ${e} ${signed(c)} ${signed(-a * b)} = ${e + c - a * b}$.`,
          `Divide by $${a - d}$: $x = ${x0}$.`,
        ],
        check: () => a * (x0 + b) - c === d * x0 + e,
      };
    },
  },
  {
    id: 'eq-quadratic',
    topic: 'equations',
    name: 'Quadratic equation',
    gen(r) {
      const k = r.pick([1, 1, 2, 3, -1]);
      let r1, r2;
      do [r1, r2] = [r.int(-7, 7), r.int(-7, 7)];
      while (r1 === r2 || r1 === -r2);
      const B = -k * (r1 + r2), Cc = k * r1 * r2;
      const so = (vals: number[]) => S(setTex([...new Set(vals)].sort((a, b) => a - b)), vals);
      return {
        prompt: `Find all real solutions of $${poly([k, B, Cc])} = 0$.`,
        correct: so([r1, r2]),
        distractors: [so([-r1, -r2]), so([r1, -r2]), so([-r1, r2]), T('No real solutions'), so([r1 + r2, r1 * r2])],
        fallback: (i) => so([r1 + i + 1, r2]),
        explanation: [
          k !== 1 ? `Divide by $${k}$: $${poly([1, -(r1 + r2), r1 * r2])} = 0$.` : `Look for two numbers with sum $${r1 + r2}$ and product $${r1 * r2}$.`,
          `Factor: $(${xMinus(r1)})(${xMinus(r2)}) = 0$, so $x = ${r1}$ or $x = ${r2}$.`,
        ],
        check: () => [r1, r2].every((x) => k * x * x + B * x + Cc === 0) && B * B - 4 * k * Cc > 0,
      };
    },
  },
  {
    id: 'eq-quad-ineq',
    topic: 'equations',
    name: 'Quadratic inequality',
    gen(r) {
      let r1, r2;
      do [r1, r2] = [r.int(-6, 7), r.int(-6, 7)];
      while (r1 >= r2);
      const op = r.pick(['<', '>', '<=', '>=']);
      const neg = r.bool(0.35);
      const inside = op === '<' || op === '<=';
      const strict = op === '<' || op === '>';
      const shown = neg ? `${poly([-1, r1 + r2, -r1 * r2])} ${opTex[flip[op]]} 0` : `${poly([1, -(r1 + r2), r1 * r2])} ${opTex[op]} 0`;
      const correct = region(inside, r1, !strict, r2, !strict);
      const half = inside ? I(`x ${strict ? '<' : '\\le'} ${r2}`, (x) => (strict ? x < r2 : x <= r2)) : I(`x ${strict ? '>' : '\\ge'} ${r2}`, (x) => (strict ? x > r2 : x >= r2));
      return {
        prompt: `Solve the inequality $${shown}$.`,
        correct,
        distractors: [region(!inside, r1, !strict, r2, !strict), region(inside, r1, strict, r2, strict), region(inside, -r2, !strict, -r1, !strict), half, region(!inside, r1, strict, r2, strict)],
        explanation: [
          neg ? `Multiply by $-1$ and flip the inequality: $${poly([1, -(r1 + r2), r1 * r2])} ${opTex[op]} 0$.` : `The parabola opens upwards.`,
          `Roots: $(${xMinus(r1)})(${xMinus(r2)}) = 0 \\Rightarrow x = ${r1},\\ x = ${r2}$.`,
          `An upward parabola is negative between the roots and positive outside them, so the answer is $${correct.text.slice(1, -1)}$.`,
        ],
        check: () => gridAgrees(correct, (x) => cmp((neg ? -1 : 1) * (x * x - (r1 + r2) * x + r1 * r2), neg ? flip[op] : op)),
      };
    },
  },
  {
    id: 'eq-system',
    topic: 'equations',
    name: 'Linear system 2×2',
    gen(r) {
      const x0 = r.int(-6, 6), y0 = r.int(-6, 6);
      let a1, b1, a2, b2;
      do [a1, b1, a2, b2] = [r.intNZ(-5, 5), r.intNZ(-5, 5), r.intNZ(-5, 5), r.intNZ(-5, 5)];
      while (a1 * b2 - a2 * b1 === 0);
      const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
      const eqTex = (a: number, b: number, c: number) => `${coefTex(a)}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${c}`;
      const asks: [string, number][] = [['x + y', x0 + y0], ['x - y', x0 - y0], ['xy', x0 * y0]];
      const [ask, val] = r.pick(asks);
      const pool = [x0 + y0, x0 - y0, x0 * y0, y0 - x0, -(x0 + y0), x0, y0, x0 + y0 + 1].filter((v) => v !== val);
      return {
        prompt: `If $\\begin{cases} ${eqTex(a1, b1, c1)} \\\\ ${eqTex(a2, b2, c2)} \\end{cases}$, what is $${ask}$?`,
        correct: N(val),
        distractors: pool.map((v) => N(v)),
        explanation: [
          `Eliminate one variable (e.g. multiply the equations so the $y$-coefficients cancel), or use substitution.`,
          `The solution is $x = ${x0}$, $y = ${y0}$. Check in both equations.`,
          `So $${ask} = ${val}$.`,
        ],
        check: () => {
          const det = a1 * b2 - a2 * b1;
          const x = (c1 * b2 - b1 * c2) / det, y = (a1 * c2 - a2 * c1) / det;
          const v = ask === 'x + y' ? x + y : ask === 'x - y' ? x - y : x * y;
          return Math.abs(v - val) < 1e-9;
        },
      };
    },
  },
  {
    id: 'eq-abs',
    topic: 'equations',
    name: 'Absolute value equation',
    gen(r) {
      const a = r.intNZ(-4, 4), b = r.int(-8, 8), c0 = r.int(1, 9);
      const noSol = r.bool(0.2);
      const c = noSol ? -c0 : c0;
      const x1 = new Frac(c0 - b, a), x2 = new Frac(-c0 - b, a);
      const shown = `\\left|${lin(a, b)}\\right| = ${c}`;
      const NS = T('No solution');
      const sols = fsetOpt([x1, x2]);
      return {
        prompt: `Find all solutions of $${shown}$.`,
        correct: noSol ? NS : sols,
        distractors: noSol
          ? [sols, fsetOpt([new Frac(c - b, a)]), fsetOpt([new Frac(-b, a)]), fsetOpt([new Frac(c - b, a), new Frac(-c - b, a)].map((f) => f.neg()))]
          : [fsetOpt([x1]), fsetOpt([x2]), fsetOpt([new Frac(c0 - b, a), new Frac(c0 + b, a)]), NS, fsetOpt([x1, x1.neg()]), fsetOpt([new Frac(b - c0, a), new Frac(b + c0, a)])],
        fallback: (i) => fsetOpt([x1.add(i + 1), x2]),
        explanation: noSol
          ? [`An absolute value is never negative, so $|\\ldots| = ${c}$ has no solution.`]
          : [
              `Split into two cases: $${lin(a, b)} = ${c0}$ or $${lin(a, b)} = -${c0}$.`,
              `Case 1: $x = ${x1.tex()}$. Case 2: $x = ${x2.tex()}$.`,
            ],
        check: () => {
          if (noSol) return c < 0;
          return [x1, x2].every((x) => x.mul(a).add(b).abs().eq(c)) && !x1.eq(x2);
        },
      };
    },
  },
  {
    id: 'eq-abs-ineq',
    topic: 'equations',
    name: 'Absolute value inequality',
    gen(r) {
      const a = r.intNZ(-6, 6), b = r.int(1, 6);
      const op = r.pick(['<', '>', '<=', '>=']);
      const inside = op === '<' || op === '<=';
      const strict = op === '<' || op === '>';
      const correct = region(inside, a - b, !strict, a + b, !strict);
      return {
        prompt: `Solve $\\left|${xMinus(a)}\\right| ${opTex[op]} ${b}$.`,
        correct,
        distractors: [
          region(inside, -a - b, !strict, -a + b, !strict),
          region(!inside, a - b, !strict, a + b, !strict),
          region(inside, a - b, strict, a + b, strict),
          inside ? I(`x ${strict ? '<' : '\\le'} ${a + b}`, (x) => (strict ? x < a + b : x <= a + b)) : I(`x ${strict ? '>' : '\\ge'} ${a + b}`, (x) => (strict ? x > a + b : x >= a + b)),
          region(inside, a - 2 * b, !strict, a + 2 * b, !strict),
        ],
        explanation: [
          `$|x - c| ${opTex[op]} b$ means the distance from $x$ to $c = ${a}$ is ${inside ? 'less' : 'greater'} than ${strict ? '' : 'or equal to '}$${b}$.`,
          `Endpoints: $${a} - ${b} = ${a - b}$ and $${a} + ${b} = ${a + b}$, so $${correct.text.slice(1, -1)}$.`,
        ],
        check: () => gridAgrees(correct, (x) => cmp(Math.abs(x - a) - b, op)),
      };
    },
  },
  {
    id: 'eq-rational-ineq',
    topic: 'equations',
    name: 'Rational inequality (domain!)',
    gen(r) {
      let a, b;
      do [a, b] = [r.int(-6, 6), r.int(-6, 6)];
      while (a === b);
      const op = r.pick(['>=', '<=', '>=', '<=', '<', '>']);
      const inside = op === '<' || op === '<=';
      const incA = op === '>=' || op === '<=';
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const build = (inc: boolean, incB: boolean, ins = inside) => region(ins, lo, lo === a ? inc : incB, hi, hi === a ? inc : incB);
      const correct = build(incA, false);
      return {
        prompt: `Solve $\\dfrac{${xMinus(a)}}{${xMinus(b)}} ${opTex[op]} 0$.`,
        correct,
        distractors: [build(incA, true), build(incA, false, !inside), build(!incA, true), build(!incA, false), region(inside, -hi, true, -lo, false)],
        explanation: [
          `Domain: $x \\neq ${b}$ (the denominator cannot be $0$). Critical points: $x = ${a}$ (numerator) and $x = ${b}$.`,
          `Sign chart: the fraction is positive outside $[${lo}, ${hi}]$ and negative between.`,
          `${incA ? `$x = ${a}$ is included (fraction equals $0$), ` : ''}$x = ${b}$ is always excluded. Answer: $${correct.text.slice(1, -1)}$.`,
        ],
        check: () => gridAgrees(correct, (x) => x !== b && cmp((x - a) / (x - b), op)),
      };
    },
  },
  {
    id: 'eq-irrational',
    topic: 'equations',
    name: 'Radical equation (extraneous root)',
    gen(r) {
      const b = r.int(-3, 3);
      const sMin = Math.max(2 - b, -b);
      const s = r.int(sMin, sMin + 5);
      const t = 1 - 2 * b - s;
      const a = b * b - s * t;
      const so = (vals: number[]) => S(setTex([...new Set(vals)].sort((x, y) => x - y)), vals);
      return {
        prompt: `Find the solution set of $\\sqrt{${xMinus(-a)}} = ${xMinus(-b)}$.`,
        correct: so([s]),
        distractors: [so([s, t]), so([t]), T('No real solution'), so([-s]), so([s + 1])],
        fallback: (i) => so([s + i + 2]),
        explanation: [
          `Square both sides: $${xMinus(-a)} = (${xMinus(-b)})^2 \\Rightarrow ${poly([1, 2 * b - 1, b * b - a])} = 0$, roots $x = ${s}$ and $x = ${t}$.`,
          `Condition: the right side must be $\\ge 0$, i.e. $x \\ge ${-b}$.`,
          `$x = ${t}$ gives $${xMinus(-b).replace('x', par(t))} = ${t + b} < 0$, so it is extraneous. Only $x = ${s}$ works.`,
        ],
        check: () => Math.sqrt(s + a) === s + b && t + a >= 0 && Math.sqrt(t + a) !== t + b,
      };
    },
  },
  {
    id: 'eq-discriminant',
    topic: 'equations',
    name: 'Discriminant / parameter',
    gen(r) {
      const p = r.pick([1, 1, 2, 3]), mm = r.int(1, 6);
      const q = p * mm * mm;
      const k = 2 * p * mm;
      const pm = (v: number) => S(`k = \\pm ${v}`, [v, -v]);
      return {
        prompt: `For which values of $k$ does $${poly([p, 0, q]).replace(/ \+ /, ' + kx + ')} = 0$ have exactly one real solution?`,
        correct: pm(k),
        distractors: [S(`k = ${k}`, [k]), pm(p * mm), pm(2 * k), pm(2 * mm * mm), pm(k * k)],
        fallback: (i) => pm(k + i + 1),
        explanation: [
          `Exactly one solution $\\iff$ discriminant $= 0$: $k^2 - 4\\cdot ${p}\\cdot ${q} = 0$.`,
          `$k^2 = ${k * k} \\Rightarrow k = \\pm ${k}$ (don't forget the negative root).`,
        ],
        check: () => k * k - 4 * p * q === 0 && (-k) ** 2 - 4 * p * q === 0,
      };
    },
  },
];
