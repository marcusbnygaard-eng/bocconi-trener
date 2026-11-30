import { Frac } from '../../lib/frac';
import { num, setTex, xMinus } from '../../lib/fmt';
import { F, I, N, S, T } from '../opt';
import { approx } from '../mathutil';
import { gridAgrees } from './equations';
import type { Template } from '../types';

const logB = (b: number) => (b === 10 ? '\\log_{10}' : `\\log_{${b}}`);

export const explog: Template[] = [
  {
    id: 'log-eval',
    topic: 'explog',
    name: 'Evaluate logarithms',
    gen(r) {
      const b = r.pick([2, 3, 5, 10]);
      const m = r.int(1, b === 2 ? 6 : b === 10 ? 4 : 4);
      const c = r.pick([2, 3, 4, 5].filter((x) => x !== b));
      const n = r.int(1, 3);
      const half = r.bool(0.4);
      const d = r.pick([2, 3, 7]);
      const ans = new Frac(2 * (m - n) + (half ? 1 : 0), 2);
      const h = half ? 1 : 0;
      const o = (v: number) => F(new Frac(2 * v + h, 2));
      return {
        prompt: `Compute $${logB(b)} ${b ** m} + ${logB(c)} \\dfrac{1}{${c ** n}}${half ? ` + ${logB(d)}\\sqrt{${d}}` : ''}$.`,
        correct: F(ans),
        distractors: [o(m + n), o(n - m), o(m * n), o(-m - n), F(new Frac(2 * (m - n), 2))],
        explanation: [
          `$${logB(b)} ${b ** m} = ${m}$ because $${b}^{${m}} = ${b ** m}$.`,
          `$${logB(c)} \\dfrac{1}{${c ** n}} = ${logB(c)} ${c}^{-${n}} = -${n}$.`,
          ...(half ? [`$${logB(d)}\\sqrt{${d}} = ${logB(d)} ${d}^{1/2} = \\tfrac12$.`] : []),
          `Total: $${ans.tex()}$.`,
        ],
        check: () => approx(Math.log(b ** m) / Math.log(b) + Math.log(1 / c ** n) / Math.log(c) + (half ? Math.log(Math.sqrt(d)) / Math.log(d) : 0), ans.value),
      };
    },
  },
  {
    id: 'log-props',
    topic: 'explog',
    name: 'Properties of logarithms',
    gen(r) {
      const p = r.int(1, 5), q = r.intNZ(-3, 5), m = r.int(2, 3), n = r.int(1, 3);
      const vB = r.bool(0.4);
      const ans = vB ? new Frac(2 * m * p + q, 2) : new Frac(m * p - n * q);
      return {
        prompt: vB
          ? `If $\\log_a x = ${p}$ and $\\log_a y = ${q}$, what is $\\log_a\\left(x^{${m}}\\sqrt{y}\\right)$?`
          : `If $\\log_a x = ${p}$ and $\\log_a y = ${q}$, what is $\\log_a\\left(\\dfrac{x^{${m}}}{y^{${n}}}\\right)$?`,
        correct: F(ans),
        distractors: vB
          ? [N(m * p + 2 * q), F(new Frac(m * (2 * p + q), 2)), F(new Frac(2 * p ** m + q, 2)), F(new Frac(m * p * q, 2)), N(m * p - q)]
          : [N(m * p + n * q), N(p ** m - q ** n), N(m * q - n * p), F(new Frac(m * p, n * q)), N((m - n) * (p - q))],
        explanation: vB
          ? [`$\\log_a(x^{${m}}\\sqrt{y}) = ${m}\\log_a x + \\tfrac12\\log_a y$.`, `$= ${m}\\cdot ${p} + \\tfrac12\\cdot (${q}) = ${ans.tex()}$.`]
          : [`$\\log_a\\dfrac{x^{${m}}}{y^{${n}}} = ${m}\\log_a x - ${n}\\log_a y$.`, `$= ${m}\\cdot ${p} - ${n}\\cdot (${q}) = ${ans.tex()}$.`],
        check: () => {
          const x = 2 ** p, y = 2 ** q;
          const v = vB ? Math.log2(x ** m * Math.sqrt(y)) : Math.log2(x ** m / y ** n);
          return approx(v, ans.value);
        },
      };
    },
  },
  {
    id: 'exp-equation',
    topic: 'explog',
    name: 'Exponential equation',
    gen(r) {
      const b = r.pick([2, 3]);
      const pool = b === 2 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4];
      let u, v;
      do [u, v] = [r.pick(pool), r.pick(pool)];
      while (u === v);
      const recip = r.bool(0.3);
      const ve = recip ? -v : v;
      const mm = r.intNZ(-4, 4), n = r.intNZ(-4, 4);
      const ans = new Frac(ve * n - u * mm, u - ve);
      const rhsBase = recip ? `\\left(\\frac{1}{${b ** v}}\\right)` : `${b ** v}`;
      return {
        prompt: `Solve $${b ** u}^{${xMinus(-mm)}} = ${rhsBase}^{${xMinus(-n)}}$.`,
        correct: F(ans),
        distractors: [F(new Frac(u * mm - ve * n, u - ve)), F(new Frac(ve * n - u * mm, u + ve === 0 ? 1 : u + ve)), N(n - mm), F(new Frac(n - mm, u - ve)), F(new Frac(ve * mm - u * n, u - ve))],
        explanation: [
          `Write both sides as powers of $${b}$: $${b ** u} = ${b}^{${u}}$, $${recip ? `\\frac{1}{${b ** v}} = ${b}^{-${v}}` : `${b ** v} = ${b}^{${v}}`}$.`,
          `Equal bases $\\Rightarrow$ equal exponents: $${u}(${xMinus(-mm)}) = ${ve}(${xMinus(-n)})$.`,
          `$${u - ve}x = ${ve * n - u * mm} \\Rightarrow x = ${ans.tex()}$.`,
        ],
        check: () => ans.add(mm).mul(u).eq(ans.add(n).mul(ve)),
      };
    },
  },
  {
    id: 'log-equation-domain',
    topic: 'explog',
    name: 'Logarithmic equation (domain)',
    gen(r) {
      const a = r.int(1, 6), rr = r.int(a + 1, a + 6), s = rr - a, b = rr * s;
      const L = r.pick(['\\ln', '\\log_2', '\\log_{10}']);
      const so = (vals: number[]) => S(setTex([...new Set(vals)].sort((x, y) => x - y)), vals);
      return {
        prompt: `Solve $${L} x + ${L}(${xMinus(a)}) = ${L} ${b}$.`,
        correct: so([rr]),
        distractors: [so([rr, -s]), so([-s]), T('No solution'), so([b]), so([rr + a])],
        fallback: (i) => so([rr + i + 1]),
        explanation: [
          `Domain: $x > 0$ and $x > ${a}$, so $x > ${a}$.`,
          `$${L}\\big(x(${xMinus(a)})\\big) = ${L} ${b} \\Rightarrow x^2 - ${a}x - ${b} = 0 \\Rightarrow x = ${rr}$ or $x = ${-s}$.`,
          `$x = ${-s}$ is outside the domain, so only $x = ${rr}$.`,
        ],
        check: () => rr > 0 && rr - a > 0 && rr * (rr - a) === b && -s <= a,
      };
    },
  },
  {
    id: 'log-change-base',
    topic: 'explog',
    name: 'Change of base',
    gen(r) {
      const b = r.pick([2, 3, 5]);
      const m = r.int(2, b === 2 ? 4 : 3);
      let n;
      do n = r.int(1, b === 2 ? 7 : b === 3 ? 6 : 4);
      while (n === m);
      const inv = r.bool(0.25);
      const ans = new Frac(inv ? -n : n, m);
      const base = inv ? `\\frac{1}{${b ** m}}` : `${b ** m}`;
      return {
        prompt: `Compute $\\log_{${base}} ${b ** n}$.`,
        correct: F(ans),
        distractors: [F(new Frac(inv ? -m : m, n)), N(n * m), N(n - m), F(ans.neg()), F(new Frac(n + 1, m))],
        explanation: [
          `Write both numbers as powers of $${b}$: base $= ${b}^{${inv ? -m : m}}$, argument $= ${b}^{${n}}$.`,
          `$\\log_{${b}^{k}} ${b}^{n} = \\dfrac{n}{k} = \\dfrac{${n}}{${inv ? -m : m}} = ${ans.tex()}$.`,
        ],
        check: () => approx(Math.log(b ** n) / Math.log(inv ? 1 / b ** m : b ** m), ans.value),
      };
    },
  },
  {
    id: 'log-inequality',
    topic: 'explog',
    name: 'Logarithmic inequality',
    gen(r) {
      const a = r.int(-6, 6), k = r.int(1, 4), half = r.bool(0.45);
      const hi = a + 2 ** k;
      const correct = I(`${a} < x < ${hi}`, (x) => x > a && x < hi);
      return {
        prompt: half ? `Solve $\\log_{1/2}(${xMinus(a)}) > -${k}$.` : `Solve $\\log_2(${xMinus(a)}) < ${k}$.`,
        correct,
        distractors: [
          I(`x < ${hi}`, (x) => x < hi),
          I(`${a} < x < ${a + 2 * k}`, (x) => x > a && x < a + 2 * k),
          I(`x > ${hi}`, (x) => x > hi),
          I(`${a} \\le x < ${hi}`, (x) => x >= a && x < hi),
          I(`${a} < x < ${2 ** k}`, (x) => x > a && x < 2 ** k),
        ],
        fallback: (i) => I(`${a} < x < ${hi + i + 1}`, (x) => x > a && x < hi + i + 1),
        explanation: [
          `Domain: $${xMinus(a)} > 0 \\iff x > ${a}$.`,
          half
            ? `Base $\\tfrac12 < 1$, so the function is decreasing and the inequality flips: $${xMinus(a)} < \\left(\\tfrac12\\right)^{-${k}} = ${2 ** k}$.`
            : `Base $2 > 1$ keeps the direction: $${xMinus(a)} < 2^{${k}} = ${2 ** k}$.`,
          `Combine with the domain: $${a} < x < ${hi}$.`,
        ],
        check: () =>
          gridAgrees(correct, (x) => {
            if (x - a <= 0) return false;
            return half ? Math.log(x - a) / Math.log(0.5) > -k + 1e-9 : Math.log2(x - a) < k - 1e-9;
          }),
      };
    },
  },
  {
    id: 'exp-growth',
    topic: 'explog',
    name: 'Exponential growth/decay',
    gen(r) {
      const T0 = r.int(2, 6), j = r.int(2, 5), decay = r.bool(0.4);
      const N0 = decay ? r.pick([1, 3, 5, 25]) * 2 ** 6 * 10 : r.pick([50, 100, 200, 300, 500]);
      const t = T0 * j;
      const ans = decay ? N0 / 2 ** j : N0 * 2 ** j;
      return {
        prompt: decay
          ? `A substance has a half-life of ${T0} hours. A sample has mass $${num(N0)}$ mg. What is its mass after ${t} hours?`
          : `A bacteria population doubles every ${T0} hours. It starts at $${num(N0)}$. How large is it after ${t} hours?`,
        correct: N(ans),
        distractors: decay
          ? [N(N0 / (2 * j)), N(N0 / 2 ** (j - 1)), N(N0 / 2 ** (j + 1)), N(N0 / j), N(N0 - (N0 / 2) * (j - 1))]
          : [N(N0 * 2 * j), N(N0 * 2 ** (j - 1)), N(N0 * 2 ** (j + 1)), N(N0 + N0 * j), N(N0 * j * j)],
        explanation: [
          `Number of ${decay ? 'half-lives' : 'doubling periods'}: $${t} / ${T0} = ${j}$.`,
          `$${num(N0)} \\cdot ${decay ? '\\left(\\tfrac12\\right)' : '2'}^{${j}} = ${num(ans)}$.`,
        ],
        check: () => {
          let v = N0;
          for (let h = T0; h <= t; h += T0) v = decay ? v / 2 : v * 2;
          return approx(v, ans);
        },
      };
    },
  },
];
