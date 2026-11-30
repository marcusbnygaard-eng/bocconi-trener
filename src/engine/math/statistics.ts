import { Frac } from '../../lib/frac';
import { num } from '../../lib/fmt';
import { N } from '../opt';
import { approx, sum } from '../mathutil';
import type { Template } from '../types';

export const statistics: Template[] = [
  {
    id: 'stat-mean-missing',
    topic: 'statistics',
    name: 'Missing value from the mean',
    gen(r) {
      const n = r.int(4, 7);
      let others: number[], M: number, x: number;
      do {
        others = Array.from({ length: n - 1 }, () => r.int(40, 100));
        M = r.int(55, 85);
        x = n * M - sum(others);
      } while (x < 30 || x > 120);
      const s = sum(others);
      return {
        prompt: `The mean of ${n} numbers is $${M}$. ${n - 1} of them are $${others.join(',\\ ')}$. What is the remaining number?`,
        correct: N(x),
        distractors: [N(M), N(Math.round((s / (n - 1)) * 100) / 100), N(x + n), N(x - n), N((n + 1) * M - s)].filter((o) => !o.text.includes('-')),
        explanation: [`Total of all ${n} numbers: $${n}\\cdot ${M} = ${n * M}$.`, `Missing number: $${n * M} - ${s} = ${x}$.`],
        check: () => approx(sum([...others, x]) / n, M),
      };
    },
  },
  {
    id: 'stat-median',
    topic: 'statistics',
    name: 'Median',
    gen(r) {
      const n = r.int(7, 10);
      let vals: number[];
      do vals = Array.from({ length: n }, () => r.int(1, 30));
      while (new Set(vals).size < n - 2);
      const s = [...vals].sort((a, b) => a - b);
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      const unsortedMid = n % 2 ? vals[(n - 1) / 2] : (vals[n / 2 - 1] + vals[n / 2]) / 2;
      const off = n % 2 ? s[(n + 1) / 2] : s[n / 2];
      return {
        prompt: `What is the median of $${vals.join(',\\ ')}$?`,
        correct: N(med),
        distractors: [N(sum(vals) / n), N(unsortedMid), N(off), N(s[n - 1] - s[0]), N(n % 2 ? s[(n - 3) / 2] : s[n / 2 - 1])],
        explanation: [`Sort first: $${s.join(',\\ ')}$.`, n % 2 ? `Odd count (${n}): the middle (${(n + 1) / 2}th) value is $${med}$.` : `Even count (${n}): average of the ${n / 2}th and ${n / 2 + 1}th values: $\\dfrac{${s[n / 2 - 1]} + ${s[n / 2]}}{2} = ${num(med)}$.`],
        check: () => {
          const a = [...vals];
          while (a.length > 2) {
            a.splice(a.indexOf(Math.min(...a)), 1);
            a.splice(a.indexOf(Math.max(...a)), 1);
          }
          return approx(sum(a) / a.length, med);
        },
      };
    },
  },
  {
    id: 'stat-new-mean',
    topic: 'statistics',
    name: 'Combined mean',
    gen(r) {
      const n = r.int(10, 30), M = r.int(50, 80), m = r.int(2, 10);
      let K;
      do K = r.int(40, 95);
      while (K === M);
      const ans = (n * M + m * K) / (n + m);
      return {
        prompt: `A class of ${n} students has a mean score of $${M}$. ${m} new students with a mean score of $${K}$ join. What is the new mean (to 2 decimals)?`,
        correct: N(ans),
        distractors: [N((M + K) / 2), N((n * M + K) / (n + m)), N((n * M + m * K) / n), N((n * M + m * K) / (n + m + 1)), N(M + (K - M) / m)],
        explanation: [`Total points: $${n}\\cdot${M} + ${m}\\cdot${K} = ${n * M + m * K}$.`, `New mean $= ${n * M + m * K} / ${n + m} \\approx ${num(ans)}$. (A simple average of the two means ignores the group sizes.)`],
        check: () => approx(sum([...Array(n).fill(M), ...Array(m).fill(K)]) / (n + m), ans),
      };
    },
  },
  {
    id: 'stat-variance',
    topic: 'statistics',
    name: 'Variance',
    gen(r) {
      let v: number[];
      do v = Array.from({ length: 5 }, () => r.int(1, 14));
      while (sum(v) % 5 !== 0 || new Set(v).size < 3);
      const mu = sum(v) / 5;
      const ss = sum(v.map((x) => (x - mu) ** 2));
      const ans = ss / 5;
      return {
        prompt: `What is the (population) variance of $${v.join(',\\ ')}$?`,
        correct: N(ans),
        distractors: [N(ss / 4), N(ss), N(Math.sqrt(ans)), N(sum(v.map((x) => Math.abs(x - mu))) / 5), N(sum(v.map((x) => x * x)) / 5)],
        explanation: [
          `Mean: $\\mu = ${sum(v)}/5 = ${mu}$.`,
          `Squared deviations: $${v.map((x) => `(${x - mu})^2`).join(' + ')} = ${ss}$.`,
          `Variance $= ${ss}/5 = ${num(ans)}$. (Dividing by $n - 1 = 4$ gives the sample variance.)`,
        ],
        check: () => {
          const m = new Frac(sum(v), 5);
          const ex2 = new Frac(sum(v.map((x) => x * x)), 5);
          return approx(ex2.sub(m.mul(m)).value, ans);
        },
      };
    },
  },
  {
    id: 'stat-freq-table',
    topic: 'statistics',
    name: 'Mean from a frequency table',
    gen(r) {
      const vals = [0, 1, 2, 3, 4];
      const freq = vals.map(() => r.int(1, 12));
      const nTot = sum(freq);
      const tot = sum(vals.map((x, i) => x * freq[i]));
      const ans = tot / nTot;
      const [what, who] = r.pick([['Number of siblings', 'students'], ['Goals scored', 'matches'], ['Books read last month', 'people']] as const);
      return {
        prompt: `The table shows the distribution for ${nTot} ${who}. What is the mean (to 2 decimals)?`,
        table: { headers: [what, ...vals.map(String)], rows: [['Frequency', ...freq]] },
        correct: N(ans),
        distractors: [N(2), N(tot / 5), N(nTot / 5), N(freq.indexOf(Math.max(...freq))), N(tot / (nTot + 1))],
        explanation: [`Weighted sum: $${vals.map((x, i) => `${x}\\cdot ${freq[i]}`).join(' + ')} = ${tot}$.`, `Mean $= ${tot}/${nTot} \\approx ${num(ans)}$.`],
        check: () => {
          const list: number[] = [];
          vals.forEach((x, i) => { for (let k = 0; k < freq[i]; k++) list.push(x); });
          return approx(sum(list) / list.length, ans);
        },
      };
    },
  },
  {
    id: 'stat-weighted',
    topic: 'statistics',
    name: 'Weighted average (score needed)',
    gen(r) {
      const [w1, w2, w3] = r.pick([[20, 30, 50], [25, 25, 50], [30, 30, 40], [20, 20, 60], [10, 30, 60]] as const);
      let s1, s2, T, need;
      do {
        [s1, s2, T] = [r.int(40, 95), r.int(40, 95), r.int(55, 80)];
        need = (100 * T - w1 * s1 - w2 * s2) / w3;
      } while (need < 20 || need > 100 || Math.round(need * 10) !== need * 10);
      return {
        prompt: `A course grade is ${w1}% midterm, ${w2}% project and ${w3}% final exam. Lea scored $${s1}$ and $${s2}$ on the midterm and project. What must she score on the final to get an overall $${T}$?`,
        correct: N(need, 1),
        distractors: [N(3 * T - s1 - s2, 1), N(T, 1), N((T - (s1 + s2) / 2) * 2, 1), N((100 * T - w1 * s1 - w2 * s2) / 100, 1), N(need + 10, 1)].filter((o) => !o.text.includes('-')),
        fallback: (i) => N(need + i + 1, 1),
        explanation: [
          `$${w1 / 100}\\cdot ${s1} + ${w2 / 100}\\cdot ${s2} + ${w3 / 100}\\,x = ${T}$.`,
          `$${num((w1 * s1 + w2 * s2) / 100)} + ${w3 / 100}x = ${T} \\Rightarrow x = ${num(need, 1)}$.`,
        ],
        check: () => approx((w1 * s1 + w2 * s2 + w3 * need) / 100, T),
      };
    },
  },
];
