import { Frac } from '../../lib/frac';
import { num } from '../../lib/fmt';
import { N, P, T, st, w } from '../opt';
import { approx, sum } from '../mathutil';
import type { Template } from '../types';

export const statistics: Template[] = [
  {
    id: 'stat-mean-missing',
    topic: 'statistics',
    name: 'Gjennomsnitt',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        let v: number[];
        do v = Array.from({ length: r.int(4, 6) }, () => r.int(2, 20));
        while (sum(v) % v.length !== 0);
        const m = sum(v) / v.length;
        const s = [...v].sort((a, b) => a - b);
        return {
          prompt: `What is the mean of $${v.join(',\\ ')}$?`,
          correct: N(m),
          distractors: [w(N(sum(v)), `Du glemte å dele på antall tall ($${v.length}$).`), w(N(sum(v) / (v.length - 1)), `Det er $${v.length}$ tall, ikke $${v.length - 1}$.`), w(N(v.length % 2 ? s[(v.length - 1) / 2] : (s[v.length / 2 - 1] + s[v.length / 2]) / 2), 'Dette er **medianen**, ikke gjennomsnittet.'), w(N((s[0] + s[s.length - 1]) / 2), 'Snittet av største og minste er ikke gjennomsnittet av alle.')],
          fallback: (i) => w(N(m + i + 1), 'Summer og del på antall.'),
          explanation: [st(`Sum: $${v.join(' + ')} = ${sum(v)}$.`, 'Gjennomsnittet fordeler totalen likt på alle.'), st(`$${sum(v)} / ${v.length} = ${m}$.`, 'Del summen på antall verdier.')],
          check: () => approx(v.reduce((a, b) => a + b, 0) / v.length, m),
        };
      }
      if (level === 3) {
        const n = r.int(5, 9), M1 = r.int(10, 40);
        let x, M2;
        do { x = r.int(1, 80); M2 = (n * M1 - x) / (n - 1); } while (!Number.isInteger(M2) || x === M1 || M2 === M1);
        return {
          prompt: `The mean of ${n} numbers is ${M1}. When one number is removed, the mean of the remaining numbers is ${M2}. What number was removed?`,
          correct: N(x),
          distractors: [w(N(Math.abs(M1 - M2)), 'Forskjellen i snitt er ikke selve tallet. Regn med totalene.'), w(N(n * (M1 - M2)), 'Sett opp totalene før og etter.'), w(N(n * M1 - n * M2), `Etter at ett tall er fjernet, er det $${n - 1}$ tall igjen, ikke $${n}$.`), w(N((M1 + M2) / 2), 'Snittet av snittene har ingen mening her.')],
          fallback: (i) => w(N(x + i + 1), 'Total før minus total etter.'),
          explanation: [st(`Total før: $${n}\\cdot ${M1} = ${n * M1}$.`, 'Snitt ganger antall gir totalen.'), st(`Total etter: $${n - 1}\\cdot ${M2} = ${(n - 1) * M2}$.`, `Nå er det $${n - 1}$ tall.`), st(`Fjernet tall: $${n * M1} - ${(n - 1) * M2} = ${x}$.`, 'Det som forsvant fra totalen, er tallet som ble fjernet.')],
          check: () => approx((n * M1 - x) / (n - 1), M2),
        };
      }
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
        distractors: [w(N(M), 'Det manglende tallet er ikke nødvendigvis lik snittet.'), w(N(Math.round((s / (n - 1)) * 100) / 100), 'Dette er snittet av de kjente tallene.'), w(N((n + 1) * M - s), `Det er $${n}$ tall, ikke $${n + 1}$.`), w(N((n - 1) * M - s < 0 ? x + n : (n - 1) * M - s), `Totalen er $${n}\\cdot ${M}$, ikke $${n - 1}\\cdot ${M}$.`)],
        fallback: (i) => w(N(x + i + 1), 'Total minus summen av de kjente.'),
        explanation: [st(`Totalen av alle ${n}: $${n}\\cdot ${M} = ${n * M}$.`, 'Snitt ganger antall gir summen.'), st(`Manglende tall: $${n * M} - ${s} = ${x}$.`, 'Det som mangler i summen, er det ukjente tallet.')],
        check: () => approx(sum([...others, x]) / n, M),
      };
    },
  },
  {
    id: 'stat-median',
    topic: 'statistics',
    name: 'Median',
    levels: [1, 2],
    gen(r, level) {
      const n = level === 1 ? r.pick([5, 7, 9]) : r.pick([6, 8, 10]);
      let vals: number[];
      do vals = Array.from({ length: n }, () => r.int(1, 30));
      while (new Set(vals).size < n - 2);
      const s = [...vals].sort((a, b) => a - b);
      const med = n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
      const unsortedMid = n % 2 ? vals[(n - 1) / 2] : (vals[n / 2 - 1] + vals[n / 2]) / 2;
      return {
        prompt: `What is the median of $${vals.join(',\\ ')}$?`,
        correct: N(med),
        distractors: [w(N(Math.round((sum(vals) / n) * 100) / 100), 'Dette er **gjennomsnittet**. Medianen er den midterste verdien.'), w(N(unsortedMid), 'Du tok det midterste tallet uten å **sortere** først.'), w(N(n % 2 ? s[(n + 1) / 2] : s[n / 2]), n % 2 ? 'Du er én plass for langt. Med ' + n + ' tall er nr. ' + (n + 1) / 2 + ' i midten.' : 'Med et partall antall tall er medianen **snittet** av de to midterste.'), w(N(s[n - 1] - s[0]), 'Dette er **variasjonsbredden** (størst minus minst).'), w(N(n % 2 ? s[(n - 3) / 2] : s[n / 2 - 1]), 'Du tok tallet like før midten.')],
        fallback: (i) => w(N(med + i + 1), 'Sorter og finn midten.'),
        explanation: [st(`Sorter: $${s.join(',\\ ')}$.`, 'Medianen er definert ut fra den sorterte rekkefølgen.'), st(n % 2 ? `$${n}$ tall (oddetall): nr. $${(n + 1) / 2}$ er midten, altså $${med}$.` : `$${n}$ tall (partall): snitt av nr. $${n / 2}$ og $${n / 2 + 1}$: $\\dfrac{${s[n / 2 - 1]} + ${s[n / 2]}}{2} = ${num(med)}$.`, n % 2 ? 'Like mange tall over og under.' : 'Med partall antall finnes ingen enkelt midtverdi, så vi tar snittet av de to i midten.')],
        check: () => {
          const a = [...vals];
          while (a.length > 2) { a.splice(a.indexOf(Math.min(...a)), 1); a.splice(a.indexOf(Math.max(...a)), 1); }
          return approx(sum(a) / a.length, med);
        },
      };
    },
  },
  {
    id: 'stat-new-mean',
    topic: 'statistics',
    name: 'Samlet gjennomsnitt',
    levels: [2, 3],
    gen(r, level) {
      if (level === 3) {
        const pw = r.pick([20, 25, 40, 60, 75]), m1 = r.int(30, 60) * 1000, m2 = r.int(30, 60) * 1000;
        const ans = (pw * m1 + (100 - pw) * m2) / 100;
        return {
          prompt: `In a company, ${pw}% of the employees are managers with an average salary of €${m1.toLocaleString('en-US')}, and the rest earn on average €${m2.toLocaleString('en-US')}. What is the average salary of all employees?`,
          correct: N(ans, 0, '\\text{ €}'),
          distractors: [w(N((m1 + m2) / 2, 0, '\\text{ €}'), `Gruppene er ikke like store ($${pw}\\%$ og $${100 - pw}\\%$), så snittet må vektes.`), w(N((pw * m2 + (100 - pw) * m1) / 100, 0, '\\text{ €}'), 'Vektene er byttet om.'), w(N(m1 + m2, 0, '\\text{ €}'), 'Snittene kan ikke legges sammen.'), w(N((pw * m1) / 100, 0, '\\text{ €}'), 'Du tok bare med lederne.')],
          fallback: (i) => w(N(ans + (i + 1) * 500, 0, '\\text{ €}'), 'Vektet gjennomsnitt.'),
          explanation: [st(`Vektet snitt: $${pw / 100}\\cdot ${m1} + ${(100 - pw) / 100}\\cdot ${m2}$.`, 'Hver gruppes snitt teller i forhold til hvor stor andel gruppen utgjør.'), st(`$= ${num(ans, 0)}$ €.`, 'Svaret ligger nærmest snittet til den største gruppen.')],
          check: () => approx((pw * m1 + (100 - pw) * m2) / 100, ans),
        };
      }
      const n = r.int(10, 30), M = r.int(50, 80), m = r.int(2, 10);
      let K;
      do K = r.int(40, 95);
      while (K === M);
      const ans = (n * M + m * K) / (n + m);
      return {
        prompt: `A class of ${n} students has a mean score of $${M}$. ${m} new students with a mean score of $${K}$ join. What is the new mean (to 2 decimals)?`,
        correct: N(ans),
        distractors: [w(N((M + K) / 2), 'Du tok snittet av snittene. Det ignorerer at gruppene er ulike store.'), w(N((n * M + K) / (n + m)), `Du la bare til **ett** nytt tall ($${K}$), men de nye elevene bidrar med $${m}\\cdot ${K}$.`), w(N((n * M + m * K) / n), `Det er $${n + m}$ elever nå, ikke $${n}$.`), w(N((n * M + m * K) / (n + m + 1)), 'Tell elevene på nytt.')],
        explanation: [st(`Total poengsum: $${n}\\cdot${M} + ${m}\\cdot${K} = ${n * M + m * K}$.`, 'Snitt ganger antall gir hver gruppes sum.'), st(`Nytt snitt: $${n * M + m * K} / ${n + m} \\approx ${num(ans)}$.`, 'Del total sum på totalt antall.')],
        check: () => approx(sum([...Array(n).fill(M), ...Array(m).fill(K)]) / (n + m), ans),
      };
    },
  },
  {
    id: 'stat-variance',
    topic: 'statistics',
    name: 'Spredning (variasjonsbredde, varians, standardavvik)',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const v = Array.from({ length: r.int(5, 8) }, () => r.int(1, 40));
        const rg = Math.max(...v) - Math.min(...v);
        return {
          prompt: `What is the range of $${v.join(',\\ ')}$?`,
          correct: N(rg),
          distractors: [w(N(Math.max(...v)), 'Dette er bare den største verdien. Variasjonsbredden er største **minus** minste.'), w(N(v[v.length - 1] - v[0]), 'Du brukte siste minus første tall i lista, uten å finne største og minste.'), w(N(Math.max(...v) + Math.min(...v)), 'Det skal være differanse, ikke sum.'), w(N(Math.round((sum(v) / v.length) * 100) / 100), 'Dette er gjennomsnittet.')],
          fallback: (i) => w(N(rg + i + 1), 'Største minus minste.'),
          explanation: [st(`Største: $${Math.max(...v)}$, minste: $${Math.min(...v)}$.`, 'Variasjonsbredden måler hvor langt dataene strekker seg.'), st(`$${Math.max(...v)} - ${Math.min(...v)} = ${rg}$.`, 'Differansen mellom ytterpunktene.')],
          check: () => [...v].sort((a, b) => a - b).slice(-1)[0] - [...v].sort((a, b) => a - b)[0] === rg,
        };
      }
      if (level === 3) {
        const sd = r.int(2, 9), k = r.pick([2, 3, -2, 4]), c = r.int(-10, 10);
        const askVar = r.bool();
        const ans = askVar ? k * k * sd * sd : Math.abs(k) * sd;
        return {
          prompt: `A data set has standard deviation ${sd}. Each value is multiplied by ${k} and then ${c >= 0 ? `${c} is added` : `${-c} is subtracted`}. What is the ${askVar ? 'variance' : 'standard deviation'} of the new data?`,
          correct: N(ans),
          distractors: askVar
            ? [w(N(Math.abs(k) * sd * sd), `Variansen skaleres med $k^2 = ${k * k}$, ikke med $|k|$.`), w(N(k * k * sd * sd + c), 'Å legge til en konstant flytter alle verdiene like mye og endrer **ikke** spredningen.'), w(N(sd * sd), 'Ganging med $k$ endrer spredningen.'), w(N(Math.abs(k) * sd), 'Dette er det nye **standardavviket**. Variansen er kvadratet.')]
            : [w(N(Math.abs(k) * sd + c), 'Å legge til en konstant endrer **ikke** spredningen.'), w(N(k * k * sd), `Standardavviket skaleres med $|k|$, ikke $k^2$. Det er variansen som får $k^2$.`), w(N(sd), 'Ganging med $k$ gjør verdiene mer spredt.'), w(N(k * sd + (k < 0 ? 100 : 1)), 'Standardavviket er aldri negativt, og det skaleres med $|k|$.')],
          fallback: (i) => w(N(ans + i + 1), 'Skaleringsregelen for spredning.'),
          explanation: [st(`Å legge til ${c >= 0 ? '' : 'eller trekke fra '}$${Math.abs(c)}$ flytter alle verdiene like mye. Spredningen endres ikke.`, 'Avstandene mellom verdiene og snittet er de samme.'), st(`Ganging med $${k}$: standardavviket blir $|${k}|\\cdot ${sd} = ${Math.abs(k) * sd}$${askVar ? `, og variansen $${Math.abs(k) * sd}^2 = ${ans}$` : ''}.`, 'Alle avstander til snittet blir $|k|$ ganger større. Variansen er avstand i andre, så den får $k^2$.')],
          check: () => {
            const base = [0, sd * 2];
            const t = base.map((x) => k * x + c);
            const m = (t[0] + t[1]) / 2;
            const sdNew = Math.sqrt(t.reduce((s, x) => s + (x - m) ** 2, 0) / 2);
            return approx(askVar ? sdNew * sdNew : sdNew, ans);
          },
        };
      }
      let v: number[];
      do v = Array.from({ length: 5 }, () => r.int(1, 14));
      while (sum(v) % 5 !== 0 || new Set(v).size < 3);
      const mu = sum(v) / 5;
      const ss = sum(v.map((x) => (x - mu) ** 2));
      const ans = ss / 5;
      return {
        prompt: `What is the (population) variance of $${v.join(',\\ ')}$?`,
        correct: N(ans),
        distractors: [w(N(ss / 4), 'Dette er **utvalgsvariansen** (delt på $n - 1$). Spørsmålet ber om populasjonsvariansen, som deles på $n$.'), w(N(ss), 'Du glemte å dele på antall verdier.'), w(N(Math.round(Math.sqrt(ans) * 100) / 100), 'Dette er **standardavviket** (roten av variansen).'), w(N(sum(v.map((x) => Math.abs(x - mu))) / 5), 'Dette er gjennomsnittlig **absolutt** avvik. Variansen bruker kvadrerte avvik.'), w(N(sum(v.map((x) => x * x)) / 5), 'Du glemte å trekke fra snittet. $\\text{Var} = \\overline{x^2} - \\bar x^2$.')],
        explanation: [st(`Gjennomsnitt: $\\mu = ${sum(v)}/5 = ${mu}$.`, 'Variansen måler spredning rundt snittet, så vi trenger snittet først.'), st(`Kvadrerte avvik: $${v.map((x) => `(${x - mu})^2`).join(' + ')} = ${ss}$.`, 'Vi kvadrerer for at negative og positive avvik ikke skal nulle hverandre ut.'), st(`Varians $= ${ss}/5 = ${num(ans)}$.`, 'Gjennomsnittet av de kvadrerte avvikene.')],
        check: () => {
          const m = new Frac(sum(v), 5), ex2 = new Frac(sum(v.map((x) => x * x)), 5);
          return approx(ex2.sub(m.mul(m)).value, ans);
        },
      };
    },
  },
  {
    id: 'stat-freq-table',
    topic: 'statistics',
    name: 'Frekvenstabell (typetall, snitt, median)',
    levels: [1, 2, 3],
    gen(r, level) {
      const vals = [0, 1, 2, 3, 4];
      let freq: number[];
      do freq = vals.map(() => r.int(1, 12));
      while (new Set(freq).size < 5);
      const nTot = sum(freq);
      const [what, who] = r.pick([['Number of siblings', 'students'], ['Goals scored', 'matches'], ['Books read last month', 'people']] as const);
      const table = { headers: [what, ...vals.map(String)], rows: [['Frequency', ...freq]] };
      const list: number[] = [];
      vals.forEach((x, i) => { for (let k = 0; k < freq[i]; k++) list.push(x); });
      const mode = vals[freq.indexOf(Math.max(...freq))];
      const tot = sum(vals.map((x, i) => x * freq[i]));
      const mean = tot / nTot;
      const med = nTot % 2 ? list[(nTot - 1) / 2] : (list[nTot / 2 - 1] + list[nTot / 2]) / 2;
      if (level === 1)
        return {
          prompt: `The table shows the distribution for ${nTot} ${who}. What is the mode?`,
          table,
          correct: N(mode),
          distractors: [w(N(Math.max(...freq)), `$${Math.max(...freq)}$ er den høyeste **frekvensen**. Typetallet er **verdien** som har den frekvensen.`), w(N(Math.round(mean * 100) / 100), 'Dette er gjennomsnittet.'), w(N(med === mode ? (mode + 1) % 5 : med), 'Dette er medianen.'), w(N(vals[freq.indexOf(Math.min(...freq))]), 'Dette er den **minst** vanlige verdien.')],
          fallback: (i) => w(N((mode + i + 2) % 5 === mode ? 9 : (mode + i + 2) % 5), 'Typetallet er verdien med høyest frekvens.'),
          explanation: [st(`Høyeste frekvens er $${Math.max(...freq)}$, for verdien $${mode}$.`, 'Typetallet er den verdien som forekommer oftest.')],
          check: () => list.filter((x) => x === mode).length === Math.max(...freq),
        };
      if (level === 3)
        return {
          prompt: `The table shows the distribution for ${nTot} ${who}. What is the median?`,
          table,
          correct: N(med),
          distractors: [w(N(Math.round(mean * 100) / 100), 'Dette er gjennomsnittet.'), w(N(2), 'Medianen er ikke den midterste **kolonnen**. Den er den midterste av alle ' + nTot + ' observasjonene.'), w(N(mode), 'Dette er typetallet.'), w(N(Math.max(...freq)), 'Dette er en frekvens, ikke en verdi.')],
          fallback: (i) => w(N((med + i + 1) % 5 === med ? 4.5 : (med + i + 1) % 5 + 0.5), 'Tell deg fram kumulativt.'),
          explanation: [st(`$${nTot}$ observasjoner: medianen er ${nTot % 2 ? `nr. $${(nTot + 1) / 2}$` : `snittet av nr. $${nTot / 2}$ og $${nTot / 2 + 1}$`}.`, 'Medianen er den midterste av alle observasjonene i sortert rekkefølge.'), st(`Kumulative frekvenser: ${vals.map((x, i) => `${x}: ${sum(freq.slice(0, i + 1))}`).join(', ')}.`, 'Tell opp til du passerer midten.'), st(`Medianen er $${num(med)}$.`, 'Les av verdien der midtposisjonen havner.')],
          check: () => {
            const a = [...list];
            return approx(a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2, med);
          },
        };
      return {
        prompt: `The table shows the distribution for ${nTot} ${who}. What is the mean (to 2 decimals)?`,
        table,
        correct: N(mean),
        distractors: [w(N(2), 'Du tok snittet av **verdiene** $0$–$4$ uten å vekte med frekvensene.'), w(N(tot / 5), `Del på antall **observasjoner** ($${nTot}$), ikke antall kategorier ($5$).`), w(N(nTot / 5), 'Dette er gjennomsnittlig frekvens.'), w(N(mode), 'Dette er typetallet.'), w(N(tot / (nTot + 1)), 'Tell observasjonene på nytt.')],
        explanation: [st(`Vektet sum: $${vals.map((x, i) => `${x}\\cdot ${freq[i]}`).join(' + ')} = ${tot}$.`, 'Hver verdi forekommer så mange ganger som frekvensen sier, så vi ganger før vi summerer.'), st(`Snitt $= ${tot}/${nTot} \\approx ${num(mean)}$.`, 'Del på totalt antall observasjoner.')],
        check: () => approx(sum(list) / list.length, mean),
      };
    },
  },
  {
    id: 'stat-rel-freq',
    topic: 'statistics',
    name: 'Relative, felles og betingede frekvenser',
    levels: [1, 2, 3],
    gen(r, level) {
      const [rows, cols, who] = r.pick([[['Men', 'Women'], ['Car', 'Bus', 'Bike'], 'commuters'], [['Age < 30', 'Age ≥ 30'], ['Online', 'In store', 'Both'], 'shoppers'], [['Science', 'Arts'], ['Yes', 'No', 'Unsure'], 'students']] as const);
      let m: number[][];
      do m = rows.map(() => cols.map(() => r.int(2, 30) * 2));
      while (sum(m.flat()) % 4 !== 0);
      const T0 = sum(m.flat());
      const i = r.int(0, 1), j = r.int(0, 2);
      const rowT = sum(m[i]), colT = m[0][j] + m[1][j];
      const table = { headers: ['', ...cols, 'Total'], rows: [...m.map((row, k) => [rows[k], ...row, sum(row)]), ['Total', ...cols.map((_, c) => m[0][c] + m[1][c]), T0]] };
      if (level === 1) {
        const ans = (colT / T0) * 100;
        return {
          prompt: `The table shows ${T0} ${who}. What percentage of all ${who} answered "${cols[j]}"? (to 1 decimal)`,
          table,
          correct: P(ans, 1),
          distractors: [w(P(colT, 1), 'Dette er den **absolutte** frekvensen (antallet). Relativ frekvens er antallet delt på totalen.'), w(P((m[i][j] / T0) * 100, 1), `Du tok bare med raden "${rows[i]}". Bruk kolonnesummen.`), w(P((colT / (T0 - colT)) * 100, 1), 'Nevneren skal være **alle**, ikke de andre.'), w(P(100 / 3, 1), 'Svaralternativene er ikke like vanlige.')],
          fallback: (k) => w(P(ans + k + 2, 1), 'Kolonnesum delt på total.'),
          explanation: [st(`"${cols[j]}" totalt: $${colT}$ av $${T0}$.`, 'Kolonnesummen gir antallet i hele gruppen.'), st(`Relativ frekvens: $\\dfrac{${colT}}{${T0}} \\approx ${num(ans, 1)}\\%$.`, 'Relativ frekvens er andelen, og den kan skrives som prosent.')],
          check: () => approx(((m[0][j] + m[1][j]) / sum(m.flat())) * 100, ans),
        };
      }
      if (level === 2) {
        const ans = (m[i][j] / T0) * 100;
        return {
          prompt: `The table shows ${T0} ${who}. What percentage of all ${who} are in "${rows[i]}" AND answered "${cols[j]}"? (to 1 decimal)`,
          table,
          correct: P(ans, 1),
          distractors: [w(P((m[i][j] / rowT) * 100, 1), `Du delte på radsummen. Det gir andelen **blant** "${rows[i]}" (betinget). Felles frekvens deles på **alle**.`), w(P((m[i][j] / colT) * 100, 1), 'Du delte på kolonnesummen. Felles frekvens deles på totalen.'), w(P((colT / T0) * 100, 1), 'Dette tar med begge radene.'), w(P(m[i][j], 1), 'Dette er antallet, ikke prosenten.')],
          fallback: (k) => w(P(ans + k + 2, 1), 'Cellen delt på totalen.'),
          explanation: [st(`Cellen "${rows[i]}" og "${cols[j]}": $${m[i][j]}$.`, '«OG» betyr at begge betingelsene gjelder, altså én celle.'), st(`$\\dfrac{${m[i][j]}}{${T0}} \\approx ${num(ans, 1)}\\%$.`, 'Felles relativ frekvens: cellen delt på **alle**.')],
          check: () => approx((m[i][j] / sum(m.flat())) * 100, ans),
        };
      }
      const ans = (m[i][j] / rowT) * 100;
      const other = (m[1 - i][j] / sum(m[1 - i])) * 100;
      const cmp = ans > other;
      return {
        prompt: `The table shows ${T0} ${who}. Among the "${rows[i]}" group, what percentage answered "${cols[j]}"? (to 1 decimal)`,
        table,
        correct: P(ans, 1),
        distractors: [w(P((m[i][j] / T0) * 100, 1), `Du delte på totalen. «Among the ${rows[i]} group» betyr at nevneren er radsummen $${rowT}$.`), w(P((m[i][j] / colT) * 100, 1), `Dette er andelen "${rows[i]}" **blant** dem som svarte "${cols[j]}". Det er den omvendte betingelsen.`), w(P(other, 1), `Dette er tallet for den **andre** gruppen ("${rows[1 - i]}").`), w(P((colT / T0) * 100, 1), 'Dette ignorerer betingelsen.')],
        fallback: (k) => w(P(ans + k + 2, 1), 'Cellen delt på radsummen.'),
        explanation: [st(`Betingelsen begrenser til raden "${rows[i]}": $${rowT}$ personer.`, '«Among» eller «gitt at» bestemmer nevneren.'), st(`$\\dfrac{${m[i][j]}}{${rowT}} \\approx ${num(ans, 1)}\\%$.`, 'Betinget relativ frekvens.'), st(`Til sammenligning: ${num(other, 1)} % i "${rows[1 - i]}". "${cols[j]}" er altså ${cmp ? 'vanligere' : 'mindre vanlig'} i "${rows[i]}".`, 'Betingede frekvenser brukes til å sammenligne grupper av ulik størrelse.')],
        check: () => approx((m[i][j] / sum(m[i])) * 100, ans),
      };
    },
  },
  {
    id: 'stat-weighted',
    topic: 'statistics',
    name: 'Vektet snitt (hva trengs?)',
    levels: [2, 3],
    gen(r, level) {
      const [w1, w2, w3] = r.pick([[20, 30, 50], [25, 25, 50], [30, 30, 40], [20, 20, 60], [10, 30, 60]] as const);
      let s1, s2, Tg, need;
      do {
        [s1, s2, Tg] = [r.int(40, 95), r.int(40, 95), r.int(55, 80)];
        need = (100 * Tg - w1 * s1 - w2 * s2) / w3;
      } while (need < 20 || need > (level === 3 ? 100 : 95) || Math.round(need * 10) !== need * 10);
      return {
        prompt: `A course grade is ${w1}% midterm, ${w2}% project and ${w3}% final exam. Lea scored $${s1}$ and $${s2}$ on the midterm and project. What must she score on the final to get an overall $${Tg}$?`,
        correct: N(need, 1),
        distractors: [w(N(3 * Tg - s1 - s2, 1), 'Dette antar at de tre delene teller likt. Bruk vektene.'), w(N(Tg, 1), 'Hun trenger ikke nødvendigvis akkurat måltallet på eksamen. Det avhenger av de andre delene.'), w(N((100 * Tg - w1 * s1 - w2 * s2) / 100, 1), `Du glemte å dele på eksamensvekten $${w3 / 100}$.`), w(N(need + 10, 1), 'Sett opp likningen og løs nøyaktig.')].filter((o) => !o.text.includes('-')),
        fallback: (i) => w(N(need + i + 1, 1), 'Sett opp vektet snitt og løs for $x$.'),
        explanation: [st(`$${w1 / 100}\\cdot ${s1} + ${w2 / 100}\\cdot ${s2} + ${w3 / 100}\\,x = ${Tg}$.`, 'Totalkarakteren er et vektet snitt, der hver del teller med sin vekt.'), st(`$${num((w1 * s1 + w2 * s2) / 100)} + ${w3 / 100}x = ${Tg} \\Rightarrow x = ${num(need, 1)}$.`, 'Trekk fra det kjente og del på eksamensvekten.')],
        check: () => approx((w1 * s1 + w2 * s2 + w3 * need) / 100, Tg),
      };
    },
  },
];

export { T };
