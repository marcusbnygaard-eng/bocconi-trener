import { Frac } from '../../lib/frac';
import { lin, par, poly, signed, sqrtTex, xMinus } from '../../lib/fmt';
import { E, F, N, X } from '../opt';
import { approx, polyDivide } from '../mathutil';
import type { Opt, Template } from '../types';

const powOpt = (e: number): Opt => ({ text: `$${e === 0 ? '1' : e === 1 ? 'x' : `x^{${e}}`}$`, key: 'n:' + e });

export const algebra: Template[] = [
  {
    id: 'alg-poly-eval',
    topic: 'algebra',
    name: 'Evaluate a polynomial',
    gen(r) {
      const a = r.intNZ(-3, 3), b = r.int(-6, 6), c = r.int(-6, 6), d = r.intNZ(-9, 9);
      const k = r.pick([-3, -2, -1, 2, 3]);
      const p = (x: number) => a * x ** 3 + b * x ** 2 + c * x + d;
      const val = p(k);
      const t = [a * k ** 3, b * k ** 2, c * k];
      return {
        prompt: `Let $p(x) = ${poly([a, b, c, d])}$. What is the value of $p(${k})$?`,
        correct: N(val),
        distractors: [N(p(-k)), N(val - d), N(a * k ** 3 + b * 2 * k + c * k + d), N(a * 3 * k + b * k * k + c * k + d), N(-val)],
        explanation: [
          `Substitute $x = ${k}$ term by term. Odd powers of a negative number are negative.`,
          `$${a}\\cdot${par(k)}^3 = ${t[0]}$, $\\;${b}\\cdot${par(k)}^2 = ${t[1]}$, $\\;${c}\\cdot${par(k)} = ${t[2]}$`,
          `$p(${k}) = ${t[0]}${signed(t[1])}${signed(t[2])}${signed(d)} = ${val}$`,
        ],
        check: () => ((a * k + b) * k + c) * k + d === val,
      };
    },
  },
  {
    id: 'alg-remainder',
    topic: 'algebra',
    name: 'Remainder theorem',
    gen(r) {
      const b = r.int(-5, 5), c = r.int(-6, 6), d = r.intNZ(-9, 9);
      const k = r.intNZ(-3, 3);
      const p = (x: number) => x ** 3 + b * x ** 2 + c * x + d;
      const rem = p(k);
      return {
        prompt: `What is the remainder when $p(x) = ${poly([1, b, c, d])}$ is divided by $${xMinus(k)}$?`,
        correct: N(rem),
        distractors: [N(p(-k)), N(d), N(-rem), N(rem - d), N(p(k) + 2 * d)],
        explanation: [
          `Remainder theorem: the remainder of $p(x)$ divided by $(x - a)$ is $p(a)$.`,
          `Here $${xMinus(k)} = x - ${par(k)}$, so $a = ${k}$ (watch the sign!).`,
          `$p(${k}) = ${par(k)}^3${signed(b)}\\cdot${par(k)}^2${signed(c)}\\cdot${par(k)}${signed(d)} = ${rem}$`,
        ],
        check: () => polyDivide([1, b, c, d], [1, -k])[1][0] === rem,
      };
    },
  },
  {
    id: 'alg-exponents',
    topic: 'algebra',
    name: 'Rules of exponents',
    gen(r) {
      const m = r.int(2, 4), n = r.int(2, 3), p = r.intNZ(-3, 5), q = r.int(1, 9);
      const e = m * n + p - q;
      return {
        prompt: `For $x > 0$, simplify $\\dfrac{(x^{${m}})^{${n}}\\cdot x^{${p}}}{x^{${q}}}$.`,
        correct: powOpt(e),
        distractors: [powOpt(m + n + p - q), powOpt(m * n + p + q), powOpt(m * n * p - q), powOpt(m ** n + p - q), powOpt(m * n - p - q)],
        explanation: [
          `Power of a power multiplies exponents: $(x^{${m}})^{${n}} = x^{${m * n}}$.`,
          `Multiplying adds exponents, dividing subtracts: $${m * n} ${signed(p)} - ${q} = ${e}$.`,
          `Answer: $x^{${e}}$.`,
        ],
        check: () => approx(((1.1 ** m) ** n * 1.1 ** p) / 1.1 ** q, 1.1 ** e),
      };
    },
  },
  {
    id: 'alg-radicals',
    topic: 'algebra',
    name: 'Simplify radicals',
    gen(r) {
      const rad = r.pick([2, 3, 5, 6, 7]);
      let a, b, c;
      do {
        [a, b, c] = [r.int(1, 6), r.int(1, 6), r.int(1, 6)];
      } while (a === b || b === c || a === c || a + b - c === 0);
      const k = a + b - c;
      const inner = (a * a + b * b - c * c) * rad;
      const ds = [X(sqrtTex(rad, a + b + c), (a + b + c) * Math.sqrt(rad)), N(k * rad), X(sqrtTex(rad, -k), -k * Math.sqrt(rad)), X(sqrtTex(rad, a - b + c), (a - b + c) * Math.sqrt(rad))];
      if (inner > 0) ds.unshift(X(`\\sqrt{${inner}}`, Math.sqrt(inner)));
      return {
        prompt: `Simplify $\\sqrt{${a * a * rad}} + \\sqrt{${b * b * rad}} - \\sqrt{${c * c * rad}}$.`,
        correct: X(sqrtTex(rad, k), k * Math.sqrt(rad)),
        distractors: ds,
        fallback: (i) => X(sqrtTex(rad, k + i + 1), (k + i + 1) * Math.sqrt(rad)),
        explanation: [
          `Pull out square factors: $\\sqrt{${a * a * rad}} = ${a}\\sqrt{${rad}}$, $\\sqrt{${b * b * rad}} = ${b}\\sqrt{${rad}}$, $\\sqrt{${c * c * rad}} = ${c}\\sqrt{${rad}}$.`,
          `Combine like radicals: $(${a} + ${b} - ${c})\\sqrt{${rad}} = ${sqrtTex(rad, k)}$. (You may not add radicands: $\\sqrt{a} + \\sqrt{b} \\neq \\sqrt{a+b}$.)`,
        ],
        check: () => approx(Math.sqrt(a * a * rad) + Math.sqrt(b * b * rad) - Math.sqrt(c * c * rad), k * Math.sqrt(rad)),
      };
    },
  },
  {
    id: 'alg-identity',
    topic: 'algebra',
    name: 'Algebraic identities',
    gen(r) {
      let x, y;
      do {
        [x, y] = [r.intNZ(-6, 6), r.intNZ(-6, 6)];
      } while (x === y);
      const s = x + y, p = x * y;
      const v = r.int(0, 2);
      const asks = ['x^2 + y^2', '(x - y)^2', 'x^3 + y^3'];
      const vals = [x * x + y * y, (x - y) ** 2, x ** 3 + y ** 3];
      const dist = [
        [s * s + 2 * p, s * s, s * s - p, 2 * p - s * s, s - 2 * p],
        [s * s - 2 * p, s * s + 4 * p, s * s, 4 * p - s * s, s * s - 4],
        [s ** 3 + 3 * p * s, s ** 3 - p * s, s ** 3, s ** 3 - 3 * p, s ** 3 - 3 * p * p],
      ][v];
      const ids = ['x^2 + y^2 = (x+y)^2 - 2xy', '(x-y)^2 = (x+y)^2 - 4xy', 'x^3 + y^3 = (x+y)^3 - 3xy(x+y)'];
      const calc = [`${par(s)}^2 - 2\\cdot${par(p)}`, `${par(s)}^2 - 4\\cdot${par(p)}`, `${par(s)}^3 - 3\\cdot${par(p)}\\cdot${par(s)}`];
      return {
        prompt: `If $x + y = ${s}$ and $xy = ${p}$, what is the value of $${asks[v]}$?`,
        correct: N(vals[v]),
        distractors: dist.map((d) => N(d)),
        explanation: [`Use the identity $${ids[v]}$.`, `$${calc[v]} = ${vals[v]}$`],
        check: () => [x * x + y * y, x * x - 2 * x * y + y * y, x * x * x + y * y * y][v] === vals[v],
      };
    },
  },
  {
    id: 'alg-param-root',
    topic: 'algebra',
    name: 'Parameter from a given root',
    gen(r) {
      const k = r.intNZ(-4, 4), mm = r.intNZ(-7, 7);
      const c = -k * k - mm * k;
      return {
        prompt: `For which value of $m$ is $x = ${k}$ a solution of $x^2 + mx${signed(c)} = 0$?`,
        correct: N(mm),
        distractors: [N(-mm), F(new Frac(c - k * k, k)), N(-(k * k + c)), F(new Frac(k * k - c, k)), N(mm + 1)],
        explanation: [
          `Substitute $x = ${k}$: $${par(k)}^2 + m\\cdot${par(k)}${signed(c)} = 0$.`,
          `$${k * k + c}${k < 0 ? ' - ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}m = 0 \\Rightarrow m = ${mm}$`,
        ],
        check: () => k * k + mm * k + c === 0,
      };
    },
  },
  {
    id: 'alg-rational-simplify',
    topic: 'algebra',
    name: 'Simplify a rational expression',
    gen(r) {
      const a = r.int(1, 6);
      let b;
      do b = r.intNZ(-7, 7);
      while (b === a || b === -a);
      const fr = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;
      return {
        prompt: `Simplify $${fr(poly([1, 0, -a * a]), poly([1, a + b, a * b]))}$ where defined.`,
        correct: E(fr(xMinus(a), xMinus(-b)), (x) => (x - a) / (x + b)),
        distractors: [
          E(fr(xMinus(-a), xMinus(-b)), (x) => (x + a) / (x + b)),
          E(fr(xMinus(a), xMinus(b)), (x) => (x - a) / (x - b)),
          E(fr(xMinus(-a), xMinus(b)), (x) => (x + a) / (x - b)),
          E(fr(String(-a * a), lin(a + b, a * b)), (x) => (-a * a) / ((a + b) * x + a * b)),
          E(fr(xMinus(a), xMinus(-a)), (x) => (x - a) / (x + a)),
        ],
        explanation: [
          `Factor: numerator $x^2 - ${a * a} = (${xMinus(a)})(${xMinus(-a)})$ (difference of squares).`,
          `Denominator: $${poly([1, a + b, a * b])} = (${xMinus(-a)})(${xMinus(-b)})$ (two numbers with sum $${a + b}$ and product $${a * b}$).`,
          `Cancel the common factor $(${xMinus(-a)})$: result $${fr(xMinus(a), xMinus(-b))}$.`,
        ],
        check: () => [0.37, 2.9, -1.3].every((x) => approx((x * x - a * a) / (x * x + (a + b) * x + a * b), (x - a) / (x + b))),
      };
    },
  },
  {
    id: 'alg-rationalize',
    topic: 'algebra',
    name: 'Rationalize the denominator',
    gen(r) {
      const p = r.pick([5, 6, 7, 10, 11]);
      const q = r.pick([2, 3].filter((x) => x < p));
      const a = r.int(1, 12);
      const opt = (coefN: number, den: number, sg: 1 | -1): Opt => {
        const f = new Frac(coefN, den);
        const body = `\\sqrt{${p}} ${sg > 0 ? '+' : '-'} \\sqrt{${q}}`;
        const an = Math.abs(f.n);
        const top = an === 1 ? body : `${an}(${body})`;
        const tex = (f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`);
        return X(tex, f.value * (Math.sqrt(p) + sg * Math.sqrt(q)));
      };
      return {
        prompt: `Rationalize: $\\dfrac{${a}}{\\sqrt{${p}} - \\sqrt{${q}}}$ equals`,
        correct: opt(a, p - q, 1),
        distractors: [opt(a, p - q, -1), opt(a, p + q, 1), opt(a, q - p, 1), opt(a, p + q, -1), F(new Frac(a, p - q))],
        explanation: [
          `Multiply numerator and denominator by the conjugate $\\sqrt{${p}} + \\sqrt{${q}}$.`,
          `Denominator: $(\\sqrt{${p}})^2 - (\\sqrt{${q}})^2 = ${p} - ${q} = ${p - q}$.`,
          `Result: $\\dfrac{${a}(\\sqrt{${p}} + \\sqrt{${q}})}{${p - q}}$, simplified if possible.`,
        ],
        check: () => approx(a / (Math.sqrt(p) - Math.sqrt(q)), (a * (Math.sqrt(p) + Math.sqrt(q))) / (p - q)),
      };
    },
  },
];
