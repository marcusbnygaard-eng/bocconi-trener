import { Frac } from '../../lib/frac';
import { num } from '../../lib/fmt';
import { F, N, P as Pct, st, w } from '../opt';
import { C, approx } from '../mathutil';
import type { Template } from '../types';

export const probability: Template[] = [
  {
    id: 'prob-dice-sum',
    topic: 'probability',
    name: 'Terninger',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const v = r.int(0, 2);
        const [txt, cnt] = [['an even number', 3], ['a number greater than 4', 2], ['a prime number', 3]][v] as [string, number];
        const p = new Frac(cnt, 6);
        return {
          prompt: `A fair die is rolled once. What is the probability of getting ${txt}?`,
          correct: F(p),
          distractors: [w(F(new Frac(1, 6)), `Det er ${cnt} gunstige utfall, ikke ett.`), w(F(new Frac(6 - cnt, 6)), 'Dette er sannsynligheten for det **motsatte**.'), w(F(new Frac(cnt, 5)), 'Det er 6 mulige utfall, ikke 5.'), w(N(cnt), 'Sannsynlighet er gunstige delt på mulige, et tall mellom 0 og 1.')],
          fallback: (i) => w(F(new Frac(cnt + i + 1 <= 6 ? cnt + i + 1 : 1, 7)), 'Tell gunstige og mulige utfall.'),
          explanation: [st(`Gunstige utfall: ${[['2, 4, 6'], ['5, 6'], ['2, 3, 5']][v][0]} (${cnt} stk.).`, 'List opp utfallene. Med bare seks er det raskt og sikkert.'), st(`$P = \\dfrac{\\text{gunstige}}{\\text{mulige}} = \\dfrac{${cnt}}{6} = ${p.tex()}$.`, 'Alle utfallene er like sannsynlige, så vi kan telle.')],
          check: () => [1, 2, 3, 4, 5, 6].filter((x) => [x % 2 === 0, x > 4, [2, 3, 5].includes(x)][v]).length === cnt,
        };
      }
      if (level === 3) {
        const odd = r.bool();
        const p = odd ? new Frac(9, 36) : new Frac(27, 36);
        return {
          prompt: `Two fair dice are rolled. What is the probability that the product of the two numbers is ${odd ? 'odd' : 'even'}?`,
          correct: F(p),
          distractors: odd
            ? [w(F(new Frac(1, 2)), 'Produktet er bare oddetall når **begge** er oddetall. Det er ikke like sannsynlig som partall.'), w(F(new Frac(3, 4)), 'Dette er sannsynligheten for at produktet er **partall**.'), w(F(new Frac(1, 3)), 'Tell de 36 utfallene: $3\\cdot 3 = 9$ har to oddetall.'), w(F(new Frac(1, 6)), 'Tell oddetallene: 1, 3, 5 på hver terning.')]
            : [w(F(new Frac(1, 2)), 'Produktet er partall når **minst én** er partall. Det skjer oftere enn i halvparten av tilfellene.'), w(F(new Frac(1, 4)), 'Dette er sannsynligheten for **oddetall**.'), w(F(new Frac(2, 3)), 'Bruk komplementet: $1 - P(\\text{begge odde})$.'), w(F(new Frac(5, 6)), 'Tell de 36 utfallene systematisk.')],
          fallback: (i) => w(F(new Frac(i + 1, 12)), 'Tell partalls- og oddetallskombinasjoner.'),
          explanation: [st('Produktet er oddetall bare når **begge** terningene viser oddetall.', 'Én partallsfaktor er nok til at produktet blir partall.'), st('$P(\\text{oddetall}) = \\frac12\\cdot\\frac12 = \\frac14$.', 'Terningene er uavhengige, så sannsynlighetene ganges.'), st(odd ? 'Svar: $\\frac14$.' : '$P(\\text{partall}) = 1 - \\frac14 = \\frac34$.', 'Komplementregelen.')],
          check: () => {
            let c = 0;
            for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if ((a * b) % 2 === (odd ? 1 : 0)) c++;
            return new Frac(c, 36).eq(p);
          },
        };
      }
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
          ? [w(F(new Frac(13 - s, 11)), 'Summene $2$–$12$ er **ikke** like sannsynlige. Tell de 36 kombinasjonene.'), w(F(new Frac(cnt - ways(s), 36)), `«Minst ${s}» tar med summen ${s}.`), w(F(new Frac(36 - cnt, 36)), 'Dette er sannsynligheten for det motsatte.'), w(F(new Frac(cnt, 21)), '(1, 6) og (6, 1) er forskjellige utfall. Det er 36 utfall, ikke 21.')]
          : [w(F(new Frac(1, 11)), 'Det finnes 11 mulige summer, men de er ikke like sannsynlige.'), w(F(new Frac(Math.ceil(cnt / 2), 21)), 'Terningene er to forskjellige terninger, så (1, 2) og (2, 1) er to utfall.'), w(F(new Frac(1, 6)), `Dette gjelder bare summen 7.`), w(F(new Frac(36 - cnt, 36)), 'Dette er sannsynligheten for at summen **ikke** blir ' + s + '.'), w(F(new Frac(cnt + 1, 36)), 'Tell kombinasjonene på nytt.')],
        explanation: [
          st('Det er $6\\cdot 6 = 36$ like sannsynlige utfall.', 'Tenk på terningene som en rød og en blå, så (1, 6) og (6, 1) blir forskjellige utfall.'),
          st(ge ? `Antall utfall: ${Array.from({ length: 13 - s }, (_, i) => `sum ${s + i}: ${ways(s + i)}`).join(', ')}, totalt ${cnt}.` : `Par med sum ${s}: ${cnt} stk.`, 'Summen 7 har flest kombinasjoner (6), og summene 2 og 12 har færrest (1).'),
          st(`$P = \\dfrac{${cnt}}{36} = ${p.tex()}$.`, 'Gunstige delt på mulige.'),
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
    name: 'Trekning uten tilbakelegging',
    levels: [1, 2, 3],
    gen(r, level) {
      const red = r.int(2, 7), blue = r.int(2, 7), n = red + blue;
      if (level === 1) {
        const p = new Frac(red, n);
        return {
          prompt: `A bag contains ${red} red and ${blue} blue balls. One ball is drawn at random. What is the probability that it is red?`,
          correct: F(p),
          distractors: [w(F(new Frac(red, blue)), `Du delte på antall blå. Nevneren skal være **alle** ballene, $${n}$.`), w(F(new Frac(blue, n)), 'Dette er sannsynligheten for blå.'), w(F(new Frac(1, 2)), 'Fargene er ikke like vanlige.'), w(F(new Frac(1, n)), 'Det er $' + red + '$ røde, ikke én.')],
          fallback: (i) => w(F(new Frac(red + i + 1, n + i + 2)), 'Gunstige delt på alle.'),
          explanation: [st(`$P(\\text{rød}) = \\dfrac{${red}}{${n}}${p.d !== n ? ` = ${p.tex()}` : ''}$.`, 'Hver ball er like sannsynlig. Antall røde delt på antall baller totalt.')],
          check: () => p.eq(new Frac(red, red + blue)),
        };
      }
      const tot = n * (n - 1);
      if (level === 3) {
        const ans = new Frac(1).sub(new Frac(blue * (blue - 1), tot));
        return {
          prompt: `A bag contains ${red} red and ${blue} blue balls. Two balls are drawn without replacement. What is the probability that at least one is red?`,
          correct: F(ans),
          distractors: [w(F(new Frac(red, n)), 'Det er to trekninger, og hver av dem kan gi rød.'), w(F(new Frac(2 * red, n)), 'Sannsynligheter for de to trekningene kan ikke bare legges sammen, fordi «begge røde» da telles to ganger.'), w(F(new Frac(1).sub(new Frac(blue * blue, n * n))), 'Dette er **med** tilbakelegging. Uten tilbakelegging er det én blå færre i andre trekning.'), w(F(new Frac(2 * red * blue, tot)), 'Dette er nøyaktig én rød. «Minst én» tar også med to røde.')],
          fallback: (i) => w(F(ans.sub(new Frac(i + 1, tot))), 'Bruk komplementet: 1 minus «ingen røde».'),
          explanation: [st(`Komplementet til «minst én rød» er «begge blå»: $\\dfrac{${blue}}{${n}}\\cdot\\dfrac{${blue - 1}}{${n - 1}} = ${new Frac(blue * (blue - 1), tot).tex()}$.`, '«Minst én» er nesten alltid enklest via komplementet.'), st(`$1 - ${new Frac(blue * (blue - 1), tot).tex()} = ${ans.tex()}$.`, 'Sannsynligheten for noe er 1 minus sannsynligheten for det motsatte.')],
          check: () => {
            let c = 0, t = 0;
            for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j) continue; t++; if (i < red || j < red) c++; }
            return new Frac(c, t).eq(ans);
          },
        };
      }
      const ask = r.int(0, 2);
      const ans = [new Frac(red * (red - 1), tot), new Frac(red * (red - 1) + blue * (blue - 1), tot), new Frac(2 * red * blue, tot)][ask];
      const dist: [Frac, string][][] = [
        [[new Frac(red * red, n * n), 'Dette er **med** tilbakelegging. Etter første røde er det én rød og én ball færre.'], [new Frac(red * (red - 1), n * n), 'Nevneren må også minke: andre trekning har $' + (n - 1) + '$ baller.'], [new Frac(red, n), 'Dette er bare første trekning.'], [new Frac(red - 1, n - 1), 'Dette er bare andre trekning.']],
        [[new Frac(red * red + blue * blue, n * n), 'Dette er med tilbakelegging.'], [new Frac(red * (red - 1), tot), 'Dette er bare «begge røde». «Samme farge» tar også med «begge blå».'], [new Frac(1, 2), 'Det er ikke 50/50.'], [new Frac(2 * red * blue, tot), 'Dette er **ulik** farge.']],
        [[new Frac(red * blue, tot), 'Rekkefølgen kan være rød–blå **eller** blå–rød. Gang med $2$.'], [new Frac(2 * red * blue, n * n), 'Dette er med tilbakelegging.'], [new Frac(red * blue, n * n), 'Både tilbakelegging og glemt faktor 2.'], [new Frac(1, 2), 'Det er ikke 50/50.']],
      ];
      return {
        prompt: `A bag contains ${red} red and ${blue} blue balls. Two balls are drawn at random without replacement. What is the probability that ${['both are red', 'both have the same colour', 'one is red and one is blue'][ask]}?`,
        correct: F(ans),
        distractors: dist[ask].map(([f, wy]) => w(F(f), wy)),
        fallback: (i) => w(F(ans.add(new Frac(i + 1, tot))), 'Gang sannsynlighetene trinn for trinn.'),
        explanation: [
          ask === 0
            ? st(`$P = \\dfrac{${red}}{${n}}\\cdot\\dfrac{${red - 1}}{${n - 1}} = ${ans.tex()}$.`, 'Etter at en rød er trukket, er det én rød og én ball færre. Derfor endres andre brøk.')
            : ask === 1
              ? st(`$P(RR) + P(BB) = \\dfrac{${red}\\cdot${red - 1}}{${n}\\cdot${n - 1}} + \\dfrac{${blue}\\cdot${blue - 1}}{${n}\\cdot${n - 1}} = ${ans.tex()}$.`, '«Samme farge» er enten begge røde eller begge blå. Det er to atskilte tilfeller, så de legges sammen.')
              : st(`$P(RB) + P(BR) = 2\\cdot\\dfrac{${red}\\cdot${blue}}{${n}\\cdot${n - 1}} = ${ans.tex()}$.`, 'Rød først og så blå, eller blå først og så rød. To rekkefølger.'),
        ],
        check: () => {
          let c = 0, t = 0;
          for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { if (i === j) continue; t++; const ri = i < red, rj = j < red; if ([ri && rj, ri === rj, ri !== rj][ask]) c++; }
          return new Frac(c, t).eq(ans);
        },
      };
    },
  },
  {
    id: 'prob-table-conditional',
    topic: 'probability',
    name: 'Betinget sannsynlighet fra tabell',
    levels: [1, 2, 3],
    gen(r, level) {
      const [g1, g2, o1, o2, who] = r.pick([
        ['Economics', 'Law', 'Passed', 'Failed', 'students'],
        ['Under 30', '30 or older', 'Uses app', 'Does not use app', 'customers'],
        ['Milan', 'Rome', 'Promoted', 'Not promoted', 'employees'],
      ] as const);
      const a = r.int(10, 60), b = r.int(5, 40), c = r.int(10, 60), d = r.int(5, 40);
      const T = a + b + c + d;
      const table = { headers: ['', o1, o2], rows: [[g1, a, b], [g2, c, d]] };
      if (level === 1) {
        const ans = new Frac(a + c, T);
        return {
          prompt: `The table shows ${T} ${who}. A person is chosen at random. What is the probability that they are in "${o1}"?`,
          table,
          correct: F(ans),
          distractors: [w(F(new Frac(a, T)), `Du tok bare med "${g1}"-raden. Kolonnen "${o1}" har $${a} + ${c}$ personer.`), w(F(new Frac(a + c, b + d)), 'Nevneren skal være **alle**, ikke de andre.'), w(F(new Frac(b + d, T)), `Dette er "${o2}".`), w(F(new Frac(a, a + b)), 'Dette er betinget på raden. Spørsmålet gjelder hele gruppen.')],
          fallback: (i) => w(F(ans.add(new Frac(i + 1, T))), 'Kolonnesum delt på total.'),
          explanation: [st(`"${o1}": $${a} + ${c} = ${a + c}$ av $${T}$.`, 'Legg sammen hele kolonnen, fordi personen kan komme fra begge radene.'), st(`$P = ${ans.tex()}$.`, 'Gunstige delt på alle.')],
          check: () => new Frac(a + c, a + b + c + d).eq(ans),
        };
      }
      if (level === 3) {
        const ans = new Frac(a + b + c, T);
        return {
          prompt: `The table shows ${T} ${who}. A person is chosen at random. What is the probability that they are in "${g1}" or in "${o1}" (or both)?`,
          table,
          correct: F(ans),
          distractors: [w(F(new Frac(a + b + a + c, T)), `Cellen med begge (${a}) er talt to ganger. Bruk $P(A\\cup B) = P(A) + P(B) - P(A\\cap B)$.`), w(F(new Frac(a, T)), 'Dette er «begge», ikke «minst én».'), w(F(new Frac(d, T)), 'Dette er det motsatte: verken ' + g1 + ' eller ' + o1 + '.'), w(F(new Frac(b + c, T)), 'Du utelot de som er i begge.')],
          fallback: (i) => w(F(ans.sub(new Frac(i + 1, T))), 'Alle unntatt cellen «ingen av delene».'),
          explanation: [st(`Raskest: alle unntatt de som er i verken "${g1}" eller "${o1}": $${T} - ${d} = ${a + b + c}$.`, 'Komplementet er bare én celle.'), st(`$P = ${ans.tex()}$.`, 'Gunstige delt på alle.')],
          check: () => new Frac(T - d, T).eq(ans) && new Frac(a + b, T).add(new Frac(a + c, T)).sub(new Frac(a, T)).eq(ans),
        };
      }
      const rev = r.bool();
      const ans = rev ? new Frac(a, a + c) : new Frac(a, a + b);
      return {
        prompt: rev ? `The table shows ${T} ${who}. A person is chosen at random among those in "${o1}". What is the probability that they are in "${g1}"?` : `The table shows ${T} ${who}. A person is chosen at random among those in "${g1}". What is the probability that they are in "${o1}"?`,
        table,
        correct: F(ans),
        distractors: [
          w(F(rev ? new Frac(a, a + b) : new Frac(a, a + c)), `Dette er den **omvendte** betingelsen. «Blant de i X» betyr at X er nevneren.`),
          w(F(new Frac(a, T)), `Dette er sannsynligheten for begge, med **alle** $${T}$ i nevneren. Ved betinget sannsynlighet er gruppen mindre.`),
          w(F(rev ? new Frac(a + b, T) : new Frac(a + c, T)), 'Dette er ubetinget sannsynlighet. Betingelsen er ignorert.'),
          w(F(rev ? new Frac(c, a + c) : new Frac(b, a + b)), 'Dette er den andre cellen i samme gruppe (komplementet).'),
          w(F(new Frac(a, b + c + d)), 'Nevneren er feil.'),
        ],
        explanation: [
          st(`Betingelsen begrenser oss til ${rev ? `kolonnen "${o1}": $${a} + ${c} = ${a + c}$` : `raden "${g1}": $${a} + ${b} = ${a + b}$`} personer.`, '«Gitt at» eller «blant de som» betyr at vi bare ser på den delen av tabellen. Den blir den nye nevneren.'),
          st(`Av dem er $${a}$ i begge: $P = ${ans.tex()}$.`, '$P(A\\mid B) = \\frac{P(A\\cap B)}{P(B)}$, som her er antall i begge delt på antall i betingelsen.'),
        ],
        check: () => {
          const recs: [number, number][] = [];
          const add = (k: number, g: number, o: number) => { for (let i = 0; i < k; i++) recs.push([g, o]); };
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
    name: 'Total sannsynlighet',
    levels: [1, 2],
    gen(r, level) {
      const p = level === 1 ? r.pick([20, 40, 50, 60, 80]) : r.pick([20, 25, 30, 40, 60, 70, 75]);
      let dA, dB;
      do [dA, dB] = level === 1 ? [r.pick([10, 20, 30, 50]), r.pick([10, 20, 30, 50])] : [r.int(1, 9), r.int(1, 9)];
      while (dA === dB);
      const ans = (p * dA + (100 - p) * dB) / 100;
      return {
        prompt: level === 1 ? `${p}% of a school's students are in the first year and the rest in the second year. ${dA}% of first-years and ${dB}% of second-years play chess. What percentage of all students play chess?` : `Machine A makes ${p}% of a factory's products and machine B the rest. ${dA}% of A's products and ${dB}% of B's products are defective. What percentage of all products are defective?`,
        correct: Pct(ans, 2),
        distractors: [w(Pct((dA + dB) / 2, 2), `Det vanlige snittet stemmer bare hvis gruppene er like store. Her er de $${p}\\%$ og $${100 - p}\\%$, så snittet må vektes.`), w(Pct(dA + dB, 2), 'Prosentene kan ikke legges sammen. De gjelder ulike grupper.'), w(Pct((p * dA) / 100, 2), 'Du tok bare med den første gruppen.'), w(Pct((p * dB + (100 - p) * dA) / 100, 2), 'Vektene er byttet om.')],
        fallback: (i) => w(Pct(ans + i + 1, 2), 'Bruk vektet snitt.'),
        explanation: [
          st(`$P = P(A)\\,P(\\text{hendelse}\\mid A) + P(B)\\,P(\\text{hendelse}\\mid B)$.`, 'Loven om total sannsynlighet: del opp i grupper, regn ut hver del, og legg sammen.'),
          st(`$= ${p / 100}\\cdot ${dA}\\% + ${(100 - p) / 100}\\cdot ${dB}\\% = ${num(ans)}\\%$.`, 'Hver gruppes prosent vektes med hvor stor gruppen er.'),
          st('Sjekk: svaret ligger mellom de to prosentene, nærmest den største gruppens.', 'Et vektet snitt kan aldri ligge utenfor verdiene det er snitt av.'),
        ],
        check: () => {
          const items = 10000, fa = (items * p) / 100, fb = items - fa;
          return approx((((fa * dA) / 100 + (fb * dB) / 100) / items) * 100, ans);
        },
      };
    },
  },
  {
    id: 'prob-bayes',
    topic: 'probability',
    name: 'Bayes’ setning',
    levels: [2, 3],
    gen(r, level) {
      if (level === 3) {
        const pa = r.pick([20, 25, 40, 50, 60]);
        let dA, dB;
        do [dA, dB] = [r.pick([1, 2, 3, 4, 5, 10]), r.pick([1, 2, 3, 4, 5, 10])];
        while (dA === dB);
        const ans = new Frac(pa * dA, pa * dA + (100 - pa) * dB);
        return {
          prompt: `Machine A makes ${pa}% of a factory's products and machine B the rest. ${dA}% of A's products and ${dB}% of B's are defective. A randomly chosen product is defective. What is the probability that it was made by A?`,
          correct: F(ans),
          distractors: [w(F(new Frac(pa, 100)), 'Dette er sannsynligheten for A **før** vi vet at produktet er defekt.'), w(F(new Frac(dA, dA + dB)), 'Dette ignorerer hvor mye hver maskin produserer.'), w(F(new Frac(pa * dA, 10000)), 'Dette er $P(A \\text{ og defekt})$. Du må dele på $P(\\text{defekt})$.'), w(F(new Frac(1).sub(ans)), 'Dette er sannsynligheten for B.')],
          fallback: (i) => w(F(ans.add(new Frac(i + 1, 20))), 'Bruk naturlige frekvenser.'),
          explanation: [st(`Tenk på 10 000 produkter: A lager $${pa * 100}$, og $${dA}\\%$ av dem er defekte, altså $${pa * dA}$. B lager $${(100 - pa) * 100}$, og $${(100 - pa) * dB}$ av dem er defekte.`, 'Med konkrete antall blir Bayes ren telling.'), st(`$P(A \\mid D) = \\dfrac{${pa * dA}}{${pa * dA} + ${(100 - pa) * dB}} = ${ans.tex()}$.`, 'Av alle defekte, hvor stor andel kommer fra A?')],
          check: () => approx((pa / 100) * (dA / 100) / ((pa / 100) * (dA / 100) + (1 - pa / 100) * (dB / 100)), ans.value),
        };
      }
      const prev = r.pick([1, 2, 5, 10, 20]);
      const sens = r.pick([80, 90, 95, 99]);
      const fp = r.pick([5, 10, 15, 20]);
      const tp = prev * sens, fpos = (100 - prev) * fp;
      const ans = (100 * tp) / (tp + fpos);
      return {
        prompt: `A disease affects ${prev}% of a population. A test is positive for ${sens}% of sick people and for ${fp}% of healthy people. If a randomly chosen person tests positive, what is the probability (to 1 decimal) that they are sick?`,
        correct: Pct(ans, 1),
        distractors: [w(Pct(sens, 1), `$${sens}\\%$ er $P(+\\mid\\text{syk})$. Spørsmålet er det omvendte, $P(\\text{syk}\\mid +)$. Det er den klassiske Bayes-fellen.`), w(Pct((prev * sens) / 100, 1), `Dette er $P(\\text{syk og positiv})$. Du må dele på **alle** positive.`), w(Pct(100 - ans, 1), 'Dette er sannsynligheten for å være **frisk** gitt positiv test.'), w(Pct(prev, 1), 'Dette er forekomsten før testen. Testen endrer sannsynligheten.'), w(Pct((100 * sens) / (sens + fp), 1), 'Dette ignorerer at det er langt flere friske enn syke.')],
        explanation: [
          st(`Tenk på 10 000 personer: $${prev * 100}$ syke, hvorav $${prev * sens}$ tester positivt. $${(100 - prev) * 100}$ friske, hvorav $${(100 - prev) * fp}$ tester positivt.`, 'Med «naturlige frekvenser» blir Bayes ren telling. Du trenger ikke formelen.'),
          st(`$P(\\text{syk}\\mid +) = \\dfrac{${tp}}{${tp} + ${fpos}} \\approx ${num(ans, 1)}\\%$.`, 'Av alle som tester positivt, hvor mange er syke?'),
          st(`Mye lavere enn ${sens} % fordi sykdommen er sjelden.`, 'De få falske positive blant de **mange** friske blir likevel mange.'),
        ],
        check: () => {
          const pop = 1_000_000, sick = (pop * prev) / 100, healthy = pop - sick;
          return approx((100 * ((sick * sens) / 100)) / ((sick * sens) / 100 + (healthy * fp) / 100), ans);
        },
      };
    },
  },
  {
    id: 'prob-at-least-one',
    topic: 'probability',
    name: 'Minst én / nøyaktig k',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const n = r.int(3, 5), k = r.int(1, n - 1);
        const ans = new Frac(C(n, k), 2 ** n);
        return {
          prompt: `A fair coin is tossed ${n} times. What is the probability of getting exactly ${k} heads?`,
          correct: F(ans),
          distractors: [w(F(new Frac(1, 2 ** n)), `Det finnes $\\binom{${n}}{${k}} = ${C(n, k)}$ ulike rekkefølger med ${k} kron, ikke bare én.`), w(F(new Frac(k, n)), 'Det er ikke andelen kron vi spør om.'), w(F(new Frac(1, n + 1)), 'Antall kron fra 0 til ' + n + ' er ikke like sannsynlige.'), w(F(new Frac(C(n, k), n * 2)), `Det er $2^{${n}} = ${2 ** n}$ mulige utfall, ikke $${2 * n}$.`)],
          fallback: (i) => w(F(ans.add(new Frac(i + 1, 2 ** n))), 'Tell rekkefølger.'),
          explanation: [st(`Mulige utfall: $2^{${n}} = ${2 ** n}$.`, 'Hvert kast har 2 utfall, og kastene er uavhengige.'), st(`Gunstige: velg hvilke $${k}$ av de $${n}$ kastene som blir kron: $\\binom{${n}}{${k}} = ${C(n, k)}$.`, 'En gunstig sekvens bestemmes av hvilke plasser som er kron.'), st(`$P = ${ans.tex()}$.`, 'Gunstige delt på mulige.')],
          check: () => {
            let c = 0;
            for (let m = 0; m < 2 ** n; m++) { let h = 0, y = m; while (y) { h += y & 1; y >>= 1; } if (h === k) c++; }
            return new Frac(c, 2 ** n).eq(ans);
          },
        };
      }
      const [kk, what, thing] = level === 1 ? ([2, 'a fair coin is tossed', 'heads'] as const) : r.pick([[6, 'a fair die is rolled', 'a six'], [2, 'a fair coin is tossed', 'heads'], [4, 'a card is drawn (with replacement) from a full deck', 'a heart']] as const);
      const n = level === 1 ? 2 : r.int(2, kk === 2 ? 5 : 4);
      const q = new Frac((kk - 1) ** n, kk ** n);
      const ans = new Frac(1).sub(q);
      return {
        prompt: `${what[0].toUpperCase() + what.slice(1)} ${n} times. What is the probability of getting ${thing} at least once?`,
        correct: F(ans),
        distractors: [w(F(new Frac(n, kk)), `Å legge sammen $\\frac1{${kk}}$ for hvert forsøk teller tilfellene med flere treff flere ganger. Prøv med mange forsøk: svaret ville passert $1$.`), w(F(q), 'Dette er sannsynligheten for **ingen** treff.'), w(F(new Frac(1).sub(new Frac(1, kk ** n))), `$\\frac{1}{${kk}^{${n}}}$ er sannsynligheten for treff **hver** gang. Komplementet til «minst én» er «ingen».`), w(F(new Frac(n * (kk - 1) ** (n - 1), kk ** n)), 'Dette er **nøyaktig** ett treff.'), w(F(new Frac(1, kk ** n)), 'Dette er treff i **alle** forsøkene.'), w(F(new Frac(1, 2)), 'Dette er sannsynligheten for treff i **ett** enkelt forsøk.'), w(F(new Frac(1, 3)), 'Antall treff (0, 1, 2 …) er ikke like sannsynlige utfall. List opp alle rekkefølger.'), w(F(new Frac(2, 3)), 'Utfallene 0, 1 og 2 treff er ikke like sannsynlige. List opp alle rekkefølgene (f.eks. KK, KM, MK, MM).')],
        explanation: [
          st(`Komplementet: «ingen treff». $P = \\left(\\tfrac{${kk - 1}}{${kk}}\\right)^{${n}} = ${q.tex()}$.`, '«Minst én» har mange tilfeller. Det motsatte, «ingen», har bare ett. Forsøkene er uavhengige, så vi ganger.'),
          st(`$P(\\text{minst én}) = 1 - ${q.tex()} = ${ans.tex()}$.`, 'Komplementregelen.'),
        ],
        check: () => {
          let c = 0;
          for (let x = 0; x < kk ** n; x++) { let y = x, hit = false; for (let i = 0; i < n; i++) { if (y % kk === 0) hit = true; y = Math.floor(y / kk); } if (hit) c++; }
          return new Frac(c, kk ** n).eq(ans);
        },
      };
    },
  },
  {
    id: 'prob-independent',
    topic: 'probability',
    name: 'Uavhengige hendelser',
    levels: [1, 2, 3],
    gen(r, level) {
      const a = r.int(1, 9) / 10, b = r.int(1, 9) / 10;
      const ask = level === 1 ? 3 : level === 2 ? 0 : r.int(1, 2);
      const union = a + b - a * b, one = a + b - 2 * a * b, neither = (1 - a) * (1 - b), both = a * b;
      const ans = [union, one, neither, both][ask];
      const pool: [number, string][][] = [
        [[a + b, 'Ved å legge sammen telles «begge» to ganger. Trekk fra $P(A\\cap B)$.'], [a * b, 'Dette er **begge**, ikke minst én.'], [1 - a * b, 'Dette er «ikke begge».'], [one, 'Dette er **nøyaktig én**.']],
        [[union, 'Dette er **minst** én, som også tar med «begge».'], [a + b, '«Begge» må trekkes fra to ganger.'], [1 - a * b, 'Dette er «ikke begge».'], [a * (1 - b), 'Dette er bare «A men ikke B». Legg også til «B men ikke A».']],
        [[1 - a - b, 'Dette trekker fra «begge» to ganger. Gang i stedet $(1 - a)(1 - b)$.'], [1 - a * b, 'Dette er «ikke begge», ikke «ingen».'], [a * b, 'Dette er **begge**.'], [(1 - a) + (1 - b), 'Uavhengige sannsynligheter for at **begge** ting skjer, ganges.']],
        [[a + b, 'Ved «og» for uavhengige hendelser ganges sannsynlighetene.'], [union, 'Dette er «eller» (minst én).'], [Math.max(a, b), 'Begge må skje, så svaret er mindre enn hver av dem.'], [(a + b) / 2, 'Gjennomsnittet har ingen mening her.']],
      ];
      return {
        prompt: `$A$ and $B$ are independent events with $P(A) = ${a}$ and $P(B) = ${b}$. What is the probability that ${['at least one of them occurs', 'exactly one of them occurs', 'neither occurs', 'both occur'][ask]}?`,
        correct: N(ans, 2),
        distractors: pool[ask].map(([v, wy]) => w(N(v, 2), wy)),
        fallback: (i) => w(N(ans + (i + 1) / 20, 2), 'Regn med de fire feltene i et sannsynlighetstre.'),
        explanation: [
          st(`Uavhengige: $P(A\\cap B) = P(A)\\cdot P(B) = ${num(both)}$.`, 'Uavhengig betyr at den ene ikke påvirker den andre, og da ganges sannsynlighetene.'),
          st([`$P(A\\cup B) = ${a} + ${b} - ${num(both)} = ${num(union)}$.`, `$P(\\text{nøyaktig én}) = P(A) + P(B) - 2P(A\\cap B) = ${num(one)}$.`, `$P(\\text{ingen}) = (1 - ${a})(1 - ${b}) = ${num(neither)}$.`, `$P(A\\cap B) = ${num(both)}$.`][ask], ['«Begge» er talt i både $P(A)$ og $P(B)$, så den trekkes fra én gang.', '«Begge» er med i både $P(A)$ og $P(B)$ og skal ikke være med i det hele tatt.', 'Ingen av dem: hver av dem må utebli, og det skjer uavhengig.', 'Produktregelen for uavhengige hendelser.'][ask]),
        ],
        check: () => {
          const cells = [a * b, a * (1 - b), (1 - a) * b, (1 - a) * (1 - b)];
          return approx([cells[0] + cells[1] + cells[2], cells[1] + cells[2], cells[3], cells[0]][ask], ans);
        },
      };
    },
  },
];
