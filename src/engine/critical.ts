import type { Rng } from '../lib/rng';
import { T } from './opt';
import { permutations } from './mathutil';
import type { Template } from './types';

export const TFC = ['True', 'False', 'Cannot be determined'];
/** fixed True / False / Cannot be determined options with an explanation for each wrong choice */
const tfc = (correct: number) => ({
  options: TFC,
  correct,
  whys: [
    correct === 1 ? 'Opplysningene utelukker påstanden, så den kan ikke være sann.' : 'Det finnes en situasjon som passer med alle opplysningene, der påstanden er **usann**. Da kan du ikke svare «True».',
    correct === 0 ? 'Påstanden følger nødvendigvis av opplysningene, så den kan ikke være usann.' : 'Det finnes en situasjon som passer med alle opplysningene, der påstanden er **sann**. Da kan du ikke svare «False».',
    'Opplysningene er nok til å avgjøre spørsmålet. «Cannot be determined» er bare riktig når både sann og usann er mulig. Se løsningen for kjeden som avgjør det.',
  ],
});

/* ---------------- Syllogisms evaluated on Venn models ---------------- */
type Kind = 'all' | 'no' | 'some' | 'someNot';
interface Stmt { kind: Kind; x: number; y: number }
const NOUNS = ['economists', 'musicians', 'runners', 'investors', 'engineers', 'chess players', 'teachers', 'artists', 'lawyers', 'cyclists', 'writers', 'students'];

const phrase = (s: Stmt, n: string[]) =>
  ({ all: `All ${n[s.x]} are ${n[s.y]}.`, no: `No ${n[s.x]} are ${n[s.y]}.`, some: `Some ${n[s.x]} are ${n[s.y]}.`, someNot: `Some ${n[s.x]} are not ${n[s.y]}.` })[s.kind];

/** model: bitmask over regions 1..7 (bit r-1 set = region r non-empty); region r has term t iff r & (1<<t) */
function holds(s: Stmt, model: number): boolean {
  const regions = [1, 2, 3, 4, 5, 6, 7].filter((rg) => model & (1 << (rg - 1)));
  const X = 1 << s.x, Y = 1 << s.y;
  switch (s.kind) {
    case 'all': return !regions.some((rg) => rg & X && !(rg & Y));
    case 'no': return !regions.some((rg) => rg & X && rg & Y);
    case 'some': return regions.some((rg) => rg & X && rg & Y);
    case 'someNot': return regions.some((rg) => rg & X && !(rg & Y));
  }
}
function models(prem: Stmt[]): number[] {
  const out: number[] = [];
  for (let m = 1; m < 128; m++) {
    const nonEmpty = [0, 1, 2].every((t) => [1, 2, 3, 4, 5, 6, 7].some((rg) => m & (1 << (rg - 1)) && rg & (1 << t)));
    if (nonEmpty && prem.every((p) => holds(p, m))) out.push(m);
  }
  return out;
}
function vennAnswer(prem: Stmt[], c: Stmt): number | null {
  const ms = models(prem);
  if (!ms.length) return null;
  const t = ms.filter((m) => holds(c, m)).length;
  return t === ms.length ? 0 : t === 0 ? 1 : 2;
}
/** Independent check: populations of individuals (one per non-empty region) */
function vennAnswerPop(prem: Stmt[], c: Stmt): number | null {
  const ev = (s: Stmt, pop: boolean[][]) => {
    const inX = pop.filter((p) => p[s.x]);
    if (s.kind === 'all') return inX.every((p) => p[s.y]);
    if (s.kind === 'no') return inX.every((p) => !p[s.y]);
    if (s.kind === 'some') return inX.some((p) => p[s.y]);
    return inX.some((p) => !p[s.y]);
  };
  let any = false, allT = true, allF = true;
  const types = [1, 2, 3, 4, 5, 6, 7].map((rg) => [0, 1, 2].map((t) => !!(rg & (1 << t))));
  for (let m = 1; m < 128; m++) {
    const pop = types.filter((_, i) => m & (1 << i));
    if (![0, 1, 2].every((t) => pop.some((p) => p[t]))) continue;
    if (!prem.every((p) => ev(p, pop))) continue;
    any = true;
    if (ev(c, pop)) allF = false;
    else allT = false;
  }
  if (!any) return null;
  return allT ? 0 : allF ? 1 : 2;
}
function describeModel(m: number, n: string[]): string {
  const parts: string[] = [];
  for (let rg = 1; rg <= 7; rg++) {
    if (!(m & (1 << (rg - 1)))) continue;
    const ins = [0, 1, 2].filter((t) => rg & (1 << t)).map((t) => n[t]);
    const outs = [0, 1, 2].filter((t) => !(rg & (1 << t))).map((t) => n[t]);
    parts.push(`people who are ${ins.join(' and ')}${outs.length ? ` but not ${outs.join(' or ')}` : ''}`);
  }
  return parts.join('; ');
}
const pc = (m: number) => [0, 1, 2, 3, 4, 5, 6].filter((i) => m & (1 << i)).length;

