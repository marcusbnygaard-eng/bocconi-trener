import { Frac } from '../../lib/frac';
import { radTex, signed, sqrtTex } from '../../lib/fmt';
import { E, F, N, S, X } from '../opt';
import { approx } from '../mathutil';
import { piOpt } from './geometry';
import type { Opt, Template } from '../types';

const D2R = Math.PI / 180;
const BASE = [0, 0.5, Math.SQRT2 / 2, Math.sqrt(3) / 2, 1];
const VEC: [number, number, number][] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [2, 0, 0]];
/** exact value of sin/cos at multiple of 15/30/45 degrees as [n0, n2, n3] over 2 */
function exact(fn: 'sin' | 'cos', d: number): [number, number, number] {
  const v = fn === 'sin' ? Math.sin(d * D2R) : Math.cos(d * D2R);
  const i = BASE.findIndex((b) => Math.abs(Math.abs(v) - b) < 1e-9);
  const s = v < 0 ? -1 : 1;
  return VEC[i].map((x) => x * s) as [number, number, number];
}
const vval = (v: number[]) => (v[0] + v[1] * Math.SQRT2 + v[2] * Math.sqrt(3)) / 2;
function vtex(v: number[]): string {
  let [a, b, c] = v;
  let den = 2;
  if (a % 2 === 0 && b % 2 === 0 && c % 2 === 0) {
    [a, b, c] = [a / 2, b / 2, c / 2];
    den = 1;
  }
  const terms: [number, string][] = [];
  if (a) terms.push([a, '']);
  if (b) terms.push([b, '\\sqrt{2}']);
  if (c) terms.push([c, '\\sqrt{3}']);
  if (!terms.length) return '0';
  const t = (k: number, s: string) => (s === '' ? String(Math.abs(k)) : (Math.abs(k) === 1 ? '' : Math.abs(k)) + s);
  if (den === 1) return terms.map(([k, s], i) => (i === 0 ? (k < 0 ? '-' : '') : k < 0 ? ' - ' : ' + ') + t(k, s)).join('');
  if (terms.length === 1) return (terms[0][0] < 0 ? '-' : '') + `\\frac{${t(terms[0][0], terms[0][1])}}{2}`;
  return `\\frac{${terms.map(([k, s], i) => (i === 0 ? (k < 0 ? '-' : '') : k < 0 ? ' - ' : ' + ') + t(k, s)).join('')}}{2}`;
}
const vopt = (v: number[]): Opt => X(vtex(v), vval(v));
const add = (p: number[], q: number[], s = 1) => p.map((x, i) => x + s * q[i]);

const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
const angTex = (d: number, deg: boolean) => (deg ? `${d}^\\circ` : radTex(d));

