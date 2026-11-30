import { Frac } from '../../lib/frac';
import { num, numPlain } from '../../lib/fmt';
import { F, N } from '../opt';
import { approx, sum } from '../mathutil';
import type { Template } from '../types';

export const word: Template[] = [
  {
    id: 'word-work-rate',
    topic: 'word',
    name: 'Work rate',
    gen(r) {
      let t1, t2;
      do [t1, t2] = [r.int(2, 12), r.int(2, 12)];
      while (t1 === t2);
      const ans = new Frac(t1 * t2, t1 + t2);
      const h = '\\text{ h}';
      return {
        prompt: `Pipe A fills a tank in ${t1} hours and pipe B in ${t2} hours. How long does it take with both pipes open?`,
        correct: F(ans, h),
        distractors: [F(new Frac(t1 + t2, 2), h), N(t1 + t2, 2, h), F(new Frac(t1 + t2, 4), h), N(Math.abs(t1 - t2), 2, h), F(new Frac(t1 + t2, t1 * t2), h)],
        explanation: [`Rates add: $\\tfrac{1}{${t1}} + \\tfrac{1}{${t2}} = \\tfrac{${t1 + t2}}{${t1 * t2}}$ tank per hour.`, `Time $= \\dfrac{${t1 * t2}}{${t1 + t2}} = ${ans.tex()}$ h $\\approx ${num(ans.value)}$ h.`],
        check: () => approx(ans.value * (1 / t1 + 1 / t2), 1),
      };
    },
  },
  {
    id: 'word-avg-speed',
    topic: 'word',
    name: 'Average speed',
    gen(r) {
      const [v1, v2] = r.pick([[40, 60], [30, 60], [60, 90], [50, 75], [20, 30], [60, 120], [45, 90], [80, 120], [36, 60]] as const);
      const ans = (2 * v1 * v2) / (v1 + v2);
      const u = '\\text{ km/h}';
      return {
        prompt: `A car drives from A to B at ${v1} km/h and returns along the same road at ${v2} km/h. What is its average speed for the whole trip?`,
        correct: N(ans, 2, u),
        distractors: [N((v1 + v2) / 2, 2, u), N(Math.sqrt(v1 * v2), 2, u), N(v1 + v2, 2, u), N((v1 * v2) / (v1 + v2), 2, u), N(v2 - v1, 2, u)],
        explanation: [`Average speed $=$ total distance / total time. With distance $d$ each way: $\\dfrac{2d}{d/${v1} + d/${v2}}$.`, `$= \\dfrac{2\\cdot ${v1}\\cdot ${v2}}{${v1} + ${v2}} = ${num(ans)}$ km/h (not the simple mean $${(v1 + v2) / 2}$).`],
        check: () => {
          const d = 120;
          return approx((2 * d) / (d / v1 + d / v2), ans);
        },
      };
    },
  },
  {
    id: 'word-ages',
    topic: 'word',
    name: 'Age problems',
    gen(r) {
      let B, k, m, n;
      do {
        B = r.int(3, 20);
        k = r.int(3, 5);
        m = r.int(2, k - 1);
        n = ((k - m) * B) / (m - 1);
      } while (!Number.isInteger(n) || n < 1 || n > 30);
      const A = k * B;
      return {
        prompt: `A mother is now ${k} times as old as her son. In ${n} years she will be ${m} times as old as he is then. How old is the mother now?`,
        correct: N(A),
        distractors: [N(B), N(A + n), N(m * B), N(k * (B + n)), N(A - n)],
        fallback: (i) => N(A + i + 1),
        explanation: [`Son $= x$, mother $= ${k}x$. In ${n} years: $${k}x + ${n} = ${m}(x + ${n})$.`, `$${k - m}x = ${(m - 1) * n} \\Rightarrow x = ${B}$, so the mother is $${A}$.`],
        check: () => A + n === m * (B + n) && A === k * B,
      };
    },
  },
  {
    id: 'word-mixture',
    topic: 'word',
    name: 'Mixtures',
    gen(r) {
      let x, a, b, c, y;
      do {
        [x, a, b] = [r.int(2, 20), r.pick([5, 10, 15, 20, 25, 30]), r.pick([40, 50, 60, 70, 80])];
        c = r.int(a + 1, b - 1);
        y = (x * (c - a)) / (b - c);
      } while (!Number.isInteger(y * 2) || y > 60);
      const L = '\\text{ L}';
      return {
        prompt: `How many litres of a ${b}% salt solution must be added to ${x} litres of a ${a}% solution to obtain a ${c}% solution?`,
        correct: N(y, 2, L),
        distractors: [N((x * (c - a)) / (b - a), 2, L), N((x * (b - c)) / (c - a), 2, L), N(x, 2, L), N((x * c) / b, 2, L), N(y + x / 2, 2, L)],
        fallback: (i) => N(y + i + 1, 2, L),
        explanation: [`Salt balance: $${a / 100}\\cdot ${x} + ${b / 100}\\,y = ${c / 100}(${x} + y)$.`, `$${b - c}y = ${x}\\cdot${c - a} \\Rightarrow y = ${num(y)}$ L.`],
        check: () => approx((a * x + b * y) / (x + y), c),
      };
    },
  },
  {
    id: 'word-arith-seq',
    topic: 'word',
    name: 'Arithmetic sequence',
    gen(r) {
      const a1 = r.int(5, 30), d = r.int(1, 6), n = r.int(8, 25);
      const an = a1 + (n - 1) * d;
      const S = (n * (a1 + an)) / 2;
      const askSum = r.bool(0.6);
      if (!askSum)
        return {
          prompt: `A theatre has ${a1} seats in the first row, and each row has ${d} more seat${d > 1 ? "s" : ""} than the row before. How many seats are in row ${n}?`,
          correct: N(an),
          distractors: [N(a1 + n * d), N(a1 * n), N(a1 + (n - 2) * d), N(n * d), N(S)],
          explanation: [`$a_n = a_1 + (n - 1)d = ${a1} + ${n - 1}\\cdot ${d} = ${an}$.`],
          check: () => {
            let v = a1;
            for (let i = 2; i <= n; i++) v += d;
            return v === an;
          },
        };
      return {
        prompt: `A theatre has ${a1} seats in the first row, and each row has ${d} more seat${d > 1 ? "s" : ""} than the row before. There are ${n} rows. How many seats are there in total?`,
        correct: N(S),
        distractors: [N(n * an), N(n * (a1 + an)), N((n * (2 * a1 + n * d)) / 2), N(an), N(n * a1)],
        explanation: [`Last row: $a_{${n}} = ${a1} + ${n - 1}\\cdot ${d} = ${an}$.`, `Sum $= \\dfrac{n(a_1 + a_n)}{2} = \\dfrac{${n}(${a1} + ${an})}{2} = ${S}$.`],
        check: () => sum(Array.from({ length: n }, (_, i) => a1 + i * d)) === S,
      };
    },
  },
  {
    id: 'word-geom-seq',
    topic: 'word',
    name: 'Geometric sequence',
    gen(r) {
      const a1 = r.pick([1, 2, 3, 5]), q = r.pick([2, 3]), n = r.int(4, q === 2 ? 9 : 6);
      const an = a1 * q ** (n - 1);
      const askSum = r.bool(0.4);
      const S = (a1 * (q ** n - 1)) / (q - 1);
      return askSum
        ? {
            prompt: `A rumour starts with ${a1} ${a1 === 1 ? 'person' : 'people'} on day 1, and each day ${q === 2 ? 'twice' : 'three times'} as many new people hear it as the day before. How many people in total have heard it after ${n} days?`,
            correct: N(S),
            distractors: [N(an), N(a1 * q ** n), N((a1 * (q ** (n - 1) - 1)) / (q - 1)), N(n * an), N(a1 * q * n)],
            explanation: [`Geometric series: $S_n = a_1\\dfrac{q^n - 1}{q - 1} = ${a1}\\cdot\\dfrac{${q}^{${n}} - 1}{${q - 1}} = ${num(S)}$.`],
            check: () => sum(Array.from({ length: n }, (_, i) => a1 * q ** i)) === S,
          }
        : {
            prompt: `The sequence ${a1}, ${a1 * q}, ${a1 * q * q}, ... is geometric. What is the ${n}th term?`,
            correct: N(an),
            distractors: [N(a1 * q ** n), N(a1 + (n - 1) * q), N(a1 * q * (n - 1)), N(an / q === a1 ? an * q : an / q), N(q ** n)],
            fallback: (i) => N(an + i + 1),
            explanation: [`$a_n = a_1 q^{n-1} = ${a1}\\cdot ${q}^{${n - 1}} = ${num(an)}$.`],
            check: () => {
              let v = a1;
              for (let i = 1; i < n; i++) v *= q;
              return v === an;
            },
          };
    },
  },
  {
    id: 'word-break-even',
    topic: 'word',
    name: 'Cost, revenue and break-even',
    gen(r) {
      const c = r.int(2, 20), p = c + r.int(2, 15), q = r.int(50, 800);
      const Fc = (p - c) * q;
      return {
        prompt: `A firm has fixed costs of €${numPlain(Fc)} and variable costs of €${c} per unit. It sells each unit for €${p}. How many units must it sell to break even?`,
        correct: N(q, 0),
        distractors: [N(Fc / p, 0), N(Fc / (p + c), 0), N(Fc / c, 0), N((Fc + c) / p, 0), N(q * 2, 0)],
        fallback: (i) => N(q + 10 * (i + 1), 0),
        explanation: [`Profit $= ${p}x - ${c}x - ${num(Fc)} = 0$.`, `Each unit contributes $${p} - ${c} = ${p - c}$, so $x = ${num(Fc)} / ${p - c} = ${q}$.`],
        check: () => p * q - (Fc + c * q) === 0,
      };
    },
  },
];
