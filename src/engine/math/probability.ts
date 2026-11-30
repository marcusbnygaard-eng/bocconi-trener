import { Frac } from '../../lib/frac';
import { num } from '../../lib/fmt';
import { F, N, P as Pct } from '../opt';
import { approx } from '../mathutil';
import type { Template } from '../types';

export const probability: Template[] = [
  {
    id: 'prob-dice-sum',
    topic: 'probability',
    name: 'Two dice',
    gen(r) {
      const ge = r.bool(0.4);
      const s = ge ? r.int(7, 11) : r.int(3, 11);
      const ways = (t: number) => (t < 2 || t > 12 ? 0 : 6 - Math.abs(t - 7));
      let cnt = 0;
      for (let t = s; t <= (ge ? 12 : s); t++) cnt += ways(t);
      const p = new Frac(cnt, 36);
      return {
        prompt: `Two fair dice are rolled. What is the probability that the sum is ${ge ? `at least ${s}` : `exactly ${s}`}?`,
        correct: F(p),
        distractors: ge
          ? [F(new Frac(13 - s, 11)), F(new Frac(cnt - ways(s), 36)), F(new Frac(36 - cnt, 36)), F(new Frac(cnt, 21)), F(new Frac(cnt + ways(s - 1), 36))]
          : [F(new Frac(1, 11)), F(new Frac(Math.ceil(cnt / 2), 21)), F(new Frac(1, 6)), F(new Frac(36 - cnt, 36)), F(new Frac(cnt + 1, 36))],
        explanation: [
          `There are $36$ equally likely ordered outcomes (the dice are distinguishable).`,
          ge ? `Favourable: ${Array.from({ length: 13 - s }, (_, i) => `sum ${s + i}: ${ways(s + i)}`).join(', ')} — total ${cnt}.` : `Pairs with sum ${s}: ${cnt} (e.g. $(1, ${s - 1})$ and $(${s - 1}, 1)$ are different outcomes).`,
          `$P = \\dfrac{${cnt}}{36} = ${p.tex()}$.`,
        ],
        check: () => {
          let c = 0;
          for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (ge ? a + b >= s : a + b === s) c++;
          return new Frac(c, 36).eq(p);
        },
      };
    },
  },
  {
    id: 'prob-urn',
    topic: 'probability',
    name: 'Drawing without replacement',
    gen(r) {
      const red = r.int(2, 7), blue = r.int(2, 7), n = red + blue;
      const ask = r.int(0, 2);
      const tot = n * (n - 1);
      const ans = [new Frac(red * (red - 1), tot), new Frac(red * (red - 1) + blue * (blue - 1), tot), new Frac(2 * red * blue, tot)][ask];
      const dist = [
        [new Frac(red * red, n * n), new Frac(red * (red - 1), n * n), new Frac(red, n), new Frac(red * (red - 1), 2 * tot), new Frac(red - 1, n - 1)],
        [new Frac(red * red + blue * blue, n * n), new Frac(red * (red - 1), tot), new Frac(1, 2), new Frac(2 * red * blue, tot), new Frac(red * blue, tot)],
        [new Frac(red * blue, tot), new Frac(2 * red * blue, n * n), new Frac(red * blue, n * n), new Frac(1, 2), new Frac(red * (red - 1) + blue * (blue - 1), tot)],
      ][ask];
      const what = ['both are red', 'both have the same colour', 'one is red and one is blue'][ask];
      return {
        prompt: `A bag contains ${red} red and ${blue} blue balls. Two balls are drawn at random without replacement. What is the probability that ${what}?`,
        correct: F(ans),
        distractors: dist.map((f) => F(f)),
        explanation: [
          ask === 0
            ? `$P = \\dfrac{${red}}{${n}}\\cdot\\dfrac{${red - 1}}{${n - 1}} = ${ans.tex()}$ (the second draw has one ball fewer).`
            : ask === 1
              ? `$P(RR) + P(BB) = \\dfrac{${red}\\cdot${red - 1}}{${n}\\cdot${n - 1}} + \\dfrac{${blue}\\cdot${blue - 1}}{${n}\\cdot${n - 1}} = ${ans.tex()}$.`
              : `$P(RB) + P(BR) = 2\\cdot\\dfrac{${red}\\cdot${blue}}{${n}\\cdot${n - 1}} = ${ans.tex()}$ (two possible orders).`,
        ],
        check: () => {
          let c = 0, t = 0;
          for (let i = 0; i < n; i++)
            for (let j = 0; j < n; j++) {
              if (i === j) continue;
              t++;
              const ri = i < red, rj = j < red;
              if ([ri && rj, ri === rj, ri !== rj][ask]) c++;
            }
          return new Frac(c, t).eq(ans);
        },
      };
    },
  },
  {
    id: 'prob-table-conditional',
    topic: 'probability',
    name: 'Conditional probability from a table',
    gen(r) {
      const [g1, g2, o1, o2, who] = r.pick([
        ['Economics', 'Law', 'Passed', 'Failed', 'students'],
        ['Under 30', '30 or older', 'Uses app', 'Does not use app', 'customers'],
        ['Milan', 'Rome', 'Promoted', 'Not promoted', 'employees'],
      ] as const);
      const a = r.int(10, 60), b = r.int(5, 40), c = r.int(10, 60), d = r.int(5, 40);
      const T = a + b + c + d;
      const rev = r.bool();
      const ans = rev ? new Frac(a, a + c) : new Frac(a, a + b);
      return {
        prompt: rev ? `The table shows ${T} ${who}. A person is chosen at random among those in "${o1}". What is the probability that they are in "${g1}"?` : `The table shows ${T} ${who}. A person is chosen at random among those in "${g1}". What is the probability that they are in "${o1}"?`,
        table: { headers: ['', o1, o2], rows: [[g1, a, b], [g2, c, d]] },
        correct: F(ans),
        distractors: [F(rev ? new Frac(a, a + b) : new Frac(a, a + c)), F(new Frac(a, T)), F(rev ? new Frac(a + b, T) : new Frac(a + c, T)), F(rev ? new Frac(c, a + c) : new Frac(b, a + b)), F(new Frac(a, b + c + d))],
        explanation: [
          `Conditioning restricts to ${rev ? `the "${o1}" column: $${a} + ${c} = ${a + c}$` : `the "${g1}" row: $${a} + ${b} = ${a + b}$`} people.`,
          `Of those, $${a}$ are in both groups: $P = ${ans.tex()}$.`,
        ],
        check: () => {
          const recs: [number, number][] = [];
          const add = (n: number, g: number, o: number) => { for (let i = 0; i < n; i++) recs.push([g, o]); };
          add(a, 1, 1); add(b, 1, 2); add(c, 2, 1); add(d, 2, 2);
          const cond = recs.filter((x) => (rev ? x[1] === 1 : x[0] === 1));
          return new Frac(cond.filter((x) => x[0] === 1 && x[1] === 1).length, cond.length).eq(ans);
        },
      };
    },
  },
  {
    id: 'prob-total',
    topic: 'probability',
    name: 'Law of total probability',
    gen(r) {
      const p = r.pick([20, 25, 30, 40, 60, 70, 75]);
      let dA, dB;
      do [dA, dB] = [r.int(1, 9), r.int(1, 9)];
      while (dA === dB);
      const ans = (p * dA + (100 - p) * dB) / 100;
      return {
        prompt: `Machine A makes ${p}% of a factory's products and machine B the rest. ${dA}% of A's products and ${dB}% of B's products are defective. What percentage of all products are defective?`,
        correct: Pct(ans, 2),
        distractors: [Pct((dA + dB) / 2, 2), Pct(dA + dB, 2), Pct((p * dA) / 100, 2), Pct((p * dB + (100 - p) * dA) / 100, 2), Pct((dA * dB) / 10, 2)],
        explanation: [
          `$P(D) = P(A)P(D\\mid A) + P(B)P(D\\mid B)$.`,
          `$= ${p / 100}\\cdot ${dA}\\% + ${(100 - p) / 100}\\cdot ${dB}\\% = ${num(ans)}\\%$.`,
        ],
        check: () => {
          const items = 10000;
          const fromA = (items * p) / 100, fromB = items - fromA;
          return approx((((fromA * dA) / 100 + (fromB * dB) / 100) / items) * 100, ans);
        },
      };
    },
  },
  {
    id: 'prob-bayes',
    topic: 'probability',
    name: "Bayes' theorem",
    gen(r) {
      const prev = r.pick([1, 2, 5, 10, 20]);
      const sens = r.pick([80, 90, 95, 99]);
      const fp = r.pick([5, 10, 15, 20]);
      const tp = prev * sens, fpos = (100 - prev) * fp;
      const ans = (100 * tp) / (tp + fpos);
      return {
        prompt: `A disease affects ${prev}% of a population. A test is positive for ${sens}% of sick people and for ${fp}% of healthy people. If a randomly chosen person tests positive, what is the probability (to 1 decimal) that they are sick?`,
        correct: Pct(ans, 1),
        distractors: [Pct(sens, 1), Pct((prev * sens) / 100, 1), Pct(100 - ans, 1), Pct(prev, 1), Pct((100 * sens) / (sens + fp), 1)],
        explanation: [
          `Imagine 10,000 people: ${prev * 100} sick, of whom ${(prev * sens)} test positive; ${(100 - prev) * 100} healthy, of whom ${(100 - prev) * fp} test positive.`,
          `$P(\\text{sick}\\mid +) = \\dfrac{${tp}}{${tp} + ${fpos}} \\approx ${num(ans, 1)}\\%$.`,
          `Note: this is much lower than ${sens}% because sick people are rare (base rate).`,
        ],
        check: () => {
          const pop = 1_000_000;
          const sick = (pop * prev) / 100, healthy = pop - sick;
          const pos = (sick * sens) / 100 + (healthy * fp) / 100;
          return approx((100 * ((sick * sens) / 100)) / pos, ans);
        },
      };
    },
  },
  {
    id: 'prob-at-least-one',
    topic: 'probability',
    name: 'At least one (complement)',
    gen(r) {
      const [k, what, thing] = r.pick([[6, 'a fair die is rolled', 'a six'], [2, 'a fair coin is tossed', 'heads'], [4, 'a card is drawn (with replacement) from a full deck', 'a heart']] as const);
      const n = r.int(2, k === 2 ? 5 : 4);
      const q = new Frac((k - 1) ** n, k ** n);
      const ans = new Frac(1).sub(q);
      return {
        prompt: `${what[0].toUpperCase() + what.slice(1)} ${n} times. What is the probability of getting ${thing} at least once?`,
        correct: F(ans),
        distractors: [F(new Frac(n, k)), F(q), F(new Frac(1).sub(new Frac(1, k ** n))), F(new Frac(n * (k - 1) ** (n - 1), k ** n)), F(new Frac(1, k ** n))],
        explanation: [`Complement: "not once" has probability $\\left(\\tfrac{${k - 1}}{${k}}\\right)^{${n}} = ${q.tex()}$.`, `$P(\\text{at least once}) = 1 - ${q.tex()} = ${ans.tex()}$.`],
        check: () => {
          let c = 0;
          for (let x = 0; x < k ** n; x++) {
            let y = x, hit = false;
            for (let i = 0; i < n; i++) {
              if (y % k === 0) hit = true;
              y = Math.floor(y / k);
            }
            if (hit) c++;
          }
          return new Frac(c, k ** n).eq(ans);
        },
      };
    },
  },
  {
    id: 'prob-independent',
    topic: 'probability',
    name: 'Independent events',
    gen(r) {
      const a = r.int(1, 9) / 10, b = r.int(1, 9) / 10;
      const ask = r.int(0, 2);
      const union = a + b - a * b, one = a + b - 2 * a * b, neither = (1 - a) * (1 - b);
      const ans = [union, one, neither][ask];
      const pool = [
        [a + b, a * b, 1 - a * b, one, union + a * b],
        [union, a + b, 1 - a * b, a * (1 - b), a * b],
        [1 - a - b, 1 - a * b, a * b, 1 - union + a * b, (1 - a) + (1 - b)],
      ][ask];
      return {
        prompt: `$A$ and $B$ are independent events with $P(A) = ${a}$ and $P(B) = ${b}$. What is the probability that ${['at least one of them occurs', 'exactly one of them occurs', 'neither occurs'][ask]}?`,
        correct: N(ans, 2),
        distractors: pool.map((x) => N(x, 2)),
        explanation: [
          `Independence: $P(A\\cap B) = P(A)P(B) = ${num(a * b)}$.`,
          [`$P(A\\cup B) = ${a} + ${b} - ${num(a * b)} = ${num(union)}$.`, `$P(\\text{exactly one}) = P(A) + P(B) - 2P(A\\cap B) = ${num(one)}$.`, `$P(\\text{neither}) = (1 - ${a})(1 - ${b}) = ${num(neither)}$.`][ask],
        ],
        check: () => {
          const cells = [a * b, a * (1 - b), (1 - a) * b, (1 - a) * (1 - b)];
          const v = [cells[0] + cells[1] + cells[2], cells[1] + cells[2], cells[3]][ask];
          return approx(v, ans);
        },
      };
    },
  },
];