/* ---------------- Orderings ---------------- */
const PEOPLE = ['Anna', 'Ben', 'Carla', 'David', 'Elena', 'Fabio', 'Giulia', 'Hugo', 'Ines', 'Jonas'];
const RELS = [
  ['is taller than', 'is shorter than', 'tallest to shortest'],
  ['is older than', 'is younger than', 'oldest to youngest'],
  ['scored higher than', 'scored lower than', 'highest to lowest score'],
  ['arrived earlier than', 'arrived later than', 'first to last arrival'],
] as const;
interface Order { names: string[]; rel: readonly [string, string, string]; clues: [number, number][]; reach: boolean[][] }
function closure(n: number, clues: [number, number][]) {
  const R = Array.from({ length: n }, () => Array(n).fill(false));
  for (const [a, b] of clues) R[a][b] = true;
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (R[i][k] && R[k][j]) R[i][j] = true;
  return R;
}
function makeOrder(r: Rng, nClues: number): Order {
  const names = r.shuffle([...PEOPLE]).slice(0, 5);
  const rank = r.shuffle([0, 1, 2, 3, 4]); // rank[i] = position of person i (0 = top)
  let clues: [number, number][] = [];
  // every person must appear in at least one clue
  do {
    clues = [];
    while (clues.length < nClues) {
      const a = r.int(0, 4), b = r.int(0, 4);
      if (a === b) continue;
      const [hi, lo] = rank[a] < rank[b] ? [a, b] : [b, a];
      if (clues.some(([p, q]) => (p === hi && q === lo) || (p === lo && q === hi))) continue;
      clues.push([hi, lo]);
    }
  } while (new Set(clues.flat()).size < 5);
  return { names, rel: r.pick(RELS), clues, reach: closure(5, clues) };
}
const clueText = (o: Order, [a, b]: [number, number], flip: boolean) => (flip ? `${o.names[b]} ${o.rel[1]} ${o.names[a]}.` : `${o.names[a]} ${o.rel[0]} ${o.names[b]}.`);
const orderAnswer = (o: Order, a: number, b: number) => (o.reach[a][b] ? 0 : o.reach[b][a] ? 1 : 2);
function consistentPerms(o: Order) {
  return permutations([0, 1, 2, 3, 4]).filter((p) => o.clues.every(([a, b]) => p.indexOf(a) < p.indexOf(b)));
}
function chain(o: Order, a: number, b: number): string {
  const prev = Array(5).fill(-1);
  const q = [a];
  const seen = new Set([a]);
  while (q.length) {
    const x = q.shift()!;
    for (const [p, s] of o.clues) if (p === x && !seen.has(s)) { seen.add(s); prev[s] = x; q.push(s); }
  }
  const path = [b];
  while (path[0] !== a) path.unshift(prev[path[0]]);
  return path.map((i) => o.names[i]).join(' → ');
}

