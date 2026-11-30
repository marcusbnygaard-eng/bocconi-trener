import { lcm } from '../../lib/frac';
import { setTex } from '../../lib/fmt';
import type { Rng } from '../../lib/rng';
import { L, N, S, st, w } from '../opt';
import type { Template } from '../types';

const CONTEXTS = [
  ['students', 'study French', 'study Spanish', 'French', 'Spanish'],
  ['employees', 'speak German', 'speak Italian', 'German', 'Italian'],
  ['customers', 'bought coffee', 'bought tea', 'coffee', 'tea'],
  ['members', 'play tennis', 'play football', 'tennis', 'football'],
] as const;
const fmt = (s: Set<number> | number[]) => setTex([...s].sort((a, b) => a - b));
const so = (v: number[]) => S(setTex([...v].sort((a, b) => a - b)), v.length ? v : [-999]);
function sub(r: Rng, lo: number, hi: number, n: number) {
  const s = new Set<number>();
  while (s.size < n) s.add(r.int(lo, hi));
  return s;
}

export const sets: Template[] = [
  {
    id: 'set-inclusion-exclusion',
    topic: 'sets',
    name: 'Inklusjon–eksklusjon (to mengder)',
    levels: [1, 2, 3],
    gen(r, level) {
      const [who, A, B, a1, b1] = r.pick(CONTEXTS);
      const onlyA = r.int(5, 40), onlyB = r.int(5, 40), both = r.int(3, 20), neither = r.int(1, 25);
      const a = onlyA + both, b = onlyB + both, N0 = onlyA + onlyB + both + neither;
      const union = a + b - both;
      const steps = [st(`Union: $|A \\cup B| = |A| + |B| - |A \\cap B| = ${a} + ${b} - ${both} = ${union}$.`, `De ${both} som gjør begge, er talt **to** ganger når vi legger sammen $${a}$ og $${b}$. Derfor trekkes de fra én gang.`)];
      if (level === 1)
        return {
          prompt: `Among some ${who}, ${a} ${A}, ${b} ${B}, and ${both} do both. How many ${who} do at least one of the two?`,
          correct: N(union),
          distractors: [w(N(a + b), `De ${both} som gjør begge, er talt to ganger. Trekk dem fra én gang.`), w(N(a + b - 2 * both), `Dette er de som gjør **bare én** av delene. «Minst én» tar også med de som gjør begge.`), w(N(a + b + both), 'De som gjør begge, skal trekkes fra, ikke legges til.'), w(N(Math.max(a, b)), 'Den største gruppen alene er ikke unionen.')],
          explanation: steps,
          check: () => onlyA + onlyB + both === union,
        };
      if (level === 3) {
        return {
          prompt: `Of ${N0} ${who}, ${a} ${A} and ${b} ${B}. ${neither} do neither. How many do both?`,
          correct: N(both),
          distractors: [w(N(a + b - N0), `Du glemte de $${neither}$ som gjør ingen av delene. Unionen er $${N0} - ${neither} = ${N0 - neither}$, ikke $${N0}$.`), w(N(N0 - neither), 'Dette er antallet som gjør **minst én**, altså unionen.'), w(N(a + b - neither), 'Du trakk fra feil tall.'), w(N(Math.abs(a - b)), 'Differansen mellom gruppene har ingen mening her.')],
          fallback: (i) => w(N(both + i + 1), 'Bruk $|A\\cap B| = |A| + |B| - |A\\cup B|$.'),
          explanation: [st(`De som gjør minst én: $${N0} - ${neither} = ${N0 - neither}$.`, 'Alle unntatt de som gjør ingen av delene.'), st(`$|A \\cap B| = |A| + |B| - |A \\cup B| = ${a} + ${b} - ${N0 - neither} = ${both}$.`, 'Snu inklusjon–eksklusjon-formelen for å finne snittet.')],
          check: () => a + b - (N0 - neither) === both,
        };
      }
      const ask = r.int(0, 2);
      const ans = [neither, onlyA, union][ask];
      const pool: [number, string][][] = [
        [[N0 - a - b, 'Du trakk fra begge gruppene uten å legge tilbake de som gjør begge. De er trukket fra to ganger.'], [N0 - both, 'Du trakk bare fra snittet.'], [union, 'Dette er antallet som gjør **minst én**. Spørsmålet gjelder de som gjør ingen.'], [N0 - a - b + 2 * both, 'Du la tilbake snittet to ganger. Det skal bare legges tilbake én gang.']],
        [[a, `Dette er alle som ${A}, også de som gjør begge.`], [a + both, 'De som gjør begge, skal trekkes fra, ikke legges til.'], [a - b, 'Differansen mellom gruppene er ikke det samme.'], [N0 - b, `Dette tar også med de som gjør ingen av delene.`]],
        [[a + b, 'De som gjør begge, er talt to ganger.'], [N0 - both, 'Unionen er ikke total minus snitt.'], [a + b - 2 * both, 'Dette er de som gjør **nøyaktig én**.'], [N0, `Det finnes $${neither}$ som gjør ingen av delene.`]],
      ];
      return {
        prompt: `Of ${N0} ${who}, ${a} ${A}, ${b} ${B}, and ${both} do both. How many ${who} ${ask === 0 ? 'do neither' : ask === 1 ? `${A} but not ${b1}` : 'do at least one of the two'}?`,
        correct: N(ans),
        distractors: pool[ask].filter(([v]) => v >= 0).map(([v, wy]) => w(N(v), wy)),
        fallback: (i) => w(N(ans + i + 1), 'Tegn et Venn-diagram og fyll inn fra midten.'),
        explanation: [
          st(`Tegn et Venn-diagram: midten (begge) $= ${both}$, bare ${a1} $= ${a} - ${both} = ${onlyA}$, bare ${b1} $= ${b} - ${both} = ${onlyB}$.`, 'Start alltid med snittet. Ellers blir de som gjør begge, talt to ganger.'),
          ...steps,
          st(ask === 0 ? `Ingen av delene: $${N0} - ${union} = ${neither}$.` : ask === 1 ? `Bare ${a1}: $${onlyA}$.` : `Minst én $=$ unionen $= ${union}$.`, 'Les spørsmålet nøye og velg riktig område i diagrammet.'),
        ],
        check: () => {
          const ppl: [boolean, boolean][] = [];
          for (let i = 0; i < onlyA; i++) ppl.push([true, false]);
          for (let i = 0; i < onlyB; i++) ppl.push([false, true]);
          for (let i = 0; i < both; i++) ppl.push([true, true]);
          for (let i = 0; i < neither; i++) ppl.push([false, false]);
          const cnt = (f: (p: [boolean, boolean]) => boolean) => ppl.filter(f).length;
          return [cnt((p) => !p[0] && !p[1]), cnt((p) => p[0] && !p[1]), cnt((p) => p[0] || p[1])][ask] === ans;
        },
      };
    },
  },
  {
    id: 'set-operations',
    topic: 'sets',
    name: 'Mengdeoperasjoner',
    levels: [1, 2, 3],
    gen(r, level) {
      const A = sub(r, 1, 10, r.int(3, 6)), B = sub(r, 1, 10, r.int(3, 6)), Cs = sub(r, 1, 10, r.int(3, 6));
      const U = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      type Ex = { tex: string; pred: (a: boolean, b: boolean, c: boolean) => boolean; read: string };
      const ALL: Ex[][] = [
        [
          { tex: 'A \\cup B', pred: (a, b) => a || b, read: 'alt som er i $A$ **eller** $B$ (eller begge)' },
          { tex: 'A \\cap B', pred: (a, b) => a && b, read: 'det som er i **både** $A$ og $B$' },
          { tex: 'A \\setminus B', pred: (a, b) => a && !b, read: 'det som er i $A$, men **ikke** i $B$' },
          { tex: 'B \\setminus A', pred: (a, b) => b && !a, read: 'det som er i $B$, men ikke i $A$' },
        ],
        [
          { tex: '(A \\cup B) \\cap C', pred: (a, b, c) => (a || b) && c, read: 'først unionen, så det som også er i $C$' },
          { tex: 'A \\cap (B \\cup C)', pred: (a, b, c) => a && (b || c), read: 'det i $A$ som også er i $B$ eller $C$' },
          { tex: '(A \\setminus B) \\cup C', pred: (a, b, c) => (a && !b) || c, read: '$A$ uten $B$, og så alt i $C$ i tillegg' },
          { tex: 'A \\setminus (B \\cap C)', pred: (a, b, c) => a && !(b && c), read: '$A$ uten det som er i både $B$ og $C$' },
          { tex: '(A \\cup B) \\setminus C', pred: (a, b, c) => (a || b) && !c, read: 'unionen av $A$ og $B$ uten $C$' },
          { tex: '(A \\cap C) \\setminus B', pred: (a, b, c) => a && c && !b, read: 'det som er i både $A$ og $C$, men ikke i $B$' },
        ],
        [
          { tex: '(A \\cup B)^c', pred: (a, b) => !(a || b), read: 'alt i $U$ som **ikke** er i $A$ eller $B$' },
          { tex: 'A^c \\cap B', pred: (a, b) => !a && b, read: 'det i $B$ som ikke er i $A$' },
          { tex: '(A \\cap B)^c \\cap C', pred: (a, b, c) => !(a && b) && c, read: 'det i $C$ som ikke er i både $A$ og $B$' },
          { tex: 'A^c \\cap B^c', pred: (a, b) => !a && !b, read: 'det som verken er i $A$ eller i $B$' },
          { tex: '(A \\setminus B)^c \\cap C', pred: (a, b, c) => !(a && !b) && c, read: 'det i $C$ som ikke er i «$A$ uten $B$»' },
        ],
      ];
      const EX = ALL[level - 1];
      const evalEx = (e: Ex) => U.filter((x) => e.pred(A.has(x), B.has(x), Cs.has(x)));
      const target = r.pick(EX);
      const ans = evalEx(target);
      const others = [...ALL[level - 1], ...ALL[(level % 3)]].filter((e) => e !== target);
      return {
        prompt: `${level === 3 ? 'Let $U = \\{1, 2, \\ldots, 10\\}$ and ' : 'Let '}$A = ${fmt(A)}$, $B = ${fmt(B)}${level > 1 ? `$ and $C = ${fmt(Cs)}` : ''}$. What is $${target.tex}$?`,
        correct: so(ans),
        distractors: r.shuffle(others).map((e) => w(so(evalEx(e)), `Dette er $${e.tex}$, altså ${e.read}. Spørsmålet gjelder $${target.tex}$.`)),
        fallback: (i) => w(so([...ans, 11 + i]), 'Sjekk hvert element mot definisjonen.'),
        explanation: [
          st(`$${target.tex}$ betyr ${target.read}.`, 'Oversett symbolene til ord: $\\cup$ = «eller», $\\cap$ = «og», $\\setminus$ = «uten», $^c$ = «ikke».'),
          st('Gå gjennom tallene ett for ett og sjekk om de oppfyller betingelsen.', 'Det er tregt, men umulig å gjøre feil med. Regn ut parentesene først.'),
          st(`$${target.tex} = ${setTex(ans)}$.`, ans.length ? 'Ingen andre tall oppfyller betingelsen.' : 'Ingen tall oppfyller betingelsen, så svaret er den tomme mengden.'),
        ],
        check: () => {
          const s = U.filter((x) => target.pred(A.has(x), B.has(x), Cs.has(x)));
          return s.length === ans.length && s.every((x, i) => x === ans[i]);
        },
      };
    },
  },
  {
    id: 'set-cartesian',
    topic: 'sets',
    name: 'Kartesisk produkt',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const m = r.int(2, 6), n = r.int(2, 6);
        const A = [...sub(r, 1, 9, m)].sort((a, b) => a - b), B = [...sub(r, 1, 9, n)].sort((a, b) => a - b);
        return {
          prompt: `Let $A = ${setTex(A)}$ and $B = ${setTex(B)}$. How many elements does $A \\times B$ have?`,
          correct: N(m * n),
          distractors: [w(N(m + n), '$A\\times B$ er alle **par** $(a, b)$. Hver $a$ kan kombineres med hver $b$, så antallene ganges.'), w(N(m ** n), 'Antallet er $|A|\\cdot|B|$, ikke $|A|^{|B|}$.'), w(N(new Set([...A, ...B]).size), 'Dette er antall elementer i $A \\cup B$.'), w(N(2 * m * n), 'Paret $(a, b)$ telles bare én gang, med $a$ fra $A$ først.')],
          fallback: (i) => w(N(m * n + i + 1), 'Gang størrelsene.'),
          explanation: [st('$A \\times B = \\{(a, b) : a \\in A,\\ b \\in B\\}$.', 'Det kartesiske produktet består av alle ordnede par der første element er fra $A$ og andre fra $B$.'), st(`$|A \\times B| = ${m}\\cdot ${n} = ${m * n}$.`, `For hver av de $${m}$ verdiene av $a$ finnes $${n}$ valg av $b$ (produktregelen).`)],
          check: () => {
            let c = 0;
            for (const _a of A) for (const _b of B) c++;
            return c === m * n;
          },
        };
      }
      if (level === 2) {
        const A = [...sub(r, 1, 6, 3)].sort((a, b) => a - b), B = [...sub(r, 1, 9, 3)].sort((a, b) => a - b);
        const good = [r.pick(A), r.pick(B)] as [number, number];
        const notA = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => !A.includes(x)), notB = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => !B.includes(x));
        const cands: [[number, number], string][] = [
          [[good[1], good[0]], 'Rekkefølgen er snudd. I $A\\times B$ skal første koordinat være fra $A$.'],
          [[r.pick(notA), r.pick(B)], 'Første koordinat er ikke med i $A$.'],
          [[r.pick(A), r.pick(notB)], 'Andre koordinat er ikke med i $B$.'],
          [[r.pick(notA), r.pick(notB)], 'Ingen av koordinatene er med i riktig mengde.'],
          [[r.pick(B), r.pick(A)], 'Rekkefølgen ser ut til å være snudd: det er $B$ først.'],
        ];
        const inAB = ([x, y]: [number, number]) => A.includes(x) && B.includes(y);
        return {
          prompt: `Let $A = ${setTex(A)}$ and $B = ${setTex(B)}$. Which of the following is an element of $A \\times B$?`,
          correct: L(`(${good[0]},\\ ${good[1]})`),
          distractors: cands.filter(([p]) => !inAB(p)).map(([p, wy]) => w(L(`(${p[0]},\\ ${p[1]})`), wy)),
          fallback: (i) => w(L(`(${10 + i},\\ ${good[1]})`), 'Første koordinat er ikke med i $A$.'),
          explanation: [st('Et element i $A \\times B$ er et **ordnet par** $(a, b)$ med $a \\in A$ og $b \\in B$.', 'Rekkefølgen betyr noe: $(1, 2) \\neq (2, 1)$.'), st(`$(${good[0]}, ${good[1]})$: $${good[0]} \\in A$ og $${good[1]} \\in B$ ✓.`, 'Sjekk begge koordinatene, én om gangen.')],
          check: () => inAB(good),
        };
      }
      const A = [...sub(r, 1, 8, r.int(3, 5))], B = [...sub(r, 1, 8, r.int(3, 5))];
      const k = A.filter((x) => B.includes(x)).length;
      if (k === 0) return sets.find((t) => t.id === 'set-cartesian')!.gen(r, 2);
      return {
        prompt: `Let $A = ${fmt(A)}$ and $B = ${fmt(B)}$. How many elements does $(A \\times B) \\cap (B \\times A)$ have?`,
        correct: N(k * k),
        distractors: [w(N(k), `Et par $(x, y)$ er med i begge bare når **både** $x$ og $y$ ligger i $A\\cap B$. Da er det $${k}\\cdot ${k}$ par, ikke $${k}$.`), w(N(A.length * B.length), 'Dette er hele $A\\times B$. Snittet med $B\\times A$ er mindre.'), w(N(2 * k), 'Antall par er $|A\\cap B|^2$, ikke $2|A\\cap B|$.'), w(N(0), `$(x, x)$ med $x \\in A \\cap B$ er med i begge.`)],
        fallback: (i) => w(N(k * k + i + 1), 'Tell par der begge koordinatene ligger i $A \\cap B$.'),
        explanation: [st('$(x, y) \\in A\\times B$ krever $x \\in A$, $y \\in B$. $(x, y) \\in B\\times A$ krever $x \\in B$, $y \\in A$.', 'Skriv betingelsene for begge mengdene.'), st(`Begge samtidig: $x \\in A\\cap B$ og $y \\in A\\cap B$. $|A \\cap B| = ${k}$.`, 'Hver koordinat må ligge i snittet.'), st(`Antall par: $${k}^2 = ${k * k}$.`, 'Produktregelen.')],
        check: () => {
          let c = 0;
          for (const x of A) for (const y of B) if (B.includes(x) && A.includes(y)) c++;
          return c === k * k;
        },
      };
    },
  },
  {
    id: 'set-divisibility',
    topic: 'sets',
    name: 'Telling med delelighet',
    levels: [1, 2, 3],
    gen(r, level) {
      const Nn = r.pick([60, 100, 120, 150, 200, 250, 300]);
      const fl = (d: number) => Math.floor(Nn / d);
      if (level === 1) {
        const p = r.int(3, 9);
        return {
          prompt: `How many integers from 1 to ${Nn} are divisible by ${p}?`,
          correct: N(fl(p)),
          distractors: [w(N(fl(p) + 1), `Du har talt med $0$ eller rundet opp. Fra $1$ til $${Nn}$ er multiplene $${p}, ${2 * p}, \\ldots, ${p * fl(p)}$.`), w(N(Nn - fl(p)), `Dette er antallet som **ikke** er delelig med $${p}$.`), w(N(Math.round(Nn / p) === fl(p) ? fl(p) - 1 : Math.round(Nn / p)), 'Rund **ned**: det må være en hel multippel som er $\\le ' + Nn + '$.'), w(N(Nn * p), 'Du skal dele, ikke gange.')],
          fallback: (i) => w(N(fl(p) + i + 2), 'Del og rund ned.'),
          explanation: [st(`$\\lfloor ${Nn} / ${p} \\rfloor = ${fl(p)}$.`, `Hver ${p}. tall er delelig med $${p}$. Vi runder ned fordi den siste multippelen ikke kan være større enn $${Nn}$.`)],
          check: () => Array.from({ length: Nn }, (_, i) => i + 1).filter((i) => i % p === 0).length === fl(p),
        };
      }
      if (level === 3) {
        const [p, q, s] = r.pick([[2, 3, 5], [2, 3, 7], [3, 5, 7], [2, 5, 7]] as const);
        const N3 = r.pick([100, 210, 120, 300]);
        const f = (d: number) => Math.floor(N3 / d);
        const ans = f(p) + f(q) + f(s) - f(p * q) - f(p * s) - f(q * s) + f(p * q * s);
        return {
          prompt: `How many integers from 1 to ${N3} are divisible by at least one of ${p}, ${q} or ${s}?`,
          correct: N(ans),
          distractors: [w(N(f(p) + f(q) + f(s)), 'Tall som er delelige med flere av dem, er talt flere ganger.'), w(N(ans - f(p * q * s)), `Du glemte å legge tilbake tallene som er delelige med alle tre ($${p * q * s}$).`), w(N(N3 - ans), 'Dette er antallet som **ikke** er delelig med noen av dem.'), w(N(f(p) + f(q) + f(s) - f(p * q) - f(p * s) - f(q * s) - f(p * q * s)), 'Snittet av alle tre skal **legges til** igjen, ikke trekkes fra.')],
          fallback: (i) => w(N(ans + i + 1), 'Bruk inklusjon–eksklusjon for tre mengder.'),
          explanation: [st(`Enkeltvis: $${f(p)} + ${f(q)} + ${f(s)}$.`, 'Tell multiplene av hvert tall.'), st(`Trekk fra parvise: $${f(p * q)} + ${f(p * s)} + ${f(q * s)}$ (multipler av $${p * q}, ${p * s}, ${q * s}$).`, 'Tall delelige med to av dem er talt to ganger.'), st(`Legg til alle tre: $${f(p * q * s)}$. Svar: $${ans}$.`, 'Etter at parvise snitt er trukket fra, er tall delelige med alle tre fjernet helt. Vi må legge dem til én gang.')],
          check: () => Array.from({ length: N3 }, (_, i) => i + 1).filter((i) => i % p === 0 || i % q === 0 || i % s === 0).length === ans,
        };
      }
      let p, q;
      do [p, q] = [r.int(2, 8), r.int(2, 8)];
      while (p >= q || q % p === 0);
      const Lc = lcm(p, q);
      const ask = r.int(0, 2);
      const either = fl(p) + fl(q) - fl(Lc);
      const ans = [either, Nn - either, fl(p) - fl(Lc)][ask];
      const txt = [`divisible by ${p} or by ${q}`, `divisible by neither ${p} nor ${q}`, `divisible by ${p} but not by ${q}`][ask];
      const pool: [number, string][][] = [
        [[fl(p) + fl(q), `Tall delelige med begge (multipler av $${Lc}$) er talt to ganger.`], [fl(p) + fl(q) - fl(p * q), `Felles multipler er multipler av $\\text{lcm}(${p}, ${q}) = ${Lc}$, ikke av $${p * q}$.`], [Nn - either, 'Dette er de som ikke er delelige med noen av dem.']],
        [[Nn - fl(p) - fl(q), 'Du trakk fra de felles multiplene to ganger.'], [Nn - fl(p) - fl(q) + fl(p * q), `Felles multipler er multipler av $\\text{lcm} = ${Lc}$.`], [either, 'Dette er de som **er** delelige med minst ett av tallene.']],
        [[fl(p), `Dette tar også med tall som er delelige med $${q}$.`], [fl(p) - fl(q), `Du trakk fra alle multipler av $${q}$, men bare de som også er delelige med $${p}$, skal bort.`], [fl(p) - fl(p * q), `Felles multipler er multipler av $\\text{lcm} = ${Lc}$.`], [either, 'Dette er «delelig med minst ett av tallene».']],
      ];
      return {
        prompt: `How many integers from 1 to ${Nn} are ${txt}?`,
        correct: N(ans),
        distractors: pool[ask].filter(([v]) => v !== ans).map(([v, wy]) => w(N(v), wy)),
        fallback: (i) => w(N(ans + i + 1), 'Bruk inklusjon–eksklusjon med lcm.'),
        explanation: [
          st(`Multipler av $${p}$: $${fl(p)}$. Av $${q}$: $${fl(q)}$. Av begge ($\\text{lcm} = ${Lc}$): $${fl(Lc)}$.`, `Et tall er delelig med både $${p}$ og $${q}$ når det er delelig med minste felles multiplum $${Lc}$.`),
          st(`Minst ett: $${fl(p)} + ${fl(q)} - ${fl(Lc)} = ${either}$.`, 'Inklusjon–eksklusjon: trekk fra det som er talt to ganger.'),
          ...(ask === 1 ? [st(`Ingen: $${Nn} - ${either} = ${ans}$.`, 'Komplementet.')] : ask === 2 ? [st(`Bare $${p}$: $${fl(p)} - ${fl(Lc)} = ${ans}$.`, `Fjern multiplene av $${p}$ som også er delelige med $${q}$.`)] : []),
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
    name: 'Inklusjon–eksklusjon (tre mengder)',
    levels: [2, 3],
    gen(r, level) {
      const g = Array.from({ length: 7 }, () => r.int(1, 15));
      const [ao, bo, co, abo, aco, bco, abc] = g;
      const A = ao + abo + aco + abc, B = bo + abo + bco + abc, Cc = co + aco + bco + abc;
      const AB = abo + abc, AC = aco + abc, BC = bco + abc;
      const union = A + B + Cc - AB - AC - BC + abc;
      const exactlyOne = ao + bo + co;
      const exactlyTwo = abo + aco + bco;
      const askUnion = level === 2;
      const askTwo = level === 3 && r.bool();
      const [s1, s2, s3] = r.pick([['economics', 'law', 'history'], ['football', 'tennis', 'swimming'], ['newspaper A', 'newspaper B', 'newspaper C']]);
      const ans = askUnion ? union : askTwo ? exactlyTwo : exactlyOne;
      return {
        prompt: `In a survey, ${A} people like ${s1}, ${B} like ${s2}, ${Cc} like ${s3}; ${AB} like ${s1} and ${s2}, ${AC} like ${s1} and ${s3}, ${BC} like ${s2} and ${s3}, and ${abc} like all three. How many like ${askUnion ? 'at least one of the three' : askTwo ? 'exactly two of the three' : 'exactly one of the three'}?`,
        correct: N(ans),
        distractors: askUnion
          ? [w(N(union - abc), 'Du glemte å legge tilbake de som liker alle tre. De ble trukket fra tre ganger og må legges til én gang.'), w(N(A + B + Cc), 'Overlappene er talt flere ganger.'), w(N(A + B + Cc - AB - AC - BC - abc), 'De som liker alle tre, skal legges **til**, ikke trekkes fra.'), w(N(exactlyOne), 'Dette er de som liker **nøyaktig én**.')]
          : askTwo
            ? [w(N(AB + AC + BC), `Hvert par-tall inkluderer de $${abc}$ som liker alle tre. Trekk dem fra hvert par: $${AB + AC + BC} - 3\\cdot ${abc}$.`), w(N(AB + AC + BC - abc), 'De som liker alle tre, er med i alle **tre** par-tallene og må trekkes fra tre ganger.'), w(N(exactlyOne), 'Dette er nøyaktig én.'), w(N(union), 'Dette er minst én.')]
            : [w(N(union), 'Dette er **minst** én, ikke nøyaktig én.'), w(N(A + B + Cc - (AB + AC + BC)), 'Du må trekke fra overlappene flere ganger. Start i midten av Venn-diagrammet.'), w(N(A + B + Cc - 2 * (AB + AC + BC) + abc), 'Midtfeltet skal korrigeres med $3\\cdot' + abc + '$.'), w(N(exactlyTwo), 'Dette er **nøyaktig to**.')],
        fallback: (i) => w(N(ans + i + 1), 'Fyll ut Venn-diagrammet fra midten og ut.'),
        explanation: askUnion
          ? [st('$|A\\cup B\\cup C| = |A|+|B|+|C| - |A\\cap B| - |A\\cap C| - |B\\cap C| + |A\\cap B\\cap C|$.', 'Ved å legge sammen tre mengder telles overlappene for mye. Parvise snitt trekkes fra, men da forsvinner midten helt, så den må legges til igjen.'), st(`$= ${A + B + Cc} - ${AB + AC + BC} + ${abc} = ${union}$.`, 'Sett inn tallene.')]
          : [st(`Midten (alle tre): $${abc}$.`, 'Start innerst i Venn-diagrammet.'), st(`Nøyaktig to: $${AB} - ${abc} = ${abo}$, $${AC} - ${abc} = ${aco}$, $${BC} - ${abc} = ${bco}$.`, 'Trekk fra midten fra hvert parvise snitt.'), st(askTwo ? `Nøyaktig to: $${abo} + ${aco} + ${bco} = ${exactlyTwo}$.` : `Bare én: $${A} - ${abo} - ${aco} - ${abc} = ${ao}$, og tilsvarende $${bo}$ og $${co}$. Sum: $${exactlyOne}$.`, 'Les av de riktige feltene.')],
        check: () => (askUnion ? union === g.reduce((s, x) => s + x, 0) : askTwo ? exactlyTwo === abo + aco + bco : exactlyOne === A + B + Cc - 2 * (AB + AC + BC) + 3 * abc),
      };
    },
  },
];