export const trig: Template[] = [
  {
    id: 'trig-exact',
    topic: 'trig',
    name: 'Exact trigonometric values',
    gen(r) {
      const d1 = r.pick(ANGLES), d2 = r.pick(ANGLES);
      const deg = r.bool(0.35);
      const s = r.sign();
      const sv1 = exact('sin', d1), cv2 = exact('cos', d2);
      const ans = add(sv1, cv2, s);
      const absv = (v: number[]) => v.map(Math.abs);
      return {
        prompt: `Compute $\\sin\\left(${angTex(d1, deg)}\\right) ${s > 0 ? '+' : '-'} \\cos\\left(${angTex(d2, deg)}\\right)$.`,
        correct: vopt(ans),
        distractors: [
          vopt(add(exact('cos', d1), exact('sin', d2), s)),
          vopt(add(absv(sv1), absv(cv2), s)),
          vopt(ans.map((x) => -x)),
          vopt(add(sv1, cv2, -s)),
          vopt(add(sv1, exact('sin', d2), s)),
        ],
        fallback: (i) => vopt(add(ans, [i + 1, 0, 0])),
        explanation: [
          `$\\sin\\left(${angTex(d1, deg)}\\right) = ${vtex(sv1)}$ (check the quadrant for the sign).`,
          `$\\cos\\left(${angTex(d2, deg)}\\right) = ${vtex(cv2)}$.`,
          `Result: $${vtex(ans)}$.`,
        ],
        check: () => approx(Math.sin(d1 * D2R) + s * Math.cos(d2 * D2R), vval(ans), 1e-9),
      };
    },
  },
  {
    id: 'trig-quadrant',
    topic: 'trig',
    name: 'Trig values from one ratio',
    gen(r) {
      const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      const [o, a] = r.bool() ? [p, q] : [q, p];
      const Q = r.int(2, 4);
      const ss = Q === 2 ? 1 : -1, cs = Q === 4 ? 1 : -1;
      const sinv = new Frac(ss * o, h), cosv = new Frac(cs * a, h), tanv = sinv.div(cosv);
      const giveSin = r.bool();
      const askTan = r.bool(0.4);
      const ask = askTan ? tanv : giveSin ? cosv : sinv;
      const qTex = ['', '', '\\frac{\\pi}{2} < x < \\pi', '\\pi < x < \\frac{3\\pi}{2}', '\\frac{3\\pi}{2} < x < 2\\pi'][Q];
      const askName = askTan ? '\\tan x' : giveSin ? '\\cos x' : '\\sin x';
      const swapped = askTan ? cosv.div(sinv) : giveSin ? new Frac(cs * o, h) : new Frac(ss * a, h);
      return {
        prompt: `If $${giveSin ? `\\sin x = ${sinv.tex()}` : `\\cos x = ${cosv.tex()}`}$ and $${qTex}$, what is $${askName}$?`,
        correct: F(ask),
        distractors: [F(ask.neg()), F(new Frac(1).div(ask)), F(swapped), F(swapped.neg()), F(ask.abs().add(new Frac(1, h)))],
        explanation: [
          `Use $\\sin^2 x + \\cos^2 x = 1$: the missing ratio has absolute value $${giveSin ? new Frac(a, h).tex() : new Frac(o, h).tex()}$.`,
          `In this quadrant $\\sin x ${ss > 0 ? '> 0' : '< 0'}$ and $\\cos x ${cs > 0 ? '> 0' : '< 0'}$, so $\\sin x = ${sinv.tex()}$, $\\cos x = ${cosv.tex()}$.`,
          ...(askTan ? [`$\\tan x = \\dfrac{\\sin x}{\\cos x} = ${tanv.tex()}$.`] : []),
        ],
        check: () => {
          const x = Math.atan2(sinv.value, cosv.value);
          const xx = x < 0 ? x + 2 * Math.PI : x;
          const inQ = xx > ((Q - 1) * Math.PI) / 2 && xx < (Q * Math.PI) / 2;
          const real = askTan ? Math.tan(xx) : giveSin ? Math.cos(xx) : Math.sin(xx);
          return inQ && approx(real, ask.value, 1e-9);
        },
      };
    },
  },
  {
    id: 'trig-equation',
    topic: 'trig',
    name: 'Trigonometric equation on [0, 2π)',
    gen(r) {
      const fn = r.pick(['sin', 'cos', 'tan'] as const);
      const opts =
        fn === 'tan'
          ? [[1, '1'], [-1, '-1'], [Math.sqrt(3), '\\sqrt{3}'], [-Math.sqrt(3), '-\\sqrt{3}'], [Math.sqrt(3) / 3, '\\frac{\\sqrt{3}}{3}'], [-Math.sqrt(3) / 3, '-\\frac{\\sqrt{3}}{3}']]
          : [[0.5, '\\frac{1}{2}'], [-0.5, '-\\frac{1}{2}'], [Math.SQRT2 / 2, '\\frac{\\sqrt{2}}{2}'], [-Math.SQRT2 / 2, '-\\frac{\\sqrt{2}}{2}'], [Math.sqrt(3) / 2, '\\frac{\\sqrt{3}}{2}'], [-Math.sqrt(3) / 2, '-\\frac{\\sqrt{3}}{2}']];
      const [v, vt] = r.pick(opts) as [number, string];
      const f = (g: string, d: number) => (g === 'sin' ? Math.sin(d * D2R) : g === 'cos' ? Math.cos(d * D2R) : Math.tan(d * D2R));
      const norm = (d: number) => Math.round(((d % 360) + 360) % 360);
      const solve = (g: string, val: number): number[] => {
        if (g === 'sin') {
          const x0 = Math.round(Math.asin(val) / D2R);
          return [norm(x0), norm(180 - x0)];
        }
        if (g === 'cos') {
          const x0 = Math.round(Math.acos(val) / D2R);
          return [norm(x0), norm(360 - x0)];
        }
        const x0 = Math.round(Math.atan(val) / D2R);
        return [norm(x0), norm(x0 + 180)];
      };
      const sol = solve(fn, v);
      const so = (ds: number[]) => {
        const u = [...new Set(ds.map(norm))].sort((a, b) => a - b);
        return S(`\\left\\{${u.map((d) => radTex(d)).join(',\\ ')}\\right\\}`, u.map((d) => d * D2R));
      };
      const x0 = sol[0];
      const wrongPair = fn === 'sin' ? [x0, x0 + 180] : fn === 'cos' ? [x0, 180 - x0] : [x0, 360 - x0];
      const other = fn === 'sin' ? solve('cos', v) : fn === 'cos' ? solve('sin', v) : solve('tan', 1 / v);
      return {
        prompt: `Find all solutions of $\\${fn} x = ${vt}$ with $0 \\le x < 2\\pi$.`,
        correct: so(sol),
        distractors: [so([x0]), so(solve(fn, -v)), so(wrongPair), so(other), so([sol[1]])],
        fallback: (i) => so([...sol, norm(x0 + 30 * (i + 1))]),
        explanation: [
          fn === 'tan'
            ? `$\\tan$ has period $\\pi$: if $x_0 = ${radTex(x0)}$ is one solution, the other in $[0, 2\\pi)$ is $x_0 + \\pi$.`
            : fn === 'sin'
              ? `$\\sin x = \\sin(\\pi - x)$: the solutions are $x_0$ and $\\pi - x_0$ (adjusted into $[0, 2\\pi)$).`
              : `$\\cos x = \\cos(2\\pi - x)$: the solutions are $x_0$ and $2\\pi - x_0$.`,
          `Solutions: $${so(sol).text.slice(1, -1)}$.`,
        ],
        check: () => {
          const brute: number[] = [];
          for (let d = 0; d < 360; d += 15) if (!(fn === 'tan' && d % 180 === 90) && Math.abs(f(fn, d) - v) < 1e-9) brute.push(d);
          const mine = [...new Set(sol)].sort((a, b) => a - b);
          return brute.length === mine.length && brute.every((d, i) => d === mine[i]);
        },
      };
    },
  },
  {
    id: 'trig-period-max',
    topic: 'trig',
    name: 'Period, maximum and minimum',
    gen(r) {
      const A = r.intNZ(-5, 5), c = r.int(-4, 4);
      const k = r.pick([new Frac(1), new Frac(2), new Frac(3), new Frac(4), new Frac(1, 2)]);
      const fn = r.pick(['sin', 'cos']);
      const ask = r.int(0, 2);
      const kTex = k.d === 1 ? (k.n === 1 ? '' : String(k.n)) : `\\tfrac{${k.n}}{${k.d}}`;
      const expr = `y = ${A === 1 ? '' : A === -1 ? '-' : A}\\${fn}(${kTex}x)${signed(c)}`;
      const g = (x: number) => A * (fn === 'sin' ? Math.sin(k.value * x) : Math.cos(k.value * x)) + c;
      const aa = Math.abs(A);
      if (ask === 0) {
        const per = new Frac(2).div(k);
        return {
          prompt: `What is the period of $${expr}$?`,
          correct: piOpt(per),
          distractors: [piOpt(new Frac(1).div(k)), piOpt(k.mul(2)), piOpt(new Frac(2, aa)), piOpt(per.mul(2)), piOpt(k)],
          fallback: (i) => piOpt(per.add(i + 1)),
          explanation: [`The period of $\\${fn}(kx)$ is $\\dfrac{2\\pi}{|k|}$; $A$ and the constant do not change it.`, `$\\dfrac{2\\pi}{${k.tex()}} = ${piOpt(per).text.slice(1, -1)}$.`],
          check: () => {
            const P = per.value * Math.PI;
            return [0.3, 1.1, 2.7].every((x) => approx(g(x + P), g(x), 1e-9)) && ![0.3, 1.1, 2.7].every((x) => approx(g(x + P / 2), g(x), 1e-9));
          },
        };
      }
      const isMax = ask === 1;
      const ans = isMax ? aa + c : c - aa;
      return {
        prompt: `What is the ${isMax ? 'maximum' : 'minimum'} value of $${expr}$?`,
        correct: N(ans),
        distractors: isMax ? [N(A + c), N(aa - c), N(c), N(2 * aa + c), N(aa)] : [N(-aa), N(c + aa), N(A + c), N(-c - aa), N(c - 2 * aa)],
        explanation: [`$\\${fn}$ takes values in $[-1, 1]$, so $${A}\\${fn}(\\ldots)$ lies in $[-${aa}, ${aa}]$.`, `Adding $${c}$: ${isMax ? 'maximum' : 'minimum'} $= ${ans}$.`],
        check: () => {
          let best = isMax ? -Infinity : Infinity;
          for (let x = 0; x < 13; x += 0.0005) best = isMax ? Math.max(best, g(x)) : Math.min(best, g(x));
          return approx(best, ans, 1e-5);
        },
      };
    },
  },
  {
    id: 'trig-law-cosines',
    topic: 'trig',
    name: 'Law of cosines',
    gen(r) {
      const a = r.int(2, 9);
      let b;
      do b = r.int(2, 9);
      while (b === a);
      const C = r.pick([60, 120, 90, 60, 120]);
      const cosC = C === 60 ? 1 : C === 120 ? -1 : 0; // times ab
      const c2 = a * a + b * b - cosC * a * b;
      const sq = (n: number) => X(sqrtTex(n), Math.sqrt(n));
      return {
        prompt: `In triangle $ABC$, $BC = ${a}$, $CA = ${b}$ and $\\angle C = ${C}^\\circ$. Find $AB$.`,
        correct: sq(c2),
        distractors: [sq(a * a + b * b + cosC * a * b), sq(a * a + b * b + (cosC === 0 ? a * b : 0)), N(c2), sq((a - b) ** 2 + 1), N(a + b - 1)],
        fallback: (i) => sq(c2 + i + 2),
        explanation: [
          `Law of cosines: $AB^2 = a^2 + b^2 - 2ab\\cos C$ with $\\cos ${C}^\\circ = ${C === 60 ? '\\tfrac12' : C === 120 ? '-\\tfrac12' : '0'}$.`,
          `$AB^2 = ${a * a} + ${b * b} ${cosC > 0 ? '-' : '+'} ${cosC === 0 ? 0 : a * b} = ${c2}$, so $AB = ${sqrtTex(c2)}$.`,
        ],
        check: () => {
          const P = [a, 0], Q = [b * Math.cos(C * D2R), b * Math.sin(C * D2R)];
          return approx(Math.hypot(P[0] - Q[0], P[1] - Q[1]), Math.sqrt(c2), 1e-9);
        },
      };
    },
  },
  {
    id: 'trig-identity',
    topic: 'trig',
    name: 'Trigonometric identities',
    gen(r) {
      const sin = Math.sin, cos = Math.cos, tan = Math.tan;
      const L: { q: string; f: (x: number) => number; c: [string, (x: number) => number]; d: [string, (x: number) => number][]; why: string }[] = [
        { q: '\\dfrac{1 - \\cos^2 x}{\\sin x\\cos x}', f: (x) => (1 - cos(x) ** 2) / (sin(x) * cos(x)), c: ['\\tan x', tan], d: [['\\cot x', (x) => 1 / tan(x)], ['\\sin x', sin], ['\\cos x', cos], ['1', () => 1]], why: '$1 - \\cos^2 x = \\sin^2 x$, then cancel one $\\sin x$.' },
        { q: '\\dfrac{\\sin^2 x}{1 - \\cos x}', f: (x) => sin(x) ** 2 / (1 - cos(x)), c: ['1 + \\cos x', (x) => 1 + cos(x)], d: [['1 - \\cos x', (x) => 1 - cos(x)], ['\\sin x', sin], ['1 + \\sin x', (x) => 1 + sin(x)], ['\\cos x', cos]], why: '$\\sin^2 x = (1 - \\cos x)(1 + \\cos x)$.' },
        { q: '(\\sin x + \\cos x)^2 - 1', f: (x) => (sin(x) + cos(x)) ** 2 - 1, c: ['\\sin 2x', (x) => sin(2 * x)], d: [['0', () => 0], ['\\cos 2x', (x) => cos(2 * x)], ['2', () => 2], ['-\\sin 2x', (x) => -sin(2 * x)]], why: 'Expand: $\\sin^2 x + 2\\sin x\\cos x + \\cos^2 x - 1 = 2\\sin x\\cos x = \\sin 2x$.' },
        { q: '\\cos^4 x - \\sin^4 x', f: (x) => cos(x) ** 4 - sin(x) ** 4, c: ['\\cos 2x', (x) => cos(2 * x)], d: [['1', () => 1], ['\\sin 2x', (x) => sin(2 * x)], ['\\cos^2 x', (x) => cos(x) ** 2], ['-\\cos 2x', (x) => -cos(2 * x)]], why: 'Difference of squares: $(\\cos^2 x - \\sin^2 x)(\\cos^2 x + \\sin^2 x) = \\cos 2x$.' },
        { q: '\\tan x \\cdot \\cos x', f: (x) => tan(x) * cos(x), c: ['\\sin x', sin], d: [['\\cos x', cos], ['1', () => 1], ['\\tan^2 x', (x) => tan(x) ** 2], ['\\cot x', (x) => 1 / tan(x)]], why: '$\\tan x = \\dfrac{\\sin x}{\\cos x}$.' },
        { q: '\\dfrac{1}{\\cos^2 x} - 1', f: (x) => 1 / cos(x) ** 2 - 1, c: ['\\tan^2 x', (x) => tan(x) ** 2], d: [['\\sin^2 x', (x) => sin(x) ** 2], ['\\cot^2 x', (x) => 1 / tan(x) ** 2], ['\\cos^2 x', (x) => cos(x) ** 2], ['1', () => 1]], why: '$\\dfrac{1 - \\cos^2 x}{\\cos^2 x} = \\dfrac{\\sin^2 x}{\\cos^2 x}$.' },
        { q: '\\sin(\\pi - x) + \\cos\\left(\\tfrac{\\pi}{2} + x\\right)', f: (x) => sin(Math.PI - x) + cos(Math.PI / 2 + x), c: ['0', () => 0], d: [['2\\sin x', (x) => 2 * sin(x)], ['2\\cos x', (x) => 2 * cos(x)], ['\\sin x - \\cos x', (x) => sin(x) - cos(x)], ['\\sin x + \\cos x', (x) => sin(x) + cos(x)]], why: '$\\sin(\\pi - x) = \\sin x$ and $\\cos(\\tfrac{\\pi}{2} + x) = -\\sin x$.' },
        { q: '\\dfrac{\\sin 2x}{2\\sin x}', f: (x) => sin(2 * x) / (2 * sin(x)), c: ['\\cos x', cos], d: [['\\sin x', sin], ['1', () => 1], ['\\cos 2x', (x) => cos(2 * x)], ['2\\cos x', (x) => 2 * cos(x)]], why: '$\\sin 2x = 2\\sin x\\cos x$.' },
      ];
      const it = r.pick(L);
      return {
        prompt: `Wherever it is defined, $${it.q}$ equals`,
        correct: E(it.c[0], it.c[1]),
        distractors: it.d.map(([t, f]) => E(t, f)),
        explanation: [it.why, `So the expression equals $${it.c[0]}$.`],
        check: () => [0.3, 0.7, 1.1, 2.0, -0.4].every((x) => approx(it.f(x), it.c[1](x), 1e-9)),
      };
    },
  },
];
