import { Frac } from '../../lib/frac';
import { lin, par, poly, signed, xMinus } from '../../lib/fmt';
import { E, F, I, N } from '../opt';
import { approx } from '../mathutil';
import { gridAgrees } from './equations';
import type { Template } from '../types';

export const functions: Template[] = [
  {
    id: 'fn-composition',
    topic: 'functions',
    name: 'Composition of functions',
    gen(r) {
      const a = r.intNZ(-4, 4), b = r.intNZ(-5, 5), c = r.int(-5, 5), k = r.intNZ(-3, 3);
      const f = (x: number) => a * x + b, g = (x: number) => x * x + c;
      const fog = r.bool();
      const val = fog ? f(g(k)) : g(f(k));
      const other = fog ? g(f(k)) : f(g(k));
      return {
        prompt: `Let $f(x) = ${lin(a, b)}$ and $g(x) = ${poly([1, 0, c])}$. What is $${fog ? 'f(g(' + k + '))' : 'g(f(' + k + '))'}$?`,
        correct: N(val),
        distractors: [N(other), N(f(k) * g(k)), N(f(k) + g(k)), N(fog ? a * g(k) : f(k) ** 2), N(fog ? f(k * k) : g(k) + b)],
        explanation: fog
          ? [`Work from the inside: $g(${k}) = ${par(k)}^2${signed(c)} = ${g(k)}$.`, `Then $f(${g(k)}) = ${a}\\cdot${par(g(k))}${signed(b)} = ${val}$.`]
          : [`Work from the inside: $f(${k}) = ${a}\\cdot${par(k)}${signed(b)} = ${f(k)}$.`, `Then $g(${f(k)}) = ${par(f(k))}^2${signed(c)} = ${val}$.`],
        check: () => {
          const coeffs = fog ? [a, 0, a * c + b] : [a * a, 2 * a * b, b * b + c];
          return coeffs[0] * k * k + coeffs[1] * k + coeffs[2] === val;
        },
      };
    },
  },
  {
    id: 'fn-inverse-value',
    topic: 'functions',
    name: 'Inverse function value',
    gen(r) {
      const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = r.intNZ(-9, 9), k = r.int(-10, 12);
      const ans = new Frac(k - b, a);
      const recip = a * k + b !== 0 ? F(new Frac(1, a * k + b)) : N(k);
      return {
        prompt: `Let $f(x) = ${lin(a, b)}$. What is $f^{-1}(${k})$?`,
        correct: F(ans),
        distractors: [F(new Frac(k + b, a)), N(a * k + b), recip, N((k - b) * a), F(new Frac(b - k, a))],
        explanation: [
          `$f^{-1}(${k})$ is the $x$ with $f(x) = ${k}$.`,
          `$${lin(a, b)} = ${k} \\Rightarrow ${a}x = ${k - b} \\Rightarrow x = ${ans.tex()}$.`,
        ],
        check: () => ans.mul(a).add(b).eq(k),
      };
    },
  },
  {
    id: 'fn-inverse-rational',
    topic: 'functions',
    name: 'Inverse of a rational function',
    gen(r) {
      let a, b, c, d;
      do [a, b, c, d] = [r.int(-5, 5), r.int(-5, 5), r.intNZ(-4, 4), r.int(-5, 5)];
      while (a * d - b * c === 0);
      const fr = (n: string, m: string) => `\\dfrac{${n}}{${m}}`;
      const f = (x: number) => (a * x + b) / (c * x + d);
      const inv = (x: number) => (d * x - b) / (-c * x + a);
      return {
        prompt: `Let $f(x) = ${fr(lin(a, b), lin(c, d))}$. Which expression is $f^{-1}(x)$?`,
        correct: E(fr(lin(d, -b), lin(-c, a)), inv),
        distractors: [
          E(fr(lin(c, d), lin(a, b)), (x) => (c * x + d) / (a * x + b)),
          E(fr(lin(d, -b), lin(c, -a)), (x) => (d * x - b) / (c * x - a)),
          E(fr(lin(a, b), lin(c, d)), f),
          E(fr(lin(a, -b), lin(-c, d)), (x) => (a * x - b) / (-c * x + d)),
          E(fr(lin(d, b), lin(c, a)), (x) => (d * x + b) / (c * x + a)),
        ],
        fallback: (i) => E(fr(lin(d + i + 1, -b), lin(-c, a)), (x) => ((d + i + 1) * x - b) / (-c * x + a)),
        explanation: [
          `Write $y = ${fr(lin(a, b), lin(c, d))}$ and solve for $x$: $y(${lin(c, d)}) = ${lin(a, b)}$.`,
          `Collect the $x$-terms on one side: $x(${lin(c, -a, 'y')}) = ${lin(-d, b, 'y')}$.`,
          `So $x = ${fr(lin(-d, b, 'y'), lin(c, -a, 'y'))} = ${fr(lin(d, -b, 'y'), lin(-c, a, 'y'))}$; rename $y \\to x$.`,
        ],
        check: () => [0.4, 1.7, -2.3].every((x) => !Number.isFinite(f(x)) || !Number.isFinite(inv(f(x))) || approx(inv(f(x)), x, 1e-7)),
      };
    },
  },
  {
    id: 'fn-domain',
    topic: 'functions',
    name: 'Domain of a function',
    gen(r) {
      const v = r.int(0, 2);
      if (v === 2) {
        const k = r.int(1, 6);
        const correct = I(`x \\le -${k} \\text{ or } x \\ge ${k}`, (x) => x <= -k || x >= k);
        return {
          prompt: `What is the domain of $f(x) = \\sqrt{x^2 - ${k * k}}$?`,
          correct,
          distractors: [
            I(`x \\ge ${k}`, (x) => x >= k),
            I(`-${k} \\le x \\le ${k}`, (x) => x >= -k && x <= k),
            I(`x \\in \\mathbb{R}`, () => true),
            I(`x < -${k} \\text{ or } x > ${k}`, (x) => x < -k || x > k),
            I(`x \\ge ${k * k}`, (x) => x >= k * k),
          ],
          fallback: (i) => I(`x \\ge ${k + i + 1}`, (x) => x >= k + i + 1),
          explanation: [`The radicand must be non-negative: $x^2 - ${k * k} \\ge 0 \\iff x^2 \\ge ${k * k}$.`, `So $|x| \\ge ${k}$: $x \\le -${k}$ or $x \\ge ${k}$.`],
          check: () => gridAgrees(correct, (x) => x * x - k * k >= 0),
        };
      }
      const a = r.int(-5, 4), b = a + r.int(1, 5);
      const isLog = v === 1;
      const inner = isLog ? `\\ln(${xMinus(a)})` : `\\sqrt{${xMinus(a)}}`;
      const correct = isLog ? I(`x > ${a},\\ x \\neq ${b}`, (x) => x > a && x !== b) : I(`x \\ge ${a},\\ x \\neq ${b}`, (x) => x >= a && x !== b);
      return {
        prompt: `What is the domain of $f(x) = \\dfrac{${inner}}{${xMinus(b)}}$?`,
        correct,
        distractors: [
          isLog ? I(`x \\ge ${a},\\ x \\neq ${b}`, (x) => x >= a && x !== b) : I(`x > ${a},\\ x \\neq ${b}`, (x) => x > a && x !== b),
          isLog ? I(`x > ${a}`, (x) => x > a) : I(`x \\ge ${a}`, (x) => x >= a),
          I(`x \\neq ${b}`, (x) => x !== b),
          I(`x > ${b}`, (x) => x > b),
          I(`x \\neq ${a},\\ x \\neq ${b}`, (x) => x !== a && x !== b),
        ],
        explanation: [
          isLog ? `The logarithm needs a positive argument: $${xMinus(a)} > 0 \\iff x > ${a}$.` : `The square root needs a non-negative radicand: $${xMinus(a)} \\ge 0 \\iff x \\ge ${a}$.`,
          `The denominator cannot be $0$: $x \\neq ${b}$. Combine both conditions.`,
        ],
        check: () => gridAgrees(correct, (x) => (isLog ? x - a > 0 : x - a >= 0) && x - b !== 0),
      };
    },
  },
  {
    id: 'fn-range-quadratic',
    topic: 'functions',
    name: 'Range of a quadratic function',
    gen(r) {
      const a = r.pick([-3, -2, -1, 1, 2, 3]), h = r.int(-5, 5), k = r.int(-9, 9);
      const B = -2 * a * h, Cc = a * h * h + k;
      const ge = (v: number) => I(`y \\ge ${v}`, (y) => y >= v);
      const le = (v: number) => I(`y \\le ${v}`, (y) => y <= v);
      const up = a > 0;
      return {
        prompt: `What is the range of $f(x) = ${poly([a, B, Cc])}$?`,
        correct: up ? ge(k) : le(k),
        distractors: [up ? le(k) : ge(k), up ? ge(h) : le(h), up ? ge(Cc) : le(Cc), I('y \\in \\mathbb{R}', () => true), up ? ge(-k) : le(-k)],
        fallback: (i) => (up ? ge(k + i + 1) : le(k - i - 1)),
        explanation: [
          `Vertex: $x_v = -\\dfrac{b}{2a} = -\\dfrac{${B}}{${2 * a}} = ${h}$, and $f(${h}) = ${k}$.`,
          `Since $a = ${a} ${up ? '> 0' : '< 0'}$ the parabola opens ${up ? 'upwards, so $k$ is the minimum' : 'downwards, so $k$ is the maximum'}: range $y ${up ? '\\ge' : '\\le'} ${k}$.`,
        ],
        check: () => {
          const xv = -B / (2 * a);
          return xv === h && a * xv * xv + B * xv + Cc === k;
        },
      };
    },
  },
  {
    id: 'fn-transform',
    topic: 'functions',
    name: 'Graph transformations',
    gen(r) {
      const kind = r.int(0, 2);
      const h = r.intNZ(-5, 5), k = r.intNZ(-6, 6);
      const base = [(x: number) => x * x, (x: number) => Math.abs(x), (x: number) => Math.sqrt(x)][kind];
      const btex = ['x^2', '|x|', '\\sqrt{x}'][kind];
      const wrap = (hh: number) => [`(${xMinus(hh)})^2`, `|${xMinus(hh)}|`, `\\sqrt{${xMinus(hh)}}`][kind];
      // (h, k) pairs determine the function uniquely, so compare by the pair
      const opt = (hh: number, kk: number) => ({ text: `$y = ${wrap(hh)}${signed(kk)}$`, key: `tr:${hh},${kk}` });
      const g = (x: number) => base(x - h) + k;
      return {
        prompt: `The graph of $y = ${btex}$ is shifted ${Math.abs(h)} unit${Math.abs(h) > 1 ? 's' : ''} to the ${h > 0 ? 'right' : 'left'} and ${Math.abs(k)} unit${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'up' : 'down'}. What is the equation of the new graph?`,
        correct: opt(h, k),
        distractors: [opt(-h, k), opt(h, -k), opt(-h, -k), opt(k, h), opt(-k, -h)],
        fallback: (i) => opt(h + i + 1, k),
        explanation: [
          `A shift of $c$ units to the right replaces $x$ by $x - c$ (so "right" gives a minus sign inside).`,
          `A vertical shift adds the constant outside: result $y = ${wrap(h)}${signed(k)}$.`,
        ],
        check: () => [0.5, 2, 4.5].every((t) => approx(g(h + t) - k, base(t))),
      };
    },
  },
];