export const critical: Template[] = [
  {
    id: 'ct-venn',
    topic: 'critical',
    name: 'Syllogism: true / false / cannot be determined',
    gen(r) {
      const n = r.shuffle([...NOUNS]).slice(0, 3);
      const target = r.int(0, 2);
      const kinds: Kind[] = ['all', 'no', 'some', 'someNot'];
      // classic form: premise on {A,B}, premise on {B,C}, conclusion (usually) on {A,C}
      const rs = (p: number, q: number): Stmt => (r.bool() ? { kind: r.pick(kinds), x: p, y: q } : { kind: r.pick(kinds), x: q, y: p });
      let prem: Stmt[] = [], c: Stmt = rs(0, 2), ans: number | null = null;
      for (let k = 0; k < 400; k++) {
        prem = [rs(0, 1), rs(1, 2)];
        c = r.bool(0.8) ? rs(0, 2) : r.bool() ? rs(0, 1) : rs(1, 2);
        if (prem.some((p) => p.kind === c.kind && p.x === c.x && p.y === c.y)) continue;
        const a = vennAnswer(prem, c);
        if (a === null) continue;
        ans = a;
        if (a === target) break;
      }
      const ms = models(prem).sort((a, b) => pc(a) - pc(b));
      const tm = ms.find((m) => holds(c, m)), fm = ms.find((m) => !holds(c, m));
      const expl = [
        `Treat the statements as facts (assume each group has at least one member) and test whether any situation satisfying them could make the conclusion fail — or hold.`,
        ans === 0
          ? `Every situation consistent with the statements makes "${phrase(c, n)}" true, e.g. ${describeModel(tm!, n)}. So it is True.`
          : ans === 1
            ? `No situation consistent with the statements allows "${phrase(c, n)}". E.g. ${describeModel(fm!, n)}. So it is False.`
            : `It can go either way. True in: ${describeModel(tm!, n)}. False in: ${describeModel(fm!, n)}.`,
      ];
      return {
        prompt: `${prem.map((p) => phrase(p, n)).join(' ')}\n\nBased only on these statements, is the following conclusion true, false, or cannot it be determined?\n\n**${phrase(c, n)}**`,
        fixed: tfc(ans!),
        explanation: expl,
        check: () => vennAnswerPop(prem, c) === ans,
      };
    },
  },
  {
    id: 'ct-order',
    topic: 'critical',
    name: 'Ordering: true / false / cannot be determined',
    gen(r) {
      const target = r.int(0, 2);
      let o = makeOrder(r, 3), a = 0, b = 1, ans = 0;
      for (let k = 0; k < 300; k++) {
        o = makeOrder(r, r.int(3, 4));
        a = r.int(0, 4);
        do b = r.int(0, 4);
        while (b === a);
        if (o.clues.some(([p, q]) => (p === a && q === b) || (p === b && q === a))) continue;
        ans = orderAnswer(o, a, b);
        if (ans === target) break;
      }
      const flips = o.clues.map(() => r.bool(0.3));
      const statement = r.bool() ? `${o.names[a]} ${o.rel[0]} ${o.names[b]}.` : `${o.names[b]} ${o.rel[1]} ${o.names[a]}.`;
      const perms = consistentPerms(o);
      const pT = perms.find((p) => p.indexOf(a) < p.indexOf(b)), pF = perms.find((p) => p.indexOf(a) > p.indexOf(b));
      const show = (p: number[]) => p.map((i) => o.names[i]).join(', ');
      return {
        prompt: `${o.clues.map((c, i) => clueText(o, c, flips[i])).join(' ')}\n\nIs the following statement true, false, or cannot it be determined?\n\n**${statement}**`,
        fixed: tfc(ans),
        explanation: [
          `Write each clue as an arrow from higher to lower (${o.rel[2]}) and follow chains of arrows.`,
          ans === 0
            ? `Chain: ${chain(o, a, b)}, so ${o.names[a]} ${o.rel[0]} ${o.names[b]}: True.`
            : ans === 1
              ? `Chain: ${chain(o, b, a)}, so ${o.names[b]} ${o.rel[0]} ${o.names[a]}: the statement is False.`
              : `No chain connects ${o.names[a]} and ${o.names[b]}. Both orders fit the clues, e.g. (${o.rel[2]}) ${show(pT!)} and ${show(pF!)}.`,
        ],
        check: () => {
          const t = perms.filter((p) => p.indexOf(a) < p.indexOf(b)).length;
          return perms.length > 0 && (t === perms.length ? 0 : t === 0 ? 1 : 2) === ans;
        },
      };
    },
  },
  {
    id: 'ct-order-must',
    topic: 'critical',
    name: 'Ordering: which must be true?',
    gen(r) {
      let o: Order, must: [number, number][] = [], notMust: [number, number][] = [];
      do {
        o = makeOrder(r, 4);
        const oo = o;
        const isClue = (a: number, b: number) => oo.clues.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
        must = [];
        notMust = [];
        for (let a = 0; a < 5; a++)
          for (let b = 0; b < 5; b++) {
            if (a === b || isClue(a, b)) continue;
            if (oo.reach[a][b]) must.push([a, b]);
            else notMust.push([a, b]);
          }
      } while (!must.length || notMust.length < 4);
      const [ca, cb] = r.pick(must);
      const st = ([a, b]: [number, number]) => T(`${o.names[a]} ${o.rel[0]} ${o.names[b]}.`);
      const ds = r.shuffle(notMust).slice(0, 4);
      return {
        prompt: `${o.clues.map((c) => clueText(o, c, r.bool(0.3))).join(' ')}\n\nWhich of the following must be true?`,
        correct: st([ca, cb]),
        distractors: ds.map(st),
        explanation: [`Chain: ${chain(o, ca, cb)}, so "${o.names[ca]} ${o.rel[0]} ${o.names[cb]}" is forced.`, `Each of the other statements is false in at least one ordering consistent with the clues.`],
        check: () => {
          const perms = consistentPerms(o);
          return perms.every((p) => p.indexOf(ca) < p.indexOf(cb)) && ds.every(([a, b]) => perms.some((p) => p.indexOf(a) > p.indexOf(b)));
        },
      };
    },
  },
  {
    id: 'ct-data',
    topic: 'critical',
    name: 'Data statements: true / false / cannot be determined',
    gen(r) {
      const F = ['Firm A', 'Firm B', 'Firm C', 'Firm D'];
      let r23: number[], r24: number[], emp: number[];
      do {
        r23 = F.map(() => r.int(10, 80) * 5);
        r24 = r23.map((v) => v + r.int(-12, 20) * 5);
        emp = F.map(() => r.int(4, 80) * 25);
      } while (r24.some((v) => v <= 0) || new Set(r24).size < 4);
      const target = r.int(0, 2);
      const growth = (i: number) => (r24[i] - r23[i]) / r23[i];
      type S = { text: string; ans: number; verify: () => boolean; why: string };
      const pairs = () => {
        const i = r.int(0, 3);
        let j;
        do j = r.int(0, 3);
        while (j === i);
        return [i, j];
      };
      const tf: (() => S | null)[] = [
        () => {
          const [i, j] = pairs();
          if (r24[i] === r24[j]) return null;
          const t = r24[i] > r24[j];
          return { text: `In 2024, ${F[i]} had higher revenue than ${F[j]}.`, ans: t ? 0 : 1, verify: () => (r24[i] - r24[j] > 0) === t, why: `${F[i]}: ${r24[i]}, ${F[j]}: ${r24[j]}.` };
        },
        () => {
          const s23 = r23.reduce((a, b) => a + b, 0), s24 = r24.reduce((a, b) => a + b, 0);
          if (s23 === s24) return null;
          return { text: `The combined revenue of the four firms was higher in 2024 than in 2023.`, ans: s24 > s23 ? 0 : 1, verify: () => (r24.reduce((a, b) => a + b) > r23.reduce((a, b) => a + b)) === s24 > s23, why: `Totals: 2023 = ${s23}, 2024 = ${s24}.` };
        },
        () => {
          const [i, j] = pairs();
          const a = r24[i] / emp[i], b = r24[j] / emp[j];
          if (Math.abs(a - b) / Math.max(a, b) < 0.03) return null;
          return { text: `In 2024, ${F[i]} had higher revenue per employee than ${F[j]}.`, ans: a > b ? 0 : 1, verify: () => (r24[i] * emp[j] > r24[j] * emp[i]) === a > b, why: `Revenue per employee (€ thousand): ${F[i]} ${(1000 * a).toFixed(1)}, ${F[j]} ${(1000 * b).toFixed(1)}.` };
        },
        () => {
          const [i, j] = pairs();
          const a = growth(i), b = growth(j);
          if (Math.abs(a - b) < 0.01) return null;
          return { text: `${F[i]}'s revenue grew by a larger percentage from 2023 to 2024 than ${F[j]}'s.`, ans: a > b ? 0 : 1, verify: () => ((r24[i] - r23[i]) * r23[j] > (r24[j] - r23[j]) * r23[i]) === a > b, why: `Growth: ${F[i]} ${(100 * a).toFixed(1)}%, ${F[j]} ${(100 * b).toFixed(1)}%.` };
        },
      ];
      const cbd: (() => S)[] = [
        () => { const [i, j] = pairs(); return { text: `In 2024, ${F[i]} made a larger profit than ${F[j]}.`, ans: 2, verify: () => true, why: 'The table shows revenue, not costs, so profit is unknown.' }; },
        () => { const [i, j] = pairs(); return { text: `In 2023, ${F[i]} had higher revenue per employee than ${F[j]}.`, ans: 2, verify: () => true, why: 'Employee numbers are only given for 2024.' }; },
        () => { const [i, j] = pairs(); return { text: `${F[i]}'s revenue will be higher than ${F[j]}'s in 2025.`, ans: 2, verify: () => true, why: 'The data say nothing about 2025.' }; },
        () => { const i = r.int(0, 3); return { text: `${F[i]}'s revenue changed because of a change in its number of employees.`, ans: 2, verify: () => true, why: 'The data show no causes, and employees are only given for one year.' }; },
      ];
      let s: S | null = null;
      for (let k = 0; k < 200 && !s; k++) {
        const cand = target === 2 ? r.pick(cbd)() : r.pick(tf)();
        if (cand && cand.ans === target) s = cand;
      }
      if (!s) s = r.pick(cbd)();
      const fin = s;
      return {
        prompt: `The table shows revenue (€ million) for four firms and their number of employees at the end of 2024.\n\nBased only on the data, is the following statement true, false, or cannot it be determined?\n\n**${fin.text}**`,
        table: { headers: ['', 'Revenue 2023', 'Revenue 2024', 'Employees 2024'], rows: F.map((f, i) => [f, r23[i], r24[i], emp[i]]) },
        fixed: tfc(fin.ans),
        explanation: [fin.why, fin.ans === 2 ? 'Do not use outside knowledge or assumptions: "cannot be determined" is correct when the data are not enough.' : `So the statement is ${TFC[fin.ans].toLowerCase()}.`],
        check: () => fin.verify(),
      };
    },
  },
  {
    id: 'ct-percent',
    topic: 'critical',
    name: 'Percentages vs absolute numbers',
    gen(r) {
      const target = r.int(0, 2);
      let text = '', ans = -1, why = '', sizes = false, nA = 0, nB = 0, pA = 0, pB = 0, kind = 0;
      for (let k = 0; k < 300 && ans !== target; k++) {
        sizes = r.bool();
        nA = r.int(2, 40) * 20;
        nB = r.int(2, 40) * 20;
        pA = r.int(2, 19) * 5;
        pB = r.int(2, 19) * 5;
        if (pA === pB || nA === nB) continue;
        kind = r.int(0, 2);
        const cA = (nA * pA) / 100, cB = (nB * pB) / 100;
        if (kind === 0) {
          text = `A larger proportion of Alfa's employees than of Beta's work remotely.`;
          ans = pA > pB ? 0 : 1;
          why = `Proportions are given directly: ${pA}% vs ${pB}%.`;
        } else if (kind === 1) {
          text = `More of Alfa's employees than of Beta's work remotely.`;
          if (!sizes) { ans = 2; why = 'A percentage says nothing about absolute numbers without knowing the size of each company.'; }
          else if (cA === cB) continue;
          else { ans = cA > cB ? 0 : 1; why = `Alfa: ${pA}% of ${nA} = ${cA}; Beta: ${pB}% of ${nB} = ${cB}.`; }
        } else {
          text = `Fewer than half of the two companies' employees combined work remotely.`;
          if (sizes) {
            const tot = cA + cB, half = (nA + nB) / 2;
            if (tot === half) continue;
            ans = tot < half ? 0 : 1;
            why = `${cA} + ${cB} = ${tot} remote out of ${nA + nB} employees.`;
          } else if (pA <= 50 && pB <= 50) { ans = 0; why = 'Neither rate is above 50% and at least one is below, so any weighted average of them is below 50%.'; }
          else if (pA >= 50 && pB >= 50) { ans = 1; why = 'Neither rate is below 50%, so the combined rate is at least 50%.'; }
          else { ans = 2; why = 'The combined rate is a weighted average that depends on the unknown company sizes.'; }
        }
      }
      const info = sizes ? `Alfa has ${nA} employees, of whom ${pA}% work remotely. Beta has ${nB} employees, of whom ${pB}% work remotely.` : `At Alfa, ${pA}% of employees work remotely. At Beta, ${pB}% of employees work remotely.`;
      const [fA, fB, fpA, fpB, fs, fk, fans] = [nA, nB, pA, pB, sizes, kind, ans];
      return {
        prompt: `${info}\n\nBased only on this information, is the following statement true, false, or cannot it be determined?\n\n**${text}**`,
        fixed: tfc(ans),
        explanation: [why],
        check: () => {
          // brute-force over possible company sizes when not given
          const sizesList: [number, number][] = fs ? [[fA, fB]] : [[100, 100], [100, 10000], [10000, 100], [40, 60], [500, 20]];
          const truth = sizesList.map(([a, b]) => {
            const cA = (a * fpA) / 100, cB = (b * fpB) / 100;
            return fk === 0 ? fpA > fpB : fk === 1 ? cA > cB : cA + cB < (a + b) / 2;
          });
          const res = truth.every((t) => t) ? 0 : truth.every((t) => !t) ? 1 : 2;
          return res === fans;
        },
      };
    },
  },
];
