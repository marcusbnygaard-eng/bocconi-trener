import { Frac } from '../../lib/frac';
import { par, poly, signed, sqrtTex } from '../../lib/fmt';
import { F, L, N, X } from '../opt';
import { approx } from '../mathutil';
import type { Opt, Template } from '../types';

const lineOpt = (mm: Frac, q: Frac): Opt => ({ text: `$y = ${poly([mm, q])}$`, key: `ln:${mm.value.toFixed(6)},${q.value.toFixed(6)}` });
const pt = (a: number | Frac, b: number | Frac) => L(`(${typeof a === 'number' ? a : a.tex()},\\ ${typeof b === 'number' ? b : b.tex()})`);

export const analytic: Template[] = [
  {
    id: 'ag-line-two-points',
    topic: 'analytic',
    name: 'Line through two points',
    gen(r) {
      let x1, y1, x2, y2;
      do [x1, y1, x2, y2] = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)];
      while (x1 === x2 || y1 === y2);
      const mm = new Frac(y2 - y1, x2 - x1);
      const q = mm.mul(-x1).add(y1);
      const inv = new Frac(x2 - x1, y2 - y1);
      return {
        prompt: `Which is the equation of the line through $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$?`,
        correct: lineOpt(mm, q),
        distractors: [lineOpt(inv, inv.mul(-x1).add(y1)), lineOpt(mm.neg(), mm.mul(x1).add(y1)), lineOpt(mm, q.neg()), lineOpt(mm, new Frac(y1)), lineOpt(mm, mm.mul(x1).add(y1))],
        fallback: (i) => lineOpt(mm, q.add(i + 1)),
        explanation: [
          `Slope: $m = \\dfrac{y_2 - y_1}{x_2 - x_1} = \\dfrac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = ${mm.tex()}$.`,
          `Intercept: $q = y_1 - m x_1 = ${y1} - ${par(mm.value) === String(mm.value) ? mm.tex() : `\\left(${mm.tex()}\\right)`}\\cdot${par(x1)} = ${q.tex()}$.`,
          `Line: $y = ${poly([mm, q])}$.`,
        ],
        check: () => mm.mul(x1).add(q).eq(y1) && mm.mul(x2).add(q).eq(y2),
      };
    },
  },
  {
    id: 'ag-perpendicular',
    topic: 'analytic',
    name: 'Perpendicular line',
    gen(r) {
      const mm = new Frac(r.intNZ(-4, 4), r.int(1, 3));
      const q0 = r.int(-6, 6), x0 = r.intNZ(-5, 5), y0 = r.int(-6, 6);
      const mp = new Frac(-1).div(mm);
      const through = (s: Frac) => lineOpt(s, s.mul(-x0).add(y0));
      return {
        prompt: `Which line is perpendicular to $y = ${poly([mm, q0])}$ and passes through $P(${x0}, ${y0})$?`,
        correct: through(mp),
        distractors: [through(mm), through(new Frac(1).div(mm)), through(mm.neg()), lineOpt(mp, mp.mul(x0).add(y0))],
        fallback: (i) => lineOpt(mp, mp.mul(-x0).add(y0 + i + 1)),
        explanation: [
          `Perpendicular slopes satisfy $m_1 m_2 = -1$, so $m_2 = -\\dfrac{1}{${mm.tex()}} = ${mp.tex()}$.`,
          `Through $P$: $y - ${par(y0)} = ${mp.tex()}(x - ${par(x0)})$, i.e. $y = ${poly([mp, mp.mul(-x0).add(y0)])}$.`,
        ],
        check: () => mm.mul(mp).eq(-1) && mp.mul(x0).add(mp.mul(-x0).add(y0)).eq(y0),
      };
    },
  },
  {
    id: 'ag-distance',
    topic: 'analytic',
    name: 'Distance and midpoint',
    gen(r) {
      let x1, y1, x2, y2;
      do [x1, y1, x2, y2] = [r.int(-8, 8), r.int(-8, 8), r.int(-8, 8), r.int(-8, 8)];
      while (x1 === x2 || y1 === y2);
      const dx = x2 - x1, dy = y2 - y1;
      if (r.bool(0.3)) {
        const mx = new Frac(x1 + x2, 2), my = new Frac(y1 + y2, 2);
        return {
          prompt: `What is the midpoint of the segment from $A(${x1}, ${y1})$ to $B(${x2}, ${y2})$?`,
          correct: pt(mx, my),
          distractors: [pt(new Frac(dx, 2), new Frac(dy, 2)), pt(x1 + x2, y1 + y2), pt(my, mx), pt(new Frac(-dx, 2), new Frac(-dy, 2)), pt(mx.neg(), my)],
          fallback: (i) => pt(mx.add(i + 1), my),
          explanation: [`Midpoint $= \\left(\\dfrac{x_1+x_2}{2}, \\dfrac{y_1+y_2}{2}\\right) = \\left(${mx.tex()}, ${my.tex()}\\right)$.`],
          check: () => mx.mul(2).eq(x1 + x2) && my.mul(2).eq(y1 + y2),
        };
      }
      const d2 = dx * dx + dy * dy;
      const sx = (x1 + x2) ** 2 + (y1 + y2) ** 2;
      const diff = Math.abs(dx * dx - dy * dy);
      return {
        prompt: `What is the distance between $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$?`,
        correct: X(sqrtTex(d2), Math.sqrt(d2)),
        distractors: [N(Math.abs(dx) + Math.abs(dy)), N(d2), ...(diff > 0 ? [X(sqrtTex(diff), Math.sqrt(diff))] : []), ...(sx > 0 ? [X(sqrtTex(sx), Math.sqrt(sx))] : []), X(sqrtTex(d2 + 2), Math.sqrt(d2 + 2))],
        fallback: (i) => X(sqrtTex(d2 + 3 + i), Math.sqrt(d2 + 3 + i)),
        explanation: [`$d = \\sqrt{(\\Delta x)^2 + (\\Delta y)^2} = \\sqrt{${par(dx)}^2 + ${par(dy)}^2} = \\sqrt{${d2}} = ${sqrtTex(d2)}$.`],
        check: () => approx(Math.hypot(x2 - x1, y2 - y1), Math.sqrt(d2)),
      };
    },
  },
  {
    id: 'ag-circle',
    topic: 'analytic',
    name: 'Circle: centre and radius',
    gen(r) {
      const h = r.int(-6, 6), k = r.int(-6, 6);
      const r2 = r.bool(0.6) ? r.int(1, 7) ** 2 : r.pick([2, 3, 5, 8, 10, 12, 13, 18, 20]);
      const D = -2 * h, E = -2 * k, Fc = h * h + k * k - r2;
      const term = (c: number, v: string) => (c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${Math.abs(c)}${v}`);
      const eq = `x^2 + y^2${term(D, 'x')}${term(E, 'y')}${signed(Fc)} = 0`;
      const o = (a: number, b: number, rt: string) => L(`C(${a},\\ ${b}),\\ r = ${rt}`);
      const rt = sqrtTex(r2);
      return {
        prompt: `The circle $${eq}$ has`,
        correct: o(h, k, rt),
        distractors: [o(-h, -k, rt), o(h, k, String(r2)), o(-h, -k, String(r2)), o(D, E, rt), ...(-Fc > 0 && -Fc !== r2 ? [o(h, k, sqrtTex(-Fc))] : [])],
        fallback: (i) => o(h + i + 1, k, rt),
        explanation: [
          `Complete the squares: $(x ${h <= 0 ? '+' : '-'} ${Math.abs(h)})^2 + (y ${k <= 0 ? '+' : '-'} ${Math.abs(k)})^2 = ${h * h} + ${k * k} ${signed(-Fc)} = ${r2}$.`,
          `Centre $(${h}, ${k})$ (opposite sign of the numbers in the brackets), radius $\\sqrt{${r2}} = ${rt}$.`,
        ],
        check: () => D === -2 * h && E === -2 * k && Fc === h * h + k * k - r2 && r2 > 0,
      };
    },
  },
  {
    id: 'ag-parabola-vertex',
    topic: 'analytic',
    name: 'Vertex of a parabola',
    gen(r) {
      const a = r.pick([-3, -2, -1, 1, 2, 3]), h = r.intNZ(-5, 5), k = r.int(-9, 9);
      const B = -2 * a * h, Cc = a * h * h + k;
      const f = (x: number) => a * x * x + B * x + Cc;
      return {
        prompt: `What is the vertex of the parabola $y = ${poly([a, B, Cc])}$?`,
        correct: pt(h, k),
        distractors: [pt(-h, k), pt(h, -k), pt(h, Cc), pt(-h, f(-h)), pt(2 * h, f(2 * h))],
        fallback: (i) => pt(h, k + i + 1),
        explanation: [`$x_V = -\\dfrac{b}{2a} = -\\dfrac{${B}}{${2 * a}} = ${h}$.`, `$y_V = f(${h}) = ${k}$.`],
        check: () => 2 * a * h + B === 0 && f(h) === k,
      };
    },
  },
  {
    id: 'ag-point-line',
    topic: 'analytic',
    name: 'Distance from point to line',
    gen(r) {
      const [a0, b0] = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6]] as const);
      const a = a0 * r.sign(), b = b0 * r.sign();
      const den = Math.sqrt(a * a + b * b);
      let c, x0, y0;
      do [c, x0, y0] = [r.int(-20, 20), r.int(-6, 6), r.int(-6, 6)];
      while (a * x0 + b * y0 + c === 0);
      const numr = Math.abs(a * x0 + b * y0 + c);
      const lineTex = `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}y${signed(c)} = 0`;
      return {
        prompt: `What is the distance from $P(${x0}, ${y0})$ to the line $${lineTex}$?`,
        correct: F(new Frac(numr, den)),
        distractors: [F(new Frac(numr, a * a + b * b)), F(new Frac(Math.abs(a * x0 + b * y0), den)), F(new Frac(numr, Math.abs(a) + Math.abs(b))), N(numr), F(new Frac(Math.abs(a * x0 + b * y0 - c), den))],
        explanation: [
          `$d = \\dfrac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$.`,
          `$= \\dfrac{|${a}\\cdot${par(x0)} + ${par(b)}\\cdot${par(y0)} ${signed(c)}|}{\\sqrt{${a * a} + ${b * b}}} = \\dfrac{${numr}}{${den}}$.`,
        ],
        check: () => {
          const t = -(a * x0 + b * y0 + c) / (a * a + b * b);
          const fx = x0 + a * t, fy = y0 + b * t;
          return approx(a * fx + b * fy + c, 0) && approx(Math.hypot(fx - x0, fy - y0), numr / den);
        },
      };
    },
  },
  {
    id: 'ag-line-intersection',
    topic: 'analytic',
    name: 'Intersection of two lines',
    gen(r) {
      const x0 = r.int(-5, 5), y0 = r.int(-6, 6);
      let m1, m2;
      do [m1, m2] = [r.intNZ(-4, 4), r.int(-4, 4)];
      while (m1 === m2);
      const q1 = y0 - m1 * x0, q2 = y0 - m2 * x0;
      return {
        prompt: `Where do the lines $y = ${poly([m1, q1])}$ and $y = ${poly([m2, q2])}$ intersect?`,
        correct: pt(x0, y0),
        distractors: [pt(y0, x0), pt(-x0, y0), pt(x0, -y0), pt(-x0, -y0), pt(x0, m1 * x0 - q1)],
        fallback: (i) => pt(x0 + i + 1, y0),
        explanation: [
          `Set equal: $${poly([m1, q1])} = ${poly([m2, q2])} \\Rightarrow ${m1 - m2}x = ${q2 - q1} \\Rightarrow x = ${x0}$.`,
          `Then $y = ${m1}\\cdot${par(x0)}${signed(q1)} = ${y0}$.`,
        ],
        check: () => m1 * x0 + q1 === y0 && m2 * x0 + q2 === y0 && (q2 - q1) / (m1 - m2) === x0,
      };
    },
  },
];
