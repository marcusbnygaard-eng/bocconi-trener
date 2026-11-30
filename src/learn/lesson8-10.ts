import { C, P } from '../engine/mathutil';
import type { Lesson } from './types';
import { close, forAll, rint, rnd } from './verify';

export const lesson8: Lesson = {
  id: 'l8',
  n: 8,
  title: 'Mengder',
  intro: 'En mengde er en **samling ting**: $A = \\{1, 2, 3\\}$. Oppgavene handler om å telle hva som er i begge, i minst én eller i ingen, og Venn-diagrammet er det viktigste verktøyet.',
  concepts: [
    {
      id: 'operasjoner',
      title: 'Union, snitt, differanse og komplement',
      gist: '$\\cup$ = «eller», $\\cap$ = «og», $\\setminus$ = «uten», $^c$ = «ikke».',
      body: [
        '$A \\cup B$: alt som er i $A$ eller $B$ (eller begge). $A \\cap B$: det som er i begge. $A \\setminus B$: det i $A$ som ikke er i $B$. $A^c$: alt i universet $U$ som ikke er i $A$.',
        'Regn ut parentesene først, og gå gjennom elementene ett for ett.',
      ],
      everyday: ['Klasse A spiller fotball, klasse B spiller sjakk. «Fotball eller sjakk» er unionen. «Fotball og sjakk» er snittet. «Fotball, men ikke sjakk» er differansen.'],
      tpls: ['set-operations'],
    },
    {
      id: 'telling',
      title: 'Inklusjon–eksklusjon',
      gist: '$|A \\cup B| = |A| + |B| - |A \\cap B|$.',
      body: [
        'Legger du sammen $|A|$ og $|B|$, er de som er i **begge**, talt to ganger. Derfor trekkes de fra én gang.',
        'Med tre mengder: legg sammen alle tre, trekk fra de tre parvise snittene, og legg til snittet av alle tre igjen. Eller fyll ut Venn-diagrammet fra midten og ut.',
        'Delelighet: tall delelige med både $p$ og $q$ er multipler av $\\text{lcm}(p, q)$.',
      ],
      everyday: ['Ved klassefesten liker 12 pizza og 9 taco. 4 liker begge. Hvor mange liker minst én? Hvis du teller 12 + 9 = 21, har du talt de 4 to ganger. Riktig: 21 − 4 = 17.'],
      tpls: ['set-inclusion-exclusion', 'set-three-venn', 'set-divisibility'],
    },
    {
      id: 'kartesisk',
      title: 'Kartesisk produkt',
      gist: '$A \\times B$ er alle **ordnede par** $(a, b)$. Antall: $|A|\\cdot|B|$.',
      body: ['Første element fra $A$ og andre fra $B$. Rekkefølgen betyr noe: $(1, 2) \\neq (2, 1)$. Hvert element i $A$ kan kombineres med hvert i $B$, og derfor ganges antallene.'],
      everyday: ['3 bukser og 4 gensere gir $3\\cdot 4 = 12$ antrekk. Hvert antrekk er et par (bukse, genser). Det er det kartesiske produktet.'],
      tpls: ['set-cartesian'],
    },
  ],
  formulas: [
    { c: 'telling', no: 'To mengder', en: 'inclusion–exclusion (2 sets)', tex: '|A\\cup B| = |A| + |B| - |A\\cap B|', vars: '$|A|$: antall elementer i $A$.', when: 'Når du skal telle «minst én av to».', verify: () => forAll(50, () => { const A = new Set(Array.from({ length: rint(0, 15) }, () => rint(1, 20))), B = new Set(Array.from({ length: rint(0, 15) }, () => rint(1, 20))); const u = new Set([...A, ...B]).size, i = [...A].filter((x) => B.has(x)).length; return u === A.size + B.size - i; }) },
    { c: 'telling', no: 'Tre mengder', en: 'inclusion–exclusion (3 sets)', tex: '|A\\cup B\\cup C| = |A|+|B|+|C| - |A\\cap B| - |A\\cap C| - |B\\cap C| + |A\\cap B\\cap C|', vars: 'Snitt av to og av tre mengder.', when: 'Når du skal telle «minst én av tre».', verify: () => forAll(30, () => { const mk = () => new Set(Array.from({ length: rint(0, 12) }, () => rint(1, 15))); const A = mk(), B = mk(), Cc = mk(); const i2 = (X: Set<number>, Y: Set<number>) => [...X].filter((x) => Y.has(x)).length; const i3 = [...A].filter((x) => B.has(x) && Cc.has(x)).length; return new Set([...A, ...B, ...Cc]).size === A.size + B.size + Cc.size - i2(A, B) - i2(A, Cc) - i2(B, Cc) + i3; }) },
    { c: 'telling', no: 'Komplement', en: 'complement', tex: '|A^c| = |U| - |A|', vars: '$U$: universet (alle).', when: '«Ingen av», «ikke»: tell det motsatte og trekk fra.', verify: () => forAll(30, () => { const n = rint(5, 20), k = rint(0, n); return n - k === Array.from({ length: n }, (_, i) => i).filter((i) => i >= k).length; }) },
    { c: 'telling', no: 'Antall multipler', en: 'counting multiples', tex: '\\#\\{k \\le N : p \\mid k\\} = \\left\\lfloor \\frac{N}{p} \\right\\rfloor', vars: '$\\lfloor\\cdot\\rfloor$: rund ned. $p \\mid k$: $p$ går opp i $k$.', when: 'Delelighetsoppgaver.', verify: () => forAll(30, () => { const N = rint(10, 300), p = rint(2, 12); return Array.from({ length: N }, (_, i) => i + 1).filter((k) => k % p === 0).length === Math.floor(N / p); }) },
    { c: 'kartesisk', no: 'Kartesisk produkt', en: 'Cartesian product', tex: 'A\\times B = \\{(a, b) : a\\in A,\\ b\\in B\\},\\quad |A\\times B| = |A|\\cdot|B|', vars: '$(a, b)$: ordnet par.', when: 'Når elementer fra to mengder kombineres i par.', verify: () => forAll(20, () => { const m = rint(1, 6), n = rint(1, 6); let c = 0; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) c++; return c === m * n; }) },
    { c: 'operasjoner', no: 'De Morgans lover', en: "De Morgan's laws", tex: '(A\\cup B)^c = A^c\\cap B^c,\\quad (A\\cap B)^c = A^c\\cup B^c', vars: '$^c$: komplement.', when: 'Når komplementet står utenfor en parentes.', verify: () => forAll(30, () => { const U = Array.from({ length: 12 }, (_, i) => i); const A = new Set(U.filter(() => Math.random() < 0.5)), B = new Set(U.filter(() => Math.random() < 0.5)); return U.every((x) => !(A.has(x) || B.has(x)) === (!A.has(x) && !B.has(x)) && !(A.has(x) && B.has(x)) === (!A.has(x) || !B.has(x))); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'set-inclusion-exclusion', lvl: 1, method: 'Legg sammen gruppene, og trekk fra de som er talt to ganger.' },
    { level: 'Middels', tpl: 'set-operations', lvl: 2, method: 'Oversett symbolene til ord, og sjekk elementene ett for ett.' },
    { level: 'Testnivå', tpl: 'set-three-venn', lvl: 3, method: 'Fyll ut Venn-diagrammet fra midten og ut.' },
  ],
  traps: [
    { c: 'telling', title: 'Dobbelttelling', text: 'De som er i begge gruppene, telles to ganger når gruppene legges sammen.' },
    { c: 'telling', title: '«Nøyaktig én» vs «minst én»', text: '«Minst én» tar med de som er i begge. «Nøyaktig én» gjør ikke det.' },
    { c: 'telling', title: 'lcm, ikke produkt', text: 'Delelig med 4 og 6 betyr delelig med $\\text{lcm} = 12$, ikke $24$.' },
    { c: 'kartesisk', title: 'Rekkefølge i par', text: '$(3, 1) \\in A\\times B$ krever $3 \\in A$ og $1 \\in B$, ikke omvendt.' },
  ],
  speed: [
    { title: 'Tegn Venn-diagram', text: 'Fyll ut midten først. Da gir resten seg selv.' },
    { title: 'Komplement', text: '«Ingen av» = totalt minus «minst én».' },
  ],
  check: ['set-inclusion-exclusion', 'set-operations', 'set-cartesian', 'set-divisibility', 'set-three-venn'],
};

export const lesson9: Lesson = {
  id: 'l9',
  n: 9,
  title: 'Kombinatorikk',
  intro: 'Kombinatorikk er **systematisk telling**. Nøkkelspørsmålene: betyr rekkefølgen noe? Kan samme ting velges flere ganger?',
  concepts: [
    {
      id: 'produkt',
      title: 'Produktregelen',
      gist: 'Valg som gjøres etter hverandre, ganges.',
      body: ['3 forretter og 4 hovedretter gir $3\\cdot 4 = 12$ middager. Koder: hver plass gir et nytt valg, og alle valgene ganges. Med gjentakelse er det $n^k$. Uten gjentakelse er det $n(n-1)(n-2)\\cdots$.'],
      everyday: ['Kodelåsen på sykkelen har 3 hjul med sifrene 0–9. For hvert valg på første hjul finnes 10 valg på andre, og så videre: $10\\cdot 10\\cdot 10 = 1000$ koder.'],
      tpls: ['comb-codes'],
    },
    {
      id: 'permutasjon',
      title: 'Permutasjoner (rekkefølgen teller)',
      gist: 'Alle $n$ i rekke: $n!$. Velg og ordne $k$ av $n$: $P(n, k) = n(n-1)\\cdots(n-k+1)$.',
      body: [
        '$5! = 5\\cdot4\\cdot3\\cdot2\\cdot1 = 120$. Ulike roller (president, sekretær) er permutasjoner.',
        '«Må sitte sammen»: lim dem til én blokk, ordne blokkene, og gang med ordningene inni blokka. Like bokstaver: del på $k!$ for hver gruppe like.',
      ],
      everyday: ['Fem venner i en rad på kino: den første kan velge mellom 5 seter, den neste mellom 4, og så videre. $5! = 120$ måter. (Bytter to venner plass, blir det en ny ordning.)'],
      tpls: ['comb-together', 'comb-anagram', 'comb-roles'],
    },
    {
      id: 'kombinasjon',
      title: 'Kombinasjoner (rekkefølgen teller ikke)',
      gist: '$\\binom{n}{k} = \\frac{n!}{k!(n-k)!}$: antall grupper på $k$ av $n$.',
      body: [
        'En komité av Anna, Ben og Carla er den samme uansett hvem som ble valgt først. Derfor deler vi permutasjonene på $k!$.',
        '«Minst én»: alle minus «ingen». Grupper med krav: velg fra hver gruppe for seg og gang.',
      ],
      everyday: ['Du velger 2 av 5 pålegg på pizzaen. Ost + skinke er den samme pizzaen som skinke + ost. $\\binom52 = 10$ pizzaer, ikke $5\\cdot 4 = 20$.'],
      tpls: ['comb-committee', 'comb-mixed-committee', 'comb-pairs'],
    },
  ],
  formulas: [
    { c: 'produkt', no: 'Produktregelen', en: 'multiplication principle', tex: 'n_1\\cdot n_2\\cdots n_k', vars: '$n_i$: antall valg i steg $i$.', when: 'Uavhengige valg etter hverandre (meny, kode, antrekk).', verify: () => forAll(20, () => { const a = rint(1, 6), b = rint(1, 6); let c = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) c++; return c === a * b; }) },
    { c: 'produkt', no: 'Med gjentakelse', en: 'with repetition', tex: 'n^k', vars: '$n$: antall symboler. $k$: antall plasser.', when: 'Rekkefølgen teller **og** samme symbol kan brukes igjen (PIN-kode).', verify: () => forAll(10, () => { const n = rint(2, 5), k = rint(1, 4); let c = 0; for (let x = 0; x < n ** k; x++) c++; return c === n ** k; }) },
    { c: 'permutasjon', no: 'Fakultet', en: 'factorial', tex: 'n! = n\\cdot(n-1)\\cdots 2\\cdot 1,\\quad 0! = 1', vars: '$n$: antall ting som ordnes.', when: 'Alle $n$ ting i en rekkefølge.', verify: () => [1, 1, 2, 6, 24, 120].every((v, i) => v === P(i, i)) },
    { c: 'permutasjon', no: 'Permutasjoner', en: 'permutations', tex: 'P(n, k) = \\frac{n!}{(n-k)!}', vars: '$n$: antall å velge fra. $k$: antall plasser.', when: 'Rekkefølgen teller og ingen gjentakelse (roller, plasseringer).', verify: () => forAll(20, () => { const n = rint(3, 9), k = rint(1, n); return P(n, k) === P(n, n) / P(n - k, n - k); }) },
    { c: 'permutasjon', no: 'Like elementer', en: 'permutations with repetition of items', tex: '\\frac{n!}{k_1!\\,k_2!\\cdots}', vars: '$k_i$: antall like av hver type.', when: 'Ordninger av bokstaver der noen er like (BANANA).', verify: () => P(6, 6) / (P(3, 3) * P(2, 2)) === 60 },
    { c: 'kombinasjon', no: 'Kombinasjoner', en: 'combinations', tex: '\\binom{n}{k} = \\frac{n!}{k!\\,(n-k)!}', vars: '$n$: antall å velge fra. $k$: antall som velges.', when: 'Rekkefølgen teller **ikke** (komité, lag, utvalg).', verify: () => forAll(20, () => { const n = rint(2, 12), k = rint(0, n); let c = 0; for (let m = 0; m < 1 << n; m++) { let b = 0, y = m; while (y) { b += y & 1; y >>= 1; } if (b === k) c++; } return c === C(n, k); }) },
    { c: 'kombinasjon', no: 'Symmetri', en: 'symmetry', tex: '\\binom{n}{k} = \\binom{n}{n-k}', vars: 'Å velge $k$ som skal være med, er det samme som å velge $n - k$ som ikke skal være med.', when: 'For å regne raskere, f.eks. $\\binom{10}{8} = \\binom{10}{2} = 45$.', verify: () => forAll(20, () => { const n = rint(2, 15), k = rint(0, n); return C(n, k) === C(n, n - k); }) },
    { c: 'kombinasjon', no: 'Par og diagonaler', en: 'pairs / diagonals', tex: '\\binom{n}{2} = \\frac{n(n-1)}{2},\\quad \\text{diagonaler} = \\frac{n(n-3)}{2}', vars: '$n$: antall personer eller hjørner.', when: 'Håndtrykk, kamper der alle møter alle, diagonaler i mangekanter.', verify: () => forAll(20, () => { const n = rint(4, 20); return C(n, 2) === (n * (n - 1)) / 2 && C(n, 2) - n === (n * (n - 3)) / 2; }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'comb-codes', lvl: 1, method: 'Gang antall valg i hvert steg.' },
    { level: 'Middels', tpl: 'comb-committee', lvl: 2, method: 'Rekkefølgen teller ikke, så bruk $\\binom nk$.' },
    { level: 'Testnivå', tpl: 'comb-mixed-committee', lvl: 2, method: '«Minst én»: alle minus de uten.' },
  ],
  traps: [
    { c: 'kombinasjon', title: 'Permutasjon i stedet for kombinasjon', text: 'Komité med like roller: bruk $\\binom nk$. Med ulike roller: bruk $P(n,k)$.' },
    { c: 'kombinasjon', title: 'Dobbelttelling ved «minst én»', text: '«Velg én kvinne, så hvem som helst» teller lag med flere kvinner flere ganger. Bruk komplementet.' },
    { c: 'permutasjon', title: 'Glemt ordning inni blokka', text: 'Når to sitter sammen, kan de også bytte plass: gang med $2$.' },
    { c: 'produkt', title: 'Første siffer', text: 'Et firesifret tall kan ikke starte med $0$, så det er bare 9 valg for første siffer.' },
  ],
  speed: [
    { title: 'Spør om rekkefølge', text: 'Betyr rekkefølgen noe? Ja: permutasjon eller produktregel. Nei: kombinasjon.' },
    { title: 'Komplementet', text: '«Minst én» eller «ikke sammen»: tell det motsatte og trekk fra totalen.' },
    { title: 'Kjenn de små verdiene', text: '$\\binom52 = 10$, $\\binom62 = 15$, $\\binom63 = 20$, $\\binom73 = 35$, $\\binom84 = 70$.' },
  ],
  check: ['comb-committee', 'comb-together', 'comb-anagram', 'comb-codes', 'comb-mixed-committee'],
};

export const lesson10: Lesson = {
  id: 'l10',
  n: 10,
  title: 'Sannsynlighet',
  intro: 'Sannsynlighet = **gunstige utfall delt på mulige utfall** (når alle er like sannsynlige). Et tall mellom $0$ (umulig) og $1$ (sikkert).',
  concepts: [
    {
      id: 'grunn',
      title: 'Grunnleggende sannsynlighet',
      gist: '$P = \\frac{\\text{gunstige}}{\\text{mulige}}$. To terninger gir $36$ like sannsynlige utfall.',
      body: ['List opp eller tell systematisk. Ved to terninger er $(1, 6)$ og $(6, 1)$ **forskjellige** utfall. Tenk på dem som en rød og en blå terning.'],
      everyday: ['Sjansen for å trekke en rød sokk fra en skuff med 3 røde og 7 blå er 3 av 10. Hver sokk har like stor sjanse, og 3 av dem er røde.'],
      tpls: ['prob-dice-sum', 'prob-urn'],
    },
    {
      id: 'regler',
      title: 'Og, eller, komplement',
      gist: 'Uavhengige: $P(A\\cap B) = P(A)P(B)$. Eller: $P(A) + P(B) - P(A\\cap B)$. Komplement: $1 - P$.',
      body: [
        '«Minst én» er nesten alltid enklest som $1 - P(\\text{ingen})$.',
        'Uten tilbakelegging endres sannsynligheten for neste trekning: det er én ball færre.',
      ],
      everyday: ['Sjansen for at det regner både i dag og i morgen (hvis det er uavhengig): 0,5 · 0,5 = 0,25. Sjansen for regn **minst én** av dagene er 1 − (sjansen for to tørre dager) = 1 − 0,25 = 0,75.'],
      tpls: ['prob-independent', 'prob-at-least-one'],
    },
    {
      id: 'betinget',
      title: 'Betinget sannsynlighet',
      gist: '$P(A\\mid B)$: blant de som er $B$, hvor stor andel er $A$?',
      body: ['$P(A\\mid B) = \\frac{P(A\\cap B)}{P(B)}$. I en tabell betyr betingelsen at du bare ser på én rad eller kolonne, og at den summen blir nevneren.'],
      everyday: ['«Av alle som bruker briller, hvor mange er lærere?» er noe helt annet enn «av alle lærere, hvor mange bruker briller?». Betingelsen bestemmer hvilken gruppe du ser på.'],
      tpls: ['prob-table-conditional'],
    },
    {
      id: 'total',
      title: 'Total sannsynlighet og Bayes',
      gist: 'Total: vektet snitt over gruppene. Bayes: snu betingelsen med naturlige frekvenser.',
      body: [
        'Total sannsynlighet: $P(D) = P(A)P(D\\mid A) + P(B)P(D\\mid B)$.',
        'Bayes: tenk på 10 000 personer, del dem i grupper, og tell. $P(\\text{syk}\\mid +) = \\frac{\\text{syke positive}}{\\text{alle positive}}$.',
      ],
      everyday: ['En test er 99 % sikker, men bare 1 av 1000 er syk. Av 1000 testede er 1 syk og testes positivt, mens rundt 10 friske testes falskt positivt. Av 11 positive er altså bare 1 syk. Positiv test betyr da bare rundt 9 % sjanse for sykdom.'],
      tpls: ['prob-total', 'prob-bayes'],
    },
  ],
  formulas: [
    { c: 'grunn', no: 'Uniform sannsynlighet', en: 'classical probability', tex: 'P(A) = \\frac{\\text{gunstige}}{\\text{mulige}}', vars: 'Alle utfall må være like sannsynlige.', when: 'Terninger, mynter, kort, trekning.', verify: () => close([1, 2, 3, 4, 5, 6].filter((x) => x % 2 === 0).length / 6, 0.5) },
    { c: 'regler', no: 'Komplement', en: 'complement', tex: 'P(\\text{ikke } A) = 1 - P(A)', vars: '$P(A)$: sannsynligheten for $A$.', when: '«Minst én», «ikke». Det motsatte er ofte lettere å regne ut.', verify: () => forAll(30, () => { const n = rint(1, 5), k = 6; let hit = 0; for (let x = 0; x < k ** n; x++) { let y = x, h = false; for (let i = 0; i < n; i++) { if (y % k === 0) h = true; y = Math.floor(y / k); } if (h) hit++; } return close(hit / k ** n, 1 - (5 / 6) ** n); }) },
    { c: 'regler', no: 'Uavhengige hendelser', en: 'independent events', tex: 'P(A\\cap B) = P(A)\\cdot P(B)', vars: 'Gjelder bare når $A$ ikke påvirker $B$.', when: '«Og» for uavhengige forsøk (flere kast, med tilbakelegging).', verify: () => { let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a === 6 && b % 2 === 0) c++; return close(c / 36, (1 / 6) * (1 / 2)); } },
    { c: 'regler', no: 'Union', en: 'addition rule', tex: 'P(A\\cup B) = P(A) + P(B) - P(A\\cap B)', vars: '$A\\cap B$: begge.', when: '«Eller» (minst én av to).', verify: () => forAll(50, () => { const a = rnd(0, 1), b = rnd(0, 1); const both = a * b; const cells = [both, a * (1 - b), (1 - a) * b]; return close(cells[0] + cells[1] + cells[2], a + b - both); }) },
    { c: 'betinget', no: 'Betinget sannsynlighet', en: 'conditional probability', tex: 'P(A\\mid B) = \\frac{P(A\\cap B)}{P(B)}', vars: '$B$: betingelsen (det vi vet har skjedd).', when: '«Gitt at», «blant de som», «hvis».', verify: () => forAll(30, () => { const n = [rint(1, 30), rint(1, 30), rint(1, 30), rint(1, 30)]; const T = n[0] + n[1] + n[2] + n[3]; return close(n[0] / (n[0] + n[1]), n[0] / T / ((n[0] + n[1]) / T)); }) },
    { c: 'total', no: 'Total sannsynlighet', en: 'law of total probability', tex: 'P(D) = P(A)P(D\\mid A) + P(B)P(D\\mid B)', vars: '$A, B$: gruppene som til sammen er alle.', when: 'Når sannsynligheten er ulik i ulike grupper.', verify: () => forAll(30, () => { const pa = rnd(0, 1), da = rnd(0, 1), db = rnd(0, 1); const N = 1e6; return close(((N * pa * da) + N * (1 - pa) * db) / N, pa * da + (1 - pa) * db, 1e-9); }) },
    { c: 'total', no: 'Bayes’ setning', en: "Bayes' theorem", tex: 'P(A\\mid D) = \\frac{P(A)P(D\\mid A)}{P(D)}', vars: '$P(D)$: fra total sannsynlighet.', when: 'Når betingelsen skal snus: fra $P(+\\mid\\text{syk})$ til $P(\\text{syk}\\mid +)$.', verify: () => forAll(30, () => { const pa = rnd(0.01, 0.99), da = rnd(0.01, 0.99), db = rnd(0.01, 0.99); const pd = pa * da + (1 - pa) * db; const N = 1e6, sickPos = N * pa * da, allPos = N * pd; return close(sickPos / allPos, (pa * da) / pd); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'prob-urn', lvl: 1, method: 'Gunstige delt på alle.' },
    { level: 'Middels', tpl: 'prob-table-conditional', lvl: 2, method: 'Betingelsen bestemmer raden eller kolonnen som blir nevneren.' },
    { level: 'Testnivå', tpl: 'prob-bayes', lvl: 2, method: 'Tenk på 10 000 personer og tell.' },
  ],
  traps: [
    { c: 'grunn', title: 'Summene er ikke like sannsynlige', text: 'Med to terninger er sum 7 seks ganger så sannsynlig som sum 2.' },
    { c: 'regler', title: 'Legge sammen ved «minst én»', text: '$P(\\text{minst én sekser på 3 kast}) \\neq \\frac36$. Bruk $1 - (\\frac56)^3$.' },
    { c: 'grunn', title: 'Med eller uten tilbakelegging', text: 'Uten tilbakelegging endres både teller og nevner i andre trekning.' },
    { c: 'betinget', title: 'Snudd betingelse', text: '$P(A\\mid B) \\neq P(B\\mid A)$. Sjekk hva som står etter «gitt at».' },
    { c: 'total', title: 'Basisrate', text: 'En sikker test på en sjelden sykdom gir likevel mange falske positive.' },
  ],
  speed: [
    { title: 'Naturlige frekvenser', text: 'Gjør prosenter om til antall personer av 1000 eller 10 000. Da blir Bayes og total sannsynlighet ren telling.' },
    { title: 'Sjekk mellom 0 og 1', text: 'Stryk alternativer som er over 1 eller negative.' },
    { title: 'Tre-diagram', text: 'Gang langs grenene og legg sammen grenene som passer.' },
  ],
  check: ['prob-dice-sum', 'prob-urn', 'prob-table-conditional', 'prob-at-least-one', 'prob-total'],
};
