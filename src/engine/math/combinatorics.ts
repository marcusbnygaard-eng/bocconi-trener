import { num } from '../../lib/fmt';
import { N, st, w } from '../opt';
import { C, P, countSubsets, fact, permutations, popcount } from '../mathutil';
import type { Template } from '../types';

const nb = (v: number) => N(v, 0);

export const combinatorics: Template[] = [
  {
    id: 'comb-committee',
    topic: 'combinatorics',
    name: 'Kombinasjoner (utvalg uten rekkefølge)',
    levels: [1, 2, 3],
    gen(r, level) {
      const n = level === 1 ? r.int(4, 8) : r.int(6, 12), k = level === 1 ? 2 : r.int(2, 4);
      if (level === 3) {
        const ans = C(n, k) - C(n - 2, k - 2);
        return {
          prompt: `A committee of ${k} is chosen from ${n} people. Two of them, Anna and Ben, refuse to serve together. How many committees are possible?`,
          correct: nb(ans),
          distractors: [w(nb(C(n, k)), 'Dette tar med komiteene der begge er med. De må trekkes fra.'), w(nb(C(n - 2, k)), 'Dette utelater **både** Anna og Ben. Det er lov å ha én av dem med.'), w(nb(C(n, k) - C(n - 2, k)), 'Du trakk fra komiteene **uten** noen av dem. Det er komiteene med **begge** som skal bort.'), w(nb(C(n, k) - 2 * C(n - 1, k - 1)), 'Du trakk fra for mye. Bare komiteer der begge er med, er forbudt.')],
          fallback: (i) => w(nb(ans + i + 1), 'Alle minus de med begge.'),
          explanation: [st(`Alle komiteer: $\\binom{${n}}{${k}} = ${C(n, k)}$.`, 'Start med alle mulige og trekk fra de forbudte. Det er ofte lettere enn å telle de tillatte direkte.'), st(`Med både Anna og Ben: de to er med, så $${k - 2}$ til velges blant $${n - 2}$: $\\binom{${n - 2}}{${k - 2}} = ${C(n - 2, k - 2)}$.`, 'Når to plasser er låst, velger vi bare resten.'), st(`$${C(n, k)} - ${C(n - 2, k - 2)} = ${ans}$.`, 'Tillatte = alle minus forbudte.')],
          check: () => countSubsets(n, (m) => popcount(m) === k && (m & 3) !== 3) === ans,
        };
      }
      return {
        prompt: level === 1 ? `In how many ways can 2 students be chosen from a group of ${n} to represent the class? (Order does not matter.)` : `In how many ways can a committee of ${k} people be chosen from ${n} candidates? (All members have equal roles.)`,
        correct: nb(C(n, k)),
        distractors: [w(nb(P(n, k)), `Dette er antallet **ordnede** utvalg. Når rekkefølgen ikke betyr noe, er hver gruppe talt $${k}! = ${fact(k)}$ ganger, så du må dele på $${fact(k)}$.`), w(nb(C(n, k - 1)), `Du valgte $${k - 1}$ i stedet for $${k}$.`), w(nb(n * k), 'Å gange antall personer med antall plasser gir ikke antall grupper.'), w(nb(n ** k), 'Dette tillater at samme person velges flere ganger og at rekkefølgen teller.'), w(nb(C(n, k) * 2), 'Sjekk formelen for binomialkoeffisienten.')],
        fallback: (i) => w(nb(C(n, k) + i + 1), 'Bruk $\\binom nk$.'),
        explanation: [
          st(`Rekkefølgen betyr ikke noe, så vi bruker kombinasjoner: $\\binom{${n}}{${k}}$.`, `${k === 2 ? 'Paret (Anna, Ben) er det samme som (Ben, Anna).' : 'En komité med de samme personene er den samme uansett hvem som ble valgt først.'}`),
          st(`$\\binom{${n}}{${k}} = \\dfrac{${Array.from({ length: k }, (_, i) => n - i).join('\\cdot')}}{${k}!} = \\dfrac{${num(P(n, k))}}{${fact(k)}} = ${C(n, k)}$.`, `Tell først ordnede utvalg ($${num(P(n, k))}$), og del så på antall rekkefølger av de samme $${k}$ personene ($${k}!$).`),
        ],
        check: () => countSubsets(n, (m) => popcount(m) === k) === C(n, k),
      };
    },
  },
  {
    id: 'comb-together',
    topic: 'combinatorics',
    name: 'Ordninger med betingelser',
    levels: [1, 2, 3],
    gen(r, level) {
      const n = r.int(4, 6);
      if (level === 1) {
        return {
          prompt: `In how many different orders can ${n} people stand in a line?`,
          correct: nb(fact(n)),
          distractors: [w(nb(n * n), `Etter at den første er plassert, er det bare $${n - 1}$ igjen å velge blant, ikke $${n}$.`), w(nb(fact(n - 1)), 'Du har glemt én person.'), w(nb(n ** n), 'Samme person kan ikke stå flere steder.'), w(nb(2 * n), 'Hver plass multipliserer antall valg. Det er ikke addisjon.')],
          explanation: [st(`$${n}$ valg for første plass, $${n - 1}$ for andre, …, $1$ for siste.`, 'Produktregelen: uavhengige valg etter hverandre ganges.'), st(`$${n}! = ${Array.from({ length: n }, (_, i) => n - i).join('\\cdot')} = ${fact(n)}$.`, 'Det er definisjonen av fakultet.')],
          check: () => permutations([...Array(n).keys()]).length === fact(n),
        };
      }
      if (level === 3) {
        const ans = fact(3) * fact(n - 2);
        return {
          prompt: `${n} people, including Anna, Ben and Carla, sit in a row. In how many arrangements do Anna, Ben and Carla sit next to each other?`,
          correct: nb(ans),
          distractors: [w(nb(fact(n - 2)), 'Du glemte at de tre kan bytte plass **innad** i blokka ($3! = 6$ måter).'), w(nb(3 * fact(n - 2)), 'De tre kan ordnes på $3! = 6$ måter innad, ikke $3$.'), w(nb(fact(3) * fact(n - 3)), `Når de tre limes sammen til én blokk, er det $${n - 2}$ enheter, ikke $${n - 3}$.`), w(nb(fact(n) - ans), 'Dette er antallet der de **ikke** sitter samlet.')],
          fallback: (i) => w(nb(ans + i + 1), 'Lim sammen de tre til én blokk.'),
          explanation: [st(`Lim de tre sammen til én blokk. Da er det $${n - 2}$ enheter: $(${n - 2})! = ${fact(n - 2)}$ ordninger.`, 'Blokketrikset gjør en «må sitte sammen»-betingelse til en vanlig ordning.'), st(`Inni blokka: $3! = 6$ ordninger.`, 'Rekkefølgen inni blokka er også et valg.'), st(`Totalt: $${fact(n - 2)}\\cdot 6 = ${ans}$.`, 'Produktregelen.')],
          check: () => permutations([...Array(n).keys()]).filter((p) => { const ix = [0, 1, 2].map((v) => p.indexOf(v)); return Math.max(...ix) - Math.min(...ix) === 2; }).length === ans,
        };
      }
      const together = r.bool();
      const tog = 2 * fact(n - 1);
      const ans = together ? tog : fact(n) - tog;
      return {
        prompt: `${n} people, including Anna and Ben, sit in a row. In how many arrangements do Anna and Ben sit ${together ? 'next to each other' : 'NOT next to each other'}?`,
        correct: nb(ans),
        distractors: together
          ? [w(nb(fact(n - 1)), 'Du glemte at Anna og Ben kan bytte plass inni blokka (×2).'), w(nb(fact(n) - tog), 'Dette er antallet der de **ikke** sitter sammen.'), w(nb(2 * fact(n - 2)), `Blokka pluss de andre er $${n - 1}$ enheter, ikke $${n - 2}$.`), w(nb(fact(n)), 'Dette er alle ordninger uten betingelse.'), w(nb((n - 1) * fact(n - 2)), 'Du glemte faktoren 2 for rekkefølgen inni blokka.')]
          : [w(nb(tog), 'Dette er antallet der de sitter **sammen**.'), w(nb(fact(n) - fact(n - 1)), 'Du glemte at Anna og Ben kan bytte plass i blokka (×2) da du talte «sammen».'), w(nb(fact(n)), 'Dette er alle ordningene. Trekk fra de der de sitter sammen.'), w(nb(fact(n) - 2 * fact(n - 2)), `Blokka pluss de andre er $${n - 1}$ enheter.`)],
        explanation: [
          st(`Lim Anna og Ben sammen til én blokk: $${n - 1}$ enheter gir $(${n - 1})! = ${fact(n - 1)}$ ordninger.`, 'Blokken sikrer at de sitter ved siden av hverandre.'),
          st(`Ganger med $2$ (AB eller BA): $${tog}$.`, 'Rekkefølgen inni blokka teller også.'),
          ...(together ? [] : [st(`Ikke sammen $=$ alle $-$ sammen $= ${fact(n)} - ${tog} = ${ans}$.`, 'Komplementet er ofte lettere å telle.')]),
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
    name: 'Ordninger med like bokstaver',
    levels: [1, 2, 3],
    gen(r, level) {
      const words = level === 1 ? ['MATH', 'BRAIN', 'LOGIC', 'PRISM', 'GRAPH', 'TABLE', 'CHAIR', 'NORWAY'] : ['BANANA', 'LETTER', 'BOCCONI', 'COFFEE', 'PEPPER', 'SUCCESS', 'BALLOON', 'ADDRESS', 'MAMMAL', 'PARALLEL', 'ASSESS', 'COMMITTEE', 'TATTOO', 'ACCESS', 'GAGGLE'];
      const word = r.pick(words);
      const counts: Record<string, number> = {};
      for (const ch of word) counts[ch] = (counts[ch] || 0) + 1;
      const reps = Object.values(counts).filter((c) => c > 1);
      const den = reps.reduce((s, c) => s * fact(c), 1);
      const n = word.length;
      const total = fact(n) / den;
      const multi = (cs: number[]): number => {
        const memo = new Map<string, number>();
        const f = (c: number[]): number => {
          if (c.every((x) => x === 0)) return 1;
          const key = c.join(',');
          if (memo.has(key)) return memo.get(key)!;
          let s = 0;
          c.forEach((x, i) => { if (x > 0) { const nx = c.slice(); nx[i]--; s += f(nx); } });
          memo.set(key, s);
          return s;
        };
        return f(cs);
      };
      if (level === 3) {
        const first = r.pick(Object.keys(counts));
        const rest = { ...counts, [first]: counts[first] - 1 };
        const ans = multi(Object.values(rest));
        const restReps = Object.values(rest).filter((c) => c > 1);
        return {
          prompt: `How many distinct arrangements of the letters of ${word} begin with the letter ${first}?`,
          correct: nb(ans),
          distractors: [w(nb(total), 'Dette er alle ordningene, uten kravet om første bokstav.'), w(nb(fact(n - 1)), 'Du glemte å dele på de like bokstavene som er igjen.'), w(nb(Math.round(total / n)), `Ikke alle bokstavene er like vanlige, så du kan ikke bare dele på $${n}$.`), w(nb(ans * counts[first] === ans ? ans + 1 : ans * counts[first]), `Det spiller ingen rolle **hvilken** ${first} som står først, fordi de er like.`)],
          fallback: (i) => w(nb(ans + i + 1), 'Lås første bokstav og ordne resten.'),
          explanation: [st(`Lås ${first} først. Da skal $${n - 1}$ bokstaver ordnes: ${Object.entries(rest).filter(([, c]) => c > 0).map(([l, c]) => `${l}×${c}`).join(', ')}.`, 'Når en plass er låst, er oppgaven å ordne resten.'), st(`$\\dfrac{${n - 1}!}{${restReps.map((c) => c + '!').join('\\,') || '1'}} = ${num(ans)}$.`, 'Del på antall bytter mellom like bokstaver, fordi de ikke gir nye ord.')],
          check: () => ans === fact(n - 1) / Object.values(rest).reduce((s, c) => s * fact(c), 1),
        };
      }
      return {
        prompt: `How many distinct arrangements of the letters of the word ${word} are there?`,
        correct: nb(total),
        distractors: level === 1
          ? [w(nb(n * n), `Etter hver bokstav er det én færre igjen: $${n}\\cdot${n - 1}\\cdots$, ikke $${n}\\cdot ${n}$.`), w(nb(fact(n - 1)), 'Du har glemt én bokstav.'), w(nb(n ** n), 'Hver bokstav kan bare brukes én gang.'), w(nb(n), 'Det er antall bokstaver, ikke antall ordninger.')]
          : [w(nb(fact(n)), `Like bokstaver gir like ord når de bytter plass. Del på $${reps.map((c) => c + '!').join('\\cdot ')}$.`), w(nb(fact(n) / reps.reduce((s, c) => s * c, 1)), 'Del på **fakultetet** av antallet like bokstaver, ikke på antallet.'), w(nb(fact(n) / fact(reps.reduce((s, c) => s + c, 0))), 'Hver gruppe av like bokstaver skal ha sitt eget fakultet.'), w(nb(fact(n) / fact(reps[0])), 'Du tok bare hensyn til én av gruppene med like bokstaver.'), w(nb(total * 2), 'Sjekk divisjonen.')],
        fallback: (i) => w(nb(total + i + 1), 'Bruk formelen for permutasjoner med like elementer.'),
        explanation: level === 1
          ? [st(`Alle $${n}$ bokstavene er forskjellige: $${n}! = ${fact(n)}$.`, 'Første plass har $' + n + '$ valg, neste $' + (n - 1) + '$, og så videre.')]
          : [st(`$${n}$ bokstaver. Like bokstaver: ${Object.entries(counts).filter(([, c]) => c > 1).map(([l, c]) => `${l}×${c}`).join(', ')}.`, 'Like bokstaver kan bytte plass uten at ordet endres.'), st(`$\\dfrac{${n}!}{${reps.map((c) => c + '!').join('\\,')}} = \\dfrac{${num(fact(n))}}{${den}} = ${num(total)}$.`, `Hvis bokstavene var ulike, ville det vært $${n}!$ ord. Hvert ord er da talt $${den}$ ganger, én for hver måte å bytte de like bokstavene på.`)],
        check: () => multi(Object.values(counts)) === total,
      };
    },
  },
  {
    id: 'comb-codes',
    topic: 'combinatorics',
    name: 'Produktregelen (koder, menyer)',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const a = r.int(2, 6), b = r.int(2, 7), c = r.int(2, 5);
        return {
          prompt: `A menu has ${a} starters, ${b} main courses and ${c} desserts. How many different three-course meals (one of each) are possible?`,
          correct: nb(a * b * c),
          distractors: [w(nb(a + b + c), 'Du la sammen. Hvert valg kombineres med **alle** de andre, så du skal gange.'), w(nb(a * b + c), 'Alle tre valgene skal ganges.'), w(nb((a + b + c) ** 3), 'Du kan ikke velge tre retter fra samme kategori.'), w(nb(a * b), 'Du glemte dessertene.')],
          fallback: (i) => w(nb(a * b * c + i + 1), 'Produktregelen.'),
          explanation: [st(`$${a}\\cdot ${b}\\cdot ${c} = ${a * b * c}$.`, `Produktregelen: for hver forrett er det $${b}$ hovedretter, og for hver slik kombinasjon $${c}$ desserter.`)],
          check: () => {
            let cnt = 0;
            for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) cnt++;
            return cnt === a * b * c;
          },
        };
      }
      if (level === 3) {
        const len = r.int(3, 4), distinct = r.bool();
        const ans = distinct ? 9 * P(9, len - 1) : 9 * 10 ** (len - 1);
        return {
          prompt: `How many ${len}-digit numbers (the first digit cannot be 0)${distinct ? ' have all digits different' : ' are there in total'}?`,
          correct: nb(ans),
          distractors: distinct
            ? [w(nb(P(10, len)), 'Dette tar med tall som begynner med $0$, og de er ikke ekte ' + len + '-sifrede tall.'), w(nb(9 * P(8, len - 1)), 'Etter første siffer kan $0$ brukes igjen. Det er fortsatt $9$ valg for andre siffer.'), w(nb(P(9, len)), '$0$ er lov på alle plasser unntatt den første.'), w(nb(9 * 10 ** (len - 1)), 'Dette tillater gjentatte sifre.')]
            : [w(nb(10 ** len), 'Første siffer kan ikke være $0$, så det er bare $9$ valg der.'), w(nb(9 ** len), 'Bare første siffer er begrenset. De andre kan være $0$–$9$.'), w(nb(9 * P(9, len - 1)), 'Sifrene kan gjentas.'), w(nb(10 ** len - 1), 'Fjern alle tall som begynner med $0$, ikke bare ett.')],
          fallback: (i) => w(nb(ans + i + 1), 'Tell plass for plass.'),
          explanation: [st(`Første siffer: $9$ valg (1–9).`, 'Et tall som begynner med $0$, er egentlig et kortere tall.'), st(distinct ? `Neste sifre: $9, 8, \\ldots$ valg (0 er lov igjen, men brukte sifre er ikke): $9\\cdot ${Array.from({ length: len - 1 }, (_, i) => 9 - i).join('\\cdot')} = ${num(ans)}$.` : `Resten: $10$ valg hver: $9\\cdot 10^{${len - 1}} = ${num(ans)}$.`, 'Produktregelen, plass for plass.')],
          check: () => {
            let cnt = 0;
            for (let x = 10 ** (len - 1); x < 10 ** len; x++) if (!distinct || new Set(String(x)).size === len) cnt++;
            return cnt === ans;
          },
        };
      }
      const n = r.int(4, 8), k = r.int(3, 4), rep = r.bool();
      const ans = rep ? n ** k : P(n, k);
      return {
        prompt: `A code consists of ${k} symbols chosen from ${n} different symbols${rep ? ', and symbols may be repeated' : ', and all symbols in the code must be different'}. Order matters. How many codes are possible?`,
        correct: nb(ans),
        distractors: [w(nb(rep ? P(n, k) : n ** k), rep ? 'Dette forbyr gjentakelse, men gjentakelse er tillatt.' : 'Dette tillater gjentakelse, men symbolene må være ulike.'), w(nb(C(n, k)), 'Rekkefølgen betyr noe i en kode. Kombinasjoner ignorerer rekkefølge.'), w(nb(k ** n), `Grunntall og eksponent er byttet om. Det er $${n}$ valg på hver av $${k}$ plasser: $${n}^{${k}}$.`), w(nb(n * k), 'Valgene skal ganges plass for plass, ikke antall ganger lengde.'), w(nb(rep ? n ** (k - 1) : P(n, k - 1)), `Koden har $${k}$ plasser, ikke $${k - 1}$.`)],
        explanation: rep
          ? [st(`Hver av de $${k}$ plassene har $${n}$ valg: $${n}^{${k}} = ${num(ans)}$.`, 'Produktregelen. Gjentakelse betyr at antall valg ikke synker.')]
          : [st(`$${n}$ valg for første, $${n - 1}$ for andre, …: $${Array.from({ length: k }, (_, i) => n - i).join('\\cdot')} = ${num(ans)}$.`, 'Hvert brukte symbol kan ikke brukes igjen, så valgene synker med én for hver plass.')],
        check: () => {
          let c = 0;
          for (let x = 0; x < n ** k; x++) {
            const d: number[] = [];
            let y = x;
            for (let i = 0; i < k; i++) { d.push(y % n); y = Math.floor(y / n); }
            if (rep || new Set(d).size === k) c++;
          }
          return c === ans;
        },
      };
    },
  },
  {
    id: 'comb-mixed-committee',
    topic: 'combinatorics',
    name: 'Komiteer med betingelser',
    levels: [1, 2, 3],
    gen(r, level) {
      const men = r.int(4, 7), women = r.int(3, 6);
      if (level === 2) {
        const k = r.int(3, 4);
        const ans = C(men + women, k) - C(men, k);
        return {
          prompt: `A team of ${k} is chosen from ${men} men and ${women} women. How many teams contain at least one woman?`,
          correct: nb(ans),
          distractors: [w(nb(women * C(men + women - 1, k - 1)), '«Velg én kvinne, så hvem som helst til resten» teller lag med flere kvinner **flere ganger**. Bruk komplementet.'), w(nb(C(men + women, k)), 'Dette er alle lag, også de uten kvinner.'), w(nb(women * C(men, k - 1)), 'Dette er lag med **nøyaktig** én kvinne.'), w(nb(C(men + women, k) - C(women, k)), 'Du trakk fra lagene uten **menn**. «Minst én kvinne» betyr at vi fjerner lagene uten kvinner.')],
          fallback: (i) => w(nb(ans + i + 1), 'Bruk komplementet.'),
          explanation: [st(`Alle lag: $\\binom{${men + women}}{${k}} = ${C(men + women, k)}$.`, '«Minst én» telles lettest med komplementet.'), st(`Lag uten kvinner (bare menn): $\\binom{${men}}{${k}} = ${C(men, k)}$.`, 'Det motsatte av «minst én kvinne» er «ingen kvinner».'), st(`$${C(men + women, k)} - ${C(men, k)} = ${ans}$.`, 'Alle minus de uønskede.')],
          check: () => countSubsets(men + women, (m) => popcount(m) === k && m >> men !== 0) === ans,
        };
      }
      if (level === 3) {
        const k = r.int(4, 5), wq = 2;
        const ans = C(women, wq) * C(men, k - wq);
        return {
          prompt: `A team of ${k} is chosen from ${men} men and ${women} women. How many teams contain exactly ${wq} women?`,
          correct: nb(ans),
          distractors: [w(nb(C(women, wq) + C(men, k - wq)), 'Valgene av kvinner og menn skjer **samtidig**, så de skal ganges.'), w(nb(C(men + women, k)), 'Dette er alle lag, uansett antall kvinner.'), w(nb(C(women, wq) * C(men + women - wq, k - wq)), `Resten må være **menn** (ellers blir det mer enn ${wq} kvinner).`), w(nb(P(women, wq) * C(men, k - wq)), 'Rekkefølgen på kvinnene betyr ikke noe.')],
          fallback: (i) => w(nb(ans + i + 1), 'Velg kvinner og menn hver for seg og gang.'),
          explanation: [st(`Velg $${wq}$ av $${women}$ kvinner: $\\binom{${women}}{${wq}} = ${C(women, wq)}$.`, 'Uten rekkefølge, så kombinasjoner.'), st(`Velg $${k - wq}$ av $${men}$ menn: $\\binom{${men}}{${k - wq}} = ${C(men, k - wq)}$.`, '«Nøyaktig» betyr at resten må være menn.'), st(`$${C(women, wq)}\\cdot ${C(men, k - wq)} = ${ans}$.`, 'Produktregelen: hvert kvinnevalg kan kombineres med hvert mannsvalg.')],
          check: () => countSubsets(men + women, (m) => popcount(m) === k && popcount(m >> men) === wq) === ans,
        };
      }
      const a = r.int(2, 3), b = r.int(1, 2);
      const ans = C(men, a) * C(women, b);
      return {
        prompt: `A committee of ${a} men and ${b} women is chosen from ${men} men and ${women} women. How many committees are possible?`,
        correct: nb(ans),
        distractors: [w(nb(C(men, a) + C(women, b)), 'Du la sammen. Hvert utvalg av menn kombineres med **hvert** utvalg av kvinner, så du skal gange.'), w(nb(C(men + women, a + b)), 'Dette ignorerer kravet om antall menn og kvinner.'), w(nb(P(men, a) * P(women, b)), 'Rekkefølgen betyr ikke noe i en komité.'), w(nb(C(men, b) * C(women, a)), 'Du byttet om antall menn og antall kvinner.')],
        explanation: [st(`Menn: $\\binom{${men}}{${a}} = ${C(men, a)}$. Kvinner: $\\binom{${women}}{${b}} = ${C(women, b)}$.`, 'De to valgene gjøres hver for seg.'), st(`$${C(men, a)}\\cdot ${C(women, b)} = ${ans}$.`, 'Produktregelen.')],
        check: () => countSubsets(men + women, (m) => popcount(m & ((1 << men) - 1)) === a && popcount(m >> men) === b) === ans,
      };
    },
  },
  {
    id: 'comb-roles',
    topic: 'combinatorics',
    name: 'Permutasjoner (ulike roller)',
    levels: [1, 2, 3],
    gen(r, level) {
      const n = r.int(5, 12);
      const ans = level === 1 ? P(n, 2) : level === 2 ? P(n, 3) : n * C(n - 1, 2);
      return {
        prompt:
          level === 1
            ? `A club with ${n} members elects a president and a secretary (two different people). In how many ways can this be done?`
            : level === 2
              ? `A club with ${n} members elects a president, a vice-president and a treasurer (three different people). In how many ways can this be done?`
              : `A club with ${n} members chooses a president and, among the remaining members, a committee of 2 (equal roles). In how many ways?`,
        correct: nb(ans),
        distractors:
          level === 1
            ? [w(nb(C(n, 2)), 'Rollene er forskjellige, så (Anna president, Ben sekretær) er ikke det samme som omvendt. Ikke del på $2$.'), w(nb(n * n), 'Samme person kan ikke ha begge rollene.'), w(nb(2 * n), 'Valgene skal ganges, ikke legges sammen.'), w(nb(n - 1), 'Du glemte valget av president.')]
            : level === 2
              ? [w(nb(C(n, 3)), `Rollene er forskjellige, så rekkefølgen teller. Ikke del på $3! = 6$.`), w(nb(n ** 3), 'Samme person kan ikke ha to roller.'), w(nb(3 * n), 'Valgene skal ganges.'), w(nb(P(n, 2)), 'Du glemte den tredje rollen.')]
              : [w(nb(P(n, 3)), 'De to i komiteen har **like** roller, så rekkefølgen mellom dem teller ikke. Del på $2$.'), w(nb(C(n, 3)), 'Presidenten har en egen rolle, så det er ikke bare et utvalg av $3$.'), w(nb(n * C(n, 2)), 'Komiteen velges blant de **andre**, altså $' + (n - 1) + '$ personer.'), w(nb(n * P(n - 1, 2)), 'Komiteen har like roller. Bruk kombinasjoner.')],
        fallback: (i) => w(nb(ans + i + 1), 'Tell rolle for rolle.'),
        explanation:
          level === 3
            ? [st(`President: $${n}$ valg.`, 'Presidenten er en unik rolle.'), st(`Komité av 2 blant de $${n - 1}$ andre: $\\binom{${n - 1}}{2} = ${C(n - 1, 2)}$.`, 'Like roller i komiteen gir kombinasjon.'), st(`$${n}\\cdot ${C(n - 1, 2)} = ${ans}$.`, 'Produktregelen.')]
            : [st(`$${Array.from({ length: level === 1 ? 2 : 3 }, (_, i) => n - i).join('\\cdot')} = ${ans}$.`, 'Ulike roller betyr at rekkefølgen teller: hver rolle fylles med en ny person, så valgene synker med én.')],
        check: () => {
          let c = 0;
          for (let a = 0; a < n; a++)
            for (let b = 0; b < n; b++) {
              if (a === b) continue;
              if (level === 1) { c++; continue; }
              for (let d = 0; d < n; d++) {
                if (a === d || b === d) continue;
                if (level === 2 || b < d) c++;
              }
            }
          return c === ans;
        },
      };
    },
  },
  {
    id: 'comb-pairs',
    topic: 'combinatorics',
    name: 'Håndtrykk, diagonaler og trekanter',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const m = r.int(3, 6), n = r.int(3, 6);
        const ans = C(m, 2) * n + C(n, 2) * m;
        return {
          prompt: `${m} points are marked on one line and ${n} points on a parallel line. How many triangles have all three vertices among these ${m + n} points?`,
          correct: nb(ans),
          distractors: [w(nb(C(m + n, 3)), 'Dette tar med «trekanter» med tre punkter på samme linje. De er ikke trekanter.'), w(nb(C(m, 2) * n), `Du glemte trekantene med to punkter på linja med ${n} punkter.`), w(nb(m * n * (m + n - 2)), 'Hver trekant er talt to ganger.'), w(nb(C(m + n, 3) - C(m, 3)), `Du trakk bare fra punktene på én av linjene.`)],
          fallback: (i) => w(nb(ans + i + 1), 'Del opp etter hvor de tre punktene ligger.'),
          explanation: [st('En trekant trenger to punkter på én linje og ett på den andre.', 'Tre punkter på samme linje gir ingen trekant.'), st(`$\\binom{${m}}{2}\\cdot ${n} + \\binom{${n}}{2}\\cdot ${m} = ${C(m, 2) * n} + ${C(n, 2) * m} = ${ans}$.`, 'Summen av de to tilfellene, fordi de utelukker hverandre (sumregelen).')],
          check: () => C(m + n, 3) - C(m, 3) - C(n, 3) === ans,
        };
      }
      const n = r.int(5, 20);
      const diag = level === 2;
      const ans = diag ? (n * (n - 3)) / 2 : C(n, 2);
      return {
        prompt: diag ? `How many diagonals does a convex polygon with ${n} sides have?` : `At a meeting, each of ${n} people shakes hands once with every other person. How many handshakes take place?`,
        correct: nb(ans),
        distractors: diag
          ? [w(nb(n * (n - 3)), 'Hver diagonal er talt fra begge endene. Del på $2$.'), w(nb(C(n, 2)), 'Dette tar med sidene i polygonet. Trekk fra $' + n + '$ sider.'), w(nb(n * (n - 1)), 'Dette teller både sider og diagonaler, og to ganger.'), w(nb(C(n, 2) + n), 'Sidene skal trekkes fra, ikke legges til.')]
          : [w(nb(n * (n - 1)), 'Hvert håndtrykk er talt to ganger (A–B og B–A). Del på $2$.'), w(nb(n * n), 'Ingen håndhilser på seg selv, og hvert par telles én gang.'), w(nb(C(n, 2) - n), 'Ingen skal trekkes fra her.'), w(nb((n * (n + 1)) / 2), `Det er $${n}\\cdot ${n - 1}/2$, ikke $${n}\\cdot ${n + 1}/2$.`)],
        fallback: (i) => w(nb(ans + i + 1), 'Tell par.'),
        explanation: diag
          ? [st(`Fra hvert hjørne: $${n} - 3 = ${n - 3}$ diagonaler (ikke til seg selv eller de to naboene).`, 'Til naboene går det sider, ikke diagonaler.'), st(`$\\dfrac{${n}\\cdot ${n - 3}}{2} = ${ans}$.`, 'Hver diagonal har to endepunkter og telles derfor to ganger.')]
          : [st(`Et håndtrykk er et uordnet par: $\\binom{${n}}{2} = \\dfrac{${n}\\cdot ${n - 1}}{2} = ${ans}$.`, `Hver av de $${n}$ hilser på $${n - 1}$, men da er hvert håndtrykk talt to ganger.`)],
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
