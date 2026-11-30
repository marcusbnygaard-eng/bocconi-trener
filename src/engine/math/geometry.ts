import { Frac } from '../../lib/frac';
import { num, sqrtTex } from '../../lib/fmt';
import { N, X } from '../opt';
import { approx } from '../mathutil';
import type { Opt, Template } from '../types';

/** k·π as option */
export const piOpt = (f: Frac): Opt => {
  const an = Math.abs(f.n);
  const top = (an === 1 ? '' : an) + '\\pi';
  const tex = (f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`);
  return X(f.n === 0 ? '0' : tex, f.value * Math.PI);
};

const shoelace = (pts: [number, number][]) =>
  Math.abs(pts.reduce((s, [x, y], i) => {
    const [x2, y2] = pts[(i + 1) % pts.length];
    return s + x * y2 - x2 * y;
  }, 0)) / 2;

export const geometry: Template[] = [
  {
    id: 'geo-pythagoras',
    topic: 'geometry',
    name: 'Pythagorean theorem',
    gen(r) {
      let a: number, b: number;
      if (r.bool(0.6)) {
        const [p, q] = r.pick([[3, 4], [5, 12], [8, 15], [7, 24], [6, 8], [9, 12], [20, 21]] as const);
        const s = r.int(1, 3);
        [a, b] = r.bool() ? [p * s, q * s] : [q * s, p * s];
      } else {
        a = r.int(1, 9);
        do b = r.int(1, 9);
        while (b === a);
      }
      const c2 = a * a + b * b;
      if (r.bool()) {
        return {
          prompt: `A right triangle has legs $${a}$ and $${b}$. How long is the hypotenuse?`,
          correct: X(sqrtTex(c2), Math.sqrt(c2)),
          distractors: [N(a + b), N(c2), X(sqrtTex(Math.abs(a * a - b * b)), Math.sqrt(Math.abs(a * a - b * b))), N((a * b) / 2), X(sqrtTex(c2 + a * b), Math.sqrt(c2 + a * b))],
          explanation: [`$c = \\sqrt{a^2 + b^2} = \\sqrt{${a * a} + ${b * b}} = \\sqrt{${c2}} = ${sqrtTex(c2)}$.`],
          check: () => approx(Math.hypot(a, b) ** 2, c2),
        };
      }
      const cTex = sqrtTex(c2);
      return {
        prompt: `A right triangle has hypotenuse $${cTex}$ and one leg $${a}$. How long is the other leg?`,
        correct: X(sqrtTex(b * b), b),
        distractors: [X(sqrtTex(c2 + a * a), Math.sqrt(c2 + a * a)), N(Math.sqrt(c2) - a), N(b * b), N((Math.sqrt(c2) + a) / 2), N(b + 1)],
        explanation: [`$b = \\sqrt{c^2 - a^2} = \\sqrt{${c2} - ${a * a}} = ${b}$.`],
        check: () => approx(Math.sqrt(c2 - a * a), b),
      };
    },
  },
  {
    id: 'geo-sector',
    topic: 'geometry',
    name: 'Sector area and arc length',
    gen(r) {
      const rad = r.int(2, 12), th = r.pick([30, 45, 60, 72, 90, 120, 135, 150, 210, 240, 270, 300]);
      const area = new Frac(th * rad * rad, 360), arc = new Frac(2 * th * rad, 360);
      const askArea = r.bool();
      return {
        prompt: `A circle has radius $${rad}$. What is the ${askArea ? 'area of a sector' : 'length of an arc'} with central angle $${th}^\\circ$?`,
        correct: piOpt(askArea ? area : arc),
        distractors: askArea
          ? [piOpt(arc), piOpt(new Frac(rad * rad)), piOpt(new Frac(th * rad, 360)), piOpt(new Frac(th * 4 * rad * rad, 360)), piOpt(area.mul(2))]
          : [piOpt(area), piOpt(new Frac(2 * rad)), piOpt(new Frac(th * rad, 360)), piOpt(arc.mul(2)), piOpt(new Frac(th, 360))],
        explanation: askArea
          ? [`Sector area $= \\dfrac{\\theta}{360^\\circ}\\cdot \\pi r^2 = \\dfrac{${th}}{360}\\cdot ${rad * rad}\\pi = ${piOpt(area).text.slice(1, -1)}$.`]
          : [`Arc length $= \\dfrac{\\theta}{360^\\circ}\\cdot 2\\pi r = \\dfrac{${th}}{360}\\cdot ${2 * rad}\\pi = ${piOpt(arc).text.slice(1, -1)}$.`],
        check: () => {
          const t = (th * Math.PI) / 180;
          return approx(askArea ? 0.5 * rad * rad * t : rad * t, (askArea ? area : arc).value * Math.PI);
        },
      };
    },
  },
  {
    id: 'geo-polygon-angles',
    topic: 'geometry',
    name: 'Polygon angles',
    gen(r) {
      const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
      const each = ((n - 2) * 180) / n;
      const v = r.int(0, 2);
      const deg = (x: number) => N(x, 2, '^\\circ');
      if (v === 0)
        return {
          prompt: `What is the measure of each interior angle of a regular polygon with $${n}$ sides?`,
          correct: deg(each),
          distractors: [deg(360 / n), deg((n - 2) * 180), deg(180 - 180 / n), deg(each - 360 / n), deg((n * 180) / (n + 2))],
          explanation: [`Sum of interior angles: $(n-2)\\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$.`, `Each angle: $${(n - 2) * 180}/${n} = ${each}^\\circ$.`],
          check: () => n * (180 - each) === 360,
        };
      if (v === 1)
        return {
          prompt: `What is the sum of the interior angles of a polygon with $${n}$ sides?`,
          correct: deg((n - 2) * 180),
          distractors: [deg(n * 180), deg((n - 1) * 180), deg(each), deg((n - 2) * 360), deg(360)],
          explanation: [`A polygon with $n$ sides splits into $n - 2$ triangles: $(${n} - 2)\\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$.`],
          check: () => (n - 2) * 180 === n * each,
        };
      return {
        prompt: `Each interior angle of a regular polygon is $${each}^\\circ$. How many sides does it have?`,
        correct: N(n),
        distractors: [N(n + 1), N(n - 1), N(2 * n), N(n + 2), N(Math.round(360 / each * 10) / 10)],
        explanation: [`Each exterior angle is $180^\\circ - ${each}^\\circ = ${180 - each}^\\circ$.`, `Exterior angles sum to $360^\\circ$: $n = 360/${180 - each} = ${n}$.`],
        check: () => (n - 2) * 180 === n * each,
      };
    },
  },
  {
    id: 'geo-similar',
    topic: 'geometry',
    name: 'Similar figures (area ratio)',
    gen(r) {
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
      const t = r.int(1, 6);
      const A = p * p * t;
      const ans = t * q * q;
      return {
        prompt: `Two similar triangles have corresponding sides in the ratio $${p}:${q}$. The smaller has area $${A}$. What is the area of the larger?`,
        correct: N(ans),
        distractors: [N((A * q) / p), N((A * q ** 3) / p ** 3), N((A * p * p) / (q * q)), N(A + q - p), N((A * q * q) / p)],
        explanation: [`Areas scale with the square of the length ratio: $\\left(\\tfrac{${q}}{${p}}\\right)^2 = \\tfrac{${q * q}}{${p * p}}$.`, `$${A}\\cdot\\tfrac{${q * q}}{${p * p}} = ${ans}$.`],
        check: () => {
          const heron = (a: number, b: number, c: number) => {
            const s = (a + b + c) / 2;
            return Math.sqrt(s * (s - a) * (s - b) * (s - c));
          };
          return approx((heron(3 * q, 4 * q, 5 * q) / heron(3 * p, 4 * p, 5 * p)) * A, ans);
        },
      };
    },
  },
  {
    id: 'geo-trapezoid',
    topic: 'geometry',
    name: 'Trapezoid area',
    gen(r) {
      const b = r.int(2, 10), k = r.int(1, 3);
      const a = b + 6 * k, h = 4 * k, l = 5 * k;
      const area = ((a + b) / 2) * h;
      return {
        prompt: `An isosceles trapezoid has parallel sides $${a}$ and $${b}$, and legs of length $${l}$. What is its area?`,
        correct: N(area),
        distractors: [N((a + b) * h), N(((a + b) / 2) * l), N(a * h), N(b * h), N((a + b) * l)],
        explanation: [
          `Drop heights from the short base: each side overhang is $(${a} - ${b})/2 = ${3 * k}$.`,
          `Height: $h = \\sqrt{${l}^2 - ${3 * k}^2} = ${h}$.`,
          `Area $= \\dfrac{${a} + ${b}}{2}\\cdot ${h} = ${area}$.`,
        ],
        check: () => approx(shoelace([[0, 0], [a, 0], [a - 3 * k, h], [3 * k, h]]), area) && approx(Math.hypot(3 * k, h), l),
      };
    },
  },
  {
    id: 'geo-inscribed',
    topic: 'geometry',
    name: 'Inscribed figures',
    gen(r) {
      const v = r.int(0, 3);
      if (v === 0) {
        const rad = r.int(2, 10);
        return {
          prompt: `A square is inscribed in a circle of radius $${rad}$. What is the area of the square?`,
          correct: N(2 * rad * rad),
          distractors: [N(4 * rad * rad), N(rad * rad), piOpt(new Frac(rad * rad)), X(sqrtTex(2, rad * rad), rad * rad * Math.SQRT2)],
          explanation: [`The diagonal of the square is the diameter $${2 * rad}$.`, `Area $= \\dfrac{d^2}{2} = \\dfrac{${4 * rad * rad}}{2} = ${2 * rad * rad}$.`],
          check: () => approx((rad * Math.SQRT2) ** 2, 2 * rad * rad),
        };
      }
      const s = r.int(2, 12);
      if (v === 1)
        return {
          prompt: `A circle is inscribed in a square of side $${s}$. What is the area of the circle?`,
          correct: piOpt(new Frac(s * s, 4)),
          distractors: [piOpt(new Frac(s * s)), piOpt(new Frac(s * s, 2)), piOpt(new Frac(s, 2)), piOpt(new Frac(2 * s * s))],
          explanation: [`The radius is half the side: $r = ${new Frac(s, 2).tex()}$.`, `Area $= \\pi r^2 = ${piOpt(new Frac(s * s, 4)).text.slice(1, -1)}$.`],
          check: () => approx(Math.PI * (s / 2) ** 2, (Math.PI * s * s) / 4),
        };
      if (v === 2) {
        const q = new Frac(s * s, 4);
        const sh = (c: number, f: Frac) => X(`${c} - ${f.d === 1 ? (f.n === 1 ? '' : f.n) + '\\pi' : `\\frac{${f.n === 1 ? '' : f.n}\\pi}{${f.d}}`}`, c - f.value * Math.PI);
        return {
          prompt: `A circle is inscribed in a square of side $${s}$. What is the area of the region inside the square but outside the circle?`,
          correct: sh(s * s, q),
          distractors: [sh(s * s, new Frac(s * s)), sh(4 * s, q), sh(s * s, new Frac(s * s, 2)), sh(2 * s * s, q), piOpt(q)],
          explanation: [`Square: $${s * s}$. Circle: $\\pi\\left(\\tfrac{${s}}{2}\\right)^2 = ${piOpt(q).text.slice(1, -1)}$.`, `Difference: $${sh(s * s, q).text.slice(1, -1)}$.`],
          check: () => approx(s * s - Math.PI * (s / 2) ** 2, s * s - q.value * Math.PI),
        };
      }
      const area = new Frac(s * s, 4);
      return {
        prompt: `What is the area of an equilateral triangle with side $${s}$?`,
        correct: X(sqrtTex(3, area), area.value * Math.sqrt(3)),
        distractors: [X(sqrtTex(3, new Frac(s * s, 2)), (s * s * Math.sqrt(3)) / 2), N((s * s) / 2), X(sqrtTex(3, new Frac(s, 2)), (s * Math.sqrt(3)) / 2), X(sqrtTex(2, area), area.value * Math.SQRT2)],
        explanation: [`Height: $h = \\dfrac{\\sqrt3}{2}\\cdot ${s}$.`, `Area $= \\tfrac12 \\cdot ${s} \\cdot h = \\dfrac{\\sqrt3}{4}\\cdot ${s * s} = ${sqrtTex(3, area)}$.`],
        check: () => approx(shoelace([[0, 0], [s, 0], [s / 2, (s * Math.sqrt(3)) / 2]]), area.value * Math.sqrt(3)),
      };
    },
  },
  {
    id: 'geo-isosceles',
    topic: 'geometry',
    name: 'Angles in triangles',
    gen(r) {
      const al = 2 * r.int(10, 70);
      const base = (180 - al) / 2;
      const ext = r.bool();
      const deg = (x: number) => N(x, 2, '^\\circ');
      return {
        prompt: `In triangle $ABC$, $AB = AC$ and $\\angle A = ${al}^\\circ$. What is ${ext ? 'the exterior angle at $B$' : '$\\angle B$'}?`,
        correct: deg(ext ? 180 - base : base),
        distractors: ext ? [deg(base), deg(180 - al), deg(2 * al), deg(al), deg(90 - al / 2 + al)] : [deg(180 - al), deg(al / 2), deg(180 - base), deg(al), deg(90 - al)],
        explanation: [
          `The base angles are equal: $\\angle B = \\angle C = \\dfrac{180^\\circ - ${al}^\\circ}{2} = ${num(base)}^\\circ$.`,
          ...(ext ? [`Exterior angle $= 180^\\circ - ${num(base)}^\\circ = ${num(180 - base)}^\\circ$.`] : []),
        ],
        check: () => al + 2 * base === 180,
      };
    },
  },
];
