import { lcm } from '../../lib/frac';
import { setTex } from '../../lib/fmt';
import { N, S } from '../opt';
import type { Template } from '../types';

const CONTEXTS = [
  ['students', 'study French', 'study Spanish', 'study French', 'study Spanish'],
  ['employees', 'speak German', 'speak Italian', 'speak German', 'speak Italian'],
  ['customers', 'bought coffee', 'bought tea', 'bought coffee', 'bought tea'],
  ['members', 'play tennis', 'play football', 'play tennis', 'play football'],
] as const;

export const sets: Template[] = [
  {
    id: 'set-inclusion-exclusion',
    topic: 'sets',
    name: 'Inclusion–exclusion (two sets)',
    gen(r) {
      const [who, A, B] = r.pick(CONTEXTS);
      const onlyA = r.int(5, 40), onlyB = r.int(5, 40), both = r.int(3, 20), neither = r.int(1, 25);
      const a = onlyA + both, b = onlyB + both, N0 = onlyA + onlyB + both + neither;
      const ask = r.int(0, 2);
      const q = ['neither', `only ${A.replace(/^\w+ /, '')}`, 'at least one of the two'][ask];
      const ans = [neither, onlyA, onlyA + onlyB + both][ask];
      const pool = [
        [N0 - a - b, N0 - both, a + b - both, N0 - a - b + 2 * both, N0 - (a + b) - both],
        [a, a + both, a - b, N0 - b, b - both],
        [a + b, N0 - both, a + b - 2 * both, N0, a + both],
      ][ask].filter((x) => x >= 0);
      return {
        prompt: `Of ${N0} ${who}, ${a} ${A}, ${b} ${B}, and ${both} do both. How many ${who} ${ask === 0 ? `do neither` : ask === 1 ? `${A} but not ${B.replace(/^\w+ /, '')}` : 'do at least one of the two'}?`,
        correct: N(ans),
        distractors: pool.map((x) => N(x)),
        explanation: [
          `Union: $|A \\cup B| = |A| + |B| - |A \\cap B| = ${a} + ${b} - ${both} = ${a + b - both}$.`,
          ask === 0 ? `Neither: $${N0} - ${a + b - both} = ${neither}$.` : ask === 1 ? `Only the first: $|A| - |A\\cap B| = ${a} - ${both} = ${onlyA}$.` : `At least one $=$ the union $= ${ans}$.`,
        ],
        check: () => {
          const ppl: [boolean, boolean][] = [];
          for (let i = 0; i < onlyA; i++) ppl.push([true, false]);
          for (let i = 0; i < onlyB; i++) ppl.push([false, true]);
          for (let i = 0; i < both; i++) ppl.push([true, true]);
          for (let i = 0; i < neither; i++) ppl.push([false, false]);
          const cnt = (f: (p: [boolean, boolean]) => boolean) => ppl.filter(f).length;
          const ok = ppl.length === N0 && cnt((p) => p[0]) === a && cnt((p) => p[1]) === b && cnt((p) => p[0] && p[1]) === both;
          const real = [cnt((p) => !p[0] && !p[1]), cnt((p) => p[0] && !p[1]), cnt((p) => p[0] || p[1])][ask];
          return ok && real === ans && q.length > 0;
        },
      };
    },
  },
  {
    id: 'set-operations',
    topic: 'sets',
    name: 'Set operations',
    gen(r) {
      const sub = () => {
        const s = new Set<number>();
        const n = r.int(3, 6);
        while (s.size < n) s.add(r.int(1, 10));
        return s;
      };
      const A = sub(), B = sub(), Cs = sub();
      const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      type Ex = { tex: string; pred: (a: boolean, b: boolean, c: boolean) => boolean };
      const EX: Ex[] = [
        { tex: '(A \\cup B) \\cap C', pred: (a, b, c) => (a || b) && c },
        { tex: 'A \\cap (B \\cup C)', pred: (a, b, c) => a && (b || c) },
        { tex: '(A \\setminus B) \\cup C', pred: (a, b, c) => (a && !b) || c },
        { tex: 'A \\setminus (B \\cap C)', pred: (a, b, c) => a && !(b && c) },
        { tex: '(A \\cup B) \\setminus C', pred: (a, b, c) => (a || b) && !c },
        { tex: '(A \\cap B) \\cup (B \\cap C)', pred: (a, b, c) => (a && b) || (b && c) },
        { tex: 'B \\setminus (A \\cup C)', pred: (a, b, c) => b && !a && !c },
        { tex: '(A \\cap C) \\setminus B', pred: (a, b, c) => a && c && !b },
        { tex: 'A \\cap B \\cap C', pred: (a, b, c) => a && b && c },
        { tex: '(A \\cup C) \\cap B', pred: (a, b, c) => (a || c) && b },
      ];
      const evalEx = (e: Ex) => U.filter((x) => e.pred(A.has(x), B.has(x), Cs.has(x)));
      const so = (v: number[]) => S(setTex(v), v.length ? v : [-999]);
      const target = r.pick(EX);
      const ans = evalEx(target);
      // set-function evaluation for the check
      const union = (p: Set<number>, q: Set<number>) => new Set([...p, ...q]);
      const inter = (p: Set<number>, q: Set<number>) => new Set([...p].filter((x) => q.has(x)));
      const minus = (p: Set<number>, q: Set<number>) => new Set([...p].filter((x) => !q.has(x)));
      const viaSets: Record<string, Set<number>> = {
        [EX[0].tex]: inter(union(A, B), Cs), [EX[1].tex]: inter(A, union(B, Cs)), [EX[2].tex]: union(minus(A, B), Cs),
        [EX[3].tex]: minus(A, inter(B, Cs)), [EX[4].tex]: minus(union(A, B), Cs), [EX[5].tex]: union(inter(A, B), inter(B, Cs)),
        [EX[6].tex]: minus(B, union(A, Cs)), [EX[7].tex]: minus(inter(A, Cs), B), [EX[8].tex]: inter(inter(A, B), Cs), [EX[9].tex]: inter(union(A, Cs), B),
      };
      const fmt = (s: Set<number>) => setTex([...s].sort((a, b) => a - b));
      return {
        prompt: `Let $A = ${fmt(A)}$, $B = ${fmt(B)}$ and $C = ${fmt(Cs)}$. What is $${target.tex}$?`,
        correct: so(ans),
        distractors: r.shuffle(EX.filter((e) => e !== target)).map((e) => so(evalEx(e))),
        fallback: (i) => so([...ans, 11 + i]),
        explanation: [`Evaluate brackets first, then the outer operation. $\\setminus$ means "remove the elements of".`, `$${target.tex} = ${setTex(ans)}$.`],
        check: () => {
          const s = [...viaSets[target.tex]].sort((a, b) => a - b);
          return s.length === ans.length && s.every((x, i) => x === ans[i]);
        },
      };
    },
  },
  {
    id: 'set-divisibility',
    topic: 'sets',
    name: 'Counting with divisibility',
    gen(r) {
      const Nn = r.pick([60, 100, 120, 150, 200, 250, 300]);
      let p, q;
      do [p, q] = [r.int(2, 8), r.int(2, 8)];
      while (p >= q || q % p === 0);
      const fl = (d: number) => Math.floor(Nn / d);
      const L = lcm(p, q);
      const ask = r.int(0, 2);
      const either = fl(p) + fl(q) - fl(L);
      const ans = [either, Nn - either, fl(p) - fl(L)][ask];
      const txt = [`divisible by ${p} or by ${q}`, `divisible by neither ${p} nor ${q}`, `divisible by ${p} but not by ${q}`][ask];
      return {
        prompt: `How many integers from 1 to ${Nn} are ${txt}?`,
        correct: N(ans),
        distractors: [
          [fl(p) + fl(q), fl(p) + fl(q) - fl(p * q), Nn - either, either - fl(L)],
          [Nn - fl(p) - fl(q), Nn - fl(p) - fl(q) + fl(p * q), either, Nn - fl(L)],
          [fl(p), fl(p) - fl(q), fl(p) - fl(p * q), either],
        ][ask].map((x) => N(x)),
        explanation: [
          `Multiples of ${p}: $\\lfloor ${Nn}/${p} \\rfloor = ${fl(p)}$; of ${q}: $${fl(q)}$; of both, i.e. of $\\text{lcm}(${p},${q}) = ${L}$: $${fl(L)}$.`,
          `By ${p} or ${q}: $${fl(p)} + ${fl(q)} - ${fl(L)} = ${either}$.`,
          ...(ask === 1 ? [`Neither: $${Nn} - ${either} = ${ans}$.`] : ask === 2 ? [`By ${p} but not ${q}: $${fl(p)} - ${fl(L)} = ${ans}$.`] : []),
        ],
        check: () => {
          let c = 0;
          for (let i = 1; i <= Nn; i++) {
            const dp = i % p === 0, dq = i % q === 0;
            if ([dp || dq, !dp && !dq, dp && !dq][ask]) c++;
          }
          return c === ans;
        },
      };
    },
  },
  {
    id: 'set-three-venn',
    topic: 'sets',
    name: 'Inclusion–exclusion (three sets)',
    gen(r) {
      // regions: a only, b only, c only, ab only, ac only, bc only, abc
      const g = Array.from({ length: 7 }, () => r.int(1, 15));
      const [ao, bo, co, abo, aco, bco, abc] = g;
      const A = ao + abo + aco + abc, B = bo + abo + bco + abc, Cc = co + aco + bco + abc;
      const AB = abo + abc, AC = aco + abc, BC = bco + abc;
      const union = A + B + Cc - AB - AC - BC + abc;
      const exactlyOne = A + B + Cc - 2 * (AB + AC + BC) + 3 * abc;
      const askUnion = r.bool();
      const [s1, s2, s3] = r.pick([['economics', 'law', 'history'], ['football', 'tennis', 'swimming'], ['newspaper A', 'newspaper B', 'newspaper C']]);
      return {
        prompt: `In a survey, ${A} people like ${s1}, ${B} like ${s2}, ${Cc} like ${s3}; ${AB} like ${s1} and ${s2}, ${AC} like ${s1} and ${s3}, ${BC} like ${s2} and ${s3}, and ${abc} like all three. How many like ${askUnion ? 'at least one of the three' : 'exactly one of the three'}?`,
        correct: N(askUnion ? union : exactlyOne),
        distractors: askUnion
          ? [N(union - abc), N(A + B + Cc), N(A + B + Cc - AB - AC - BC - abc), N(union + abc), N(exactlyOne)]
          : [N(union), N(A + B + Cc - (AB + AC + BC)), N(A + B + Cc - 2 * (AB + AC + BC) + abc), N(exactlyOne - abc), N(A + B + Cc - 3 * abc)],
        explanation: askUnion
          ? [`$|A\\cup B\\cup C| = |A|+|B|+|C| - |A\\cap B| - |A\\cap C| - |B\\cap C| + |A\\cap B\\cap C|$.`, `$= ${A + B + Cc} - ${AB + AC + BC} + ${abc} = ${union}$.`]
          : [`Fill the Venn diagram from the centre out: all three $= ${abc}$; exactly two: $${abo}, ${aco}, ${bco}$.`, `Only one: $${ao} + ${bo} + ${co} = ${exactlyOne}$.`],
        check: () => (askUnion ? union === g.reduce((s, x) => s + x, 0) : exactlyOne === ao + bo + co),
      };
    },
  },
];
