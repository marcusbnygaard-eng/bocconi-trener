import { num } from '../../lib/fmt';
import { N } from '../opt';
import { C, P, countSubsets, fact, permutations, popcount } from '../mathutil';
import type { Template } from '../types';

const nb = (v: number) => N(v, 0);

export const combinatorics: Template[] = [
  {
    id: 'comb-committee',
    topic: 'combinatorics',
    name: 'Combinations (committee)',
    gen(r) {
      const n = r.int(6, 12), k = r.int(2, 4);
      return {
        prompt: `In how many ways can a committee of ${k} people be chosen from ${n} candidates? (All members have equal roles.)`,
        correct: nb(C(n, k)),
        distractors: [nb(P(n, k)), nb(C(n, k - 1)), nb(n * k), nb(n ** k), nb(C(n, k) * 2)],
        explanation: [`Order does not matter, so use combinations: $\\binom{${n}}{${k}} = \\dfrac{${n}!}{${k}!\\,${n - k}!} = ${num(C(n, k))}$.`, `(Using $P(${n},${k}) = ${num(P(n, k))}$ would count each committee $${k}! = ${fact(k)}$ times.)`],
        check: () => countSubsets(n, (m) => popcount(m) === k) === C(n, k),
      };
    },
  },
  {
    id: 'comb-together',
    topic: 'combinatorics',
    name: 'Arrangements with a restriction',
    gen(r) {
      const n = r.int(4, 6);
      const together = r.bool();
      const tog = 2 * fact(n - 1);
      const ans = together ? tog : fact(n) - tog;
      return {
        prompt: `${n} people, including Anna and Ben, sit in a row. In how many arrangements do Anna and Ben sit ${together ? 'next to each other' : 'NOT next to each other'}?`,
        correct: nb(ans),
        distractors: together ? [nb(fact(n - 1)), nb(fact(n) - tog), nb(2 * fact(n - 2)), nb(fact(n)), nb((n - 1) * fact(n - 2))] : [nb(tog), nb(fact(n) - fact(n - 1)), nb(fact(n)), nb(fact(n - 2) * (n - 2)), nb(fact(n) - 2 * fact(n - 2))],
        explanation: [
          `Glue Anna and Ben into one block: $${n - 1}$ units, $${n - 1}! = ${fact(n - 1)}$ orders, times $2$ for the order inside the block: $${tog}$.`,
          ...(together ? [] : [`Not together: total minus together $= ${n}! - ${tog} = ${fact(n)} - ${tog} = ${ans}$.`]),
        ],
        check: () => {
          const ps = permutations([...Array(n).keys()]);
          const c = ps.filter((p) => Math.abs(p.indexOf(0) - p.indexOf(1)) === 1).length;
          return (together ? c : ps.length - c) === ans;
        },
      };
    },
  },
  {
    id: 'comb-anagram',
    topic: 'combinatorics',
    name: 'Arrangements with repeated letters',
    gen(r) {
      const w = r.pick(['BANANA', 'LETTER', 'BOCCONI', 'COFFEE', 'PEPPER', 'SUCCESS', 'BALLOON', 'ADDRESS', 'MAMMAL', 'PARALLEL', 'ASSESS', 'COMMITTEE', 'TATTOO', 'ACCESS', 'GAGGLE']);
      const counts: Record<string, number> = {};
      for (const ch of w) counts[ch] = (counts[ch] || 0) + 1;
      const reps = Object.values(counts).filter((c) => c > 1);
      const den = reps.reduce((s, c) => s * fact(c), 1);
      const n = w.length;
      const ans = fact(n) / den;
      return {
        prompt: `How many distinct arrangements of the letters of the word ${w} are there?`,
        correct: nb(ans),
        distractors: [nb(fact(n)), nb(fact(n) / reps.reduce((s, c) => s * c, 1)), nb(fact(n) / fact(reps.reduce((s, c) => s + c, 0))), nb(fact(n) / fact(reps[0])), nb(ans * 2)],
        explanation: [
          `${n} letters; repeated: ${Object.entries(counts).filter(([, c]) => c > 1).map(([l, c]) => `${l}×${c}`).join(', ')}.`,
          `$\\dfrac{${n}!}{${reps.map((c) => c + '!').join('\\,')}} = \\dfrac{${num(fact(n))}}{${den}} = ${num(ans)}$.`,
        ],
        check: () => {
          const memo = new Map<string, number>();
          const f = (cs: number[]): number => {
            if (cs.every((c) => c === 0)) return 1;
            const k = cs.join(',');
            if (memo.has(k)) return memo.get(k)!;
            let s = 0;
            cs.forEach((c, i) => {
              if (c > 0) {
                const nx = cs.slice();
                nx[i]--;
                s += f(nx);
              }
            });
            memo.set(k, s);
            return s;
          };
          return f(Object.values(counts)) === ans;
        },
      };
    },
  },
  {
    id: 'comb-codes',
    topic: 'combinatorics',
    name: 'Codes with/without repetition',
    gen(r) {
      const n = r.int(4, 8), k = r.int(3, 4), rep = r.bool();
      const ans = rep ? n ** k : P(n, k);
      return {
        prompt: `A code consists of ${k} symbols chosen from ${n} different symbols${rep ? ', and symbols may be repeated' : ', and all symbols in the code must be different'}. Order matters. How many codes are possible?`,
        correct: nb(ans),
        distractors: [nb(rep ? P(n, k) : n ** k), nb(C(n, k)), nb(k ** n), nb(n * k), nb(rep ? n ** (k - 1) : P(n, k - 1))],
        explanation: rep
          ? [`Each of the ${k} positions has ${n} choices: $${n}^{${k}} = ${num(ans)}$.`]
          : [`${n} choices for the first position, ${n - 1} for the second, ...: $${Array.from({ length: k }, (_, i) => n - i).join('\\cdot')} = ${num(ans)}$.`],
        check: () => {
          let c = 0;
          const total = n ** k;
          for (let x = 0; x < total; x++) {
            const digits: number[] = [];
            let y = x;
            for (let i = 0; i < k; i++) {
              digits.push(y % n);
              y = Math.floor(y / n);
            }
            if (rep || new Set(digits).size === k) c++;
          }
          return c === ans;
        },
      };
    },
  },
  {
    id: 'comb-mixed-committee',
    topic: 'combinatorics',
    name: 'Committees with conditions',
    gen(r) {
      const men = r.int(4, 7), women = r.int(3, 6);
      const atLeast = r.bool();
      if (atLeast) {
        const k = r.int(3, 4);
        const ans = C(men + women, k) - C(men, k);
        return {
          prompt: `A team of ${k} is chosen from ${men} men and ${women} women. How many teams contain at least one woman?`,
          correct: nb(ans),
          distractors: [nb(women * C(men + women - 1, k - 1)), nb(C(men + women, k)), nb(women * C(men, k - 1)), nb(C(men + women, k) - C(women, k)), nb(C(women, 1) + C(men, k - 1))],
          explanation: [
            `Use the complement: all teams minus teams with no women.`,
            `$\\binom{${men + women}}{${k}} - \\binom{${men}}{${k}} = ${C(men + women, k)} - ${C(men, k)} = ${ans}$.`,
            `(Choosing "one woman, then any ${k - 1}" counts some teams several times.)`,
          ],
          check: () => countSubsets(men + women, (m) => popcount(m) === k && m >> men !== 0) === ans,
        };
      }
      const a = r.int(2, 3), b = r.int(1, 2);
      const ans = C(men, a) * C(women, b);
      return {
        prompt: `A committee of ${a} men and ${b} women is chosen from ${men} men and ${women} women. How many committees are possible?`,
        correct: nb(ans),
        distractors: [nb(C(men, a) + C(women, b)), nb(C(men + women, a + b)), nb(P(men, a) * P(women, b)), nb(C(men, b) * C(women, a)), nb(men * women)],
        explanation: [`Choose the men and the women independently and multiply: $\\binom{${men}}{${a}}\\cdot\\binom{${women}}{${b}} = ${C(men, a)}\\cdot ${C(women, b)} = ${ans}$.`],
        check: () => countSubsets(men + women, (m) => popcount(m & ((1 << men) - 1)) === a && popcount(m >> men) === b) === ans,
      };
    },
  },
  {
    id: 'comb-roles',
    topic: 'combinatorics',
    name: 'Permutations (distinct roles)',
    gen(r) {
      const n = r.int(6, 12);
      const v = r.bool();
      const ans = v ? P(n, 3) : n * C(n - 1, 2);
      return {
        prompt: v
          ? `A club with ${n} members elects a president, a vice-president and a treasurer (three different people). In how many ways can this be done?`
          : `A club with ${n} members chooses a president and, among the remaining members, a committee of 2 (equal roles). In how many ways?`,
        correct: nb(ans),
        distractors: v ? [nb(C(n, 3)), nb(n ** 3), nb(3 * n), nb(P(n, 2)), nb(3 * C(n, 3) )] : [nb(C(n, 3)), nb(P(n, 3)), nb(n * C(n, 2)), nb(n * P(n - 1, 2)), nb(C(n, 3) * 2)],
        explanation: v
          ? [`Roles are different, so order matters: $${n}\\cdot${n - 1}\\cdot${n - 2} = ${ans}$.`]
          : [`President: $${n}$ choices. Committee from the other $${n - 1}$: $\\binom{${n - 1}}{2} = ${C(n - 1, 2)}$.`, `Total: $${n}\\cdot ${C(n - 1, 2)} = ${ans}$.`],
        check: () => {
          let c = 0;
          for (let a = 0; a < n; a++)
            for (let b = 0; b < n; b++)
              for (let d = 0; d < n; d++) {
                if (a === b || a === d || b === d) continue;
                if (v || b < d) c++;
              }
          return c === ans;
        },
      };
    },
  },
  {
    id: 'comb-pairs',
    topic: 'combinatorics',
    name: 'Handshakes and diagonals',
    gen(r) {
      const n = r.int(5, 20);
      const diag = r.bool();
      const ans = diag ? (n * (n - 3)) / 2 : C(n, 2);
      return {
        prompt: diag ? `How many diagonals does a convex polygon with ${n} sides have?` : `At a meeting, each of ${n} people shakes hands once with every other person. How many handshakes take place?`,
        correct: nb(ans),
        distractors: diag ? [nb(n * (n - 3)), nb(C(n, 2)), nb(n * (n - 1)), nb(C(n, 2) + n), nb(n * (n - 2) / 2)] : [nb(n * (n - 1)), nb(n * n), nb(C(n, 2) - n), nb(n * (n + 1) / 2), nb(2 * n)],
        fallback: (i) => nb(ans + i + 1),
        explanation: diag
          ? [`Each vertex connects to $n - 3$ others by a diagonal (not itself, not its two neighbours): $${n}\\cdot${n - 3}$.`, `Each diagonal is counted twice: $\\dfrac{${n}\\cdot${n - 3}}{2} = ${ans}$.`]
          : [`Each handshake is an unordered pair: $\\binom{${n}}{2} = \\dfrac{${n}\\cdot${n - 1}}{2} = ${ans}$.`],
        check: () => {
          let c = 0;
          for (let i = 0; i < n; i++)
            for (let j = i + 1; j < n; j++) {
              const adj = j - i === 1 || (i === 0 && j === n - 1);
              if (!diag || !adj) c++;
            }
          return c === ans;
        },
      };
    },
  },
];
