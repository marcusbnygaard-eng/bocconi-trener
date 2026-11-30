import { num, numPlain } from '../lib/fmt';
import type { Rng } from '../lib/rng';
import { N, P, T, w } from './opt';
import { approx, sum } from './mathutil';
import type { Template } from './types';

const ENTITIES = [
  ['Italy', 'Spain', 'France', 'Germany', 'Poland', 'Austria', 'Norway'],
  ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta'],
  ['North', 'South', 'East', 'West', 'Centre'],
];
const pickN = (r: Rng, arr: string[], n: number) => r.shuffle([...arr]).slice(0, n);
const round1 = (x: number) => Math.round(x * 10) / 10;

export const numerical: Template[] = [
  {
    id: 'num-pct-change',
    topic: 'numerical',
    name: 'Percentage change from a table',
    gen(r) {
      const names = pickN(r, r.pick(ENTITIES), 5);
      const years = [2021, 2022, 2023];
      const data = names.map(() => years.map(() => r.int(12, 95) * 10));
      const i = r.int(0, 4);
      let j;
      do j = r.int(0, 4);
      while (j === i);
      const [v1, v2, v3] = data[i];
      const ans = ((v3 - v1) / v1) * 100;
      return {
        prompt: `Revenue (€ million) by ${names[0] === 'North' ? 'region' : 'company'}. By what percentage did the revenue of ${names[i]} change from 2021 to 2023? (to 1 decimal; negative = decrease)`,
        table: { caption: 'Revenue, € million', headers: ['', ...years.map(String)], rows: names.map((n, k) => [n, ...data[k]]) },
        correct: P(ans, 1),
        distractors: [w(P(((v3 - v1) / v3) * 100, 1), 'Du delte på den **nye** verdien. Prosentvis endring deler alltid på den gamle (2021).'), w(P(((v2 - v1) / v1) * 100, 1), 'Du brukte 2022 i stedet for 2023.'), w(P(((data[j][2] - data[j][0]) / data[j][0]) * 100, 1), `Feil rad: dette er ${names[j]}.`), w(P((v3 / v1) * 100, 1), 'Dette er hvor mange prosent 2023 er **av** 2021. Endringen er dette minus 100 %.'), w(P(v3 - v1, 1), 'Dette er den absolutte endringen i € millioner, ikke en prosent.')],
        fallback: (k) => P(ans + (k + 1) * 4, 1),
        explanation: [`Percentage change $= \\dfrac{\\text{new} - \\text{old}}{\\text{old}}\\cdot 100\\%$.`, `$\\dfrac{${v3} - ${v1}}{${v1}}\\cdot 100\\% \\approx ${num(ans, 1)}\\%$.`],
        check: () => Math.abs(v1 * (1 + round1(ans) / 100) - v3) <= v1 * 0.0005 + 1e-9,
      };
    },
  },
  {
    id: 'num-share',
    topic: 'numerical',
    name: 'Share of a total',
    gen(r) {
      const names = pickN(r, r.pick(ENTITIES), 5);
      const years = [2022, 2023];
      const data = names.map(() => years.map(() => r.int(5, 80) * 5));
      const i = r.int(0, 4), y = r.int(0, 1);
      const tot = sum(data.map((d) => d[y]));
      const totOther = sum(data.map((d) => d[1 - y]));
      const ans = (data[i][y] / tot) * 100;
      const j = (i + 1) % 5;
      return {
        prompt: `Units sold (thousands). What share of all units sold in ${years[y]} did ${names[i]} account for? (to 1 decimal)`,
        table: { caption: 'Units sold, thousands', headers: ['', ...years.map(String)], rows: names.map((n, k) => [n, ...data[k]]) },
        correct: P(ans, 1),
        distractors: [w(P((data[i][1 - y] / totOther) * 100, 1), 'Feil år.'), w(P((data[i][y] / (tot - data[i][y])) * 100, 1), 'Du delte på de **andre** i stedet for på totalen.'), w(P((data[i][y] / Math.max(...data.map((d) => d[y]))) * 100, 1), 'Du delte på den største verdien. Andel deler på totalen.'), w(P((data[j][y] / tot) * 100, 1), `Feil rad: dette er ${names[j]}.`), w(P(20, 1), '20 % ville stemt bare hvis alle fem var like store.')],
        fallback: (k) => P(ans + (k + 1) * 3, 1),
        explanation: [`Total in ${years[y]}: $${data.map((d) => d[y]).join(' + ')} = ${tot}$.`, `Share: $${data[i][y]} / ${tot} \\approx ${num(ans, 1)}\\%$.`],
        check: () => Math.abs((round1(ans) / 100) * tot - data[i][y]) <= tot * 0.0005 + 1e-9,
      };
    },
  },
  {
    id: 'num-bar',
    topic: 'numerical',
    name: 'Bar chart comparison',
    gen(r) {
      const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May'];
      let ex: number[], im: number[], diffs: number[];
      do {
        ex = labels.map(() => r.int(20, 90));
        im = labels.map(() => r.int(20, 90));
        diffs = ex.map((e, i) => e - im[i]);
      } while ([...diffs].sort((a, b) => b - a)[0] - [...diffs].sort((a, b) => b - a)[1] < 3 || Math.max(...diffs) <= 0);
      const chart = { kind: 'bar' as const, title: 'Exports and imports (€ million)', labels, series: [{ name: 'Exports', values: ex }, { name: 'Imports', values: im }], unit: '€m' };
      if (r.bool()) {
        const best = diffs.indexOf(Math.max(...diffs));
        return {
          prompt: `In which month did exports exceed imports by the largest amount?`,
          chart,
          correct: T(labels[best]),
          distractors: labels.filter((_, i) => i !== best).map((l) => w(T(l), `I ${l} var overskuddet ${diffs[labels.indexOf(l)]}, mindre enn i ${labels[best]}. Se på **differansen** mellom søylene, ikke høyden på én søyle.`)),
          explanation: [`Exports − imports per month: ${labels.map((l, i) => `${l}: ${diffs[i]}`).join(', ')}.`, `Largest surplus: ${labels[best]}.`],
          check: () => ex.every((e, i) => e - im[i] <= ex[best] - im[best]),
        };
      }
      const ans = sum(ex) - sum(im);
      return {
        prompt: `Over the five months, by how much did total exports differ from total imports? (exports − imports, € million)`,
        chart,
        correct: N(ans, 0),
        distractors: [w(N(-ans, 0), 'Fortegnsfeil: spørsmålet er eksport minus import.'), w(N(sum(diffs.map(Math.abs)), 0), 'Du la sammen differansene uten fortegn. Måneder med underskudd skal trekke ned.'), w(N(ex[4] - im[4], 0), 'Dette er bare mai.'), w(N(sum(ex) / 5 - sum(im) / 5, 1), 'Dette er differansen i **gjennomsnitt** per måned, ikke totalt.'), w(N(Math.max(...ex) - Math.min(...im), 0), 'Største minus minste søyle er ikke totalen.')],
        fallback: (k) => N(ans + (k + 1) * 7, 0),
        explanation: [`Total exports $= ${sum(ex)}$, total imports $= ${sum(im)}$.`, `Difference $= ${ans}$.`],
        check: () => sum(diffs) === ans,
      };
    },
  },
  {
    id: 'num-pie',
    topic: 'numerical',
    name: 'Pie chart (budget)',
    gen(r) {
      const labels = ['Staff', 'Rent', 'Marketing', 'IT', 'Other'];
      let pc: number[];
      do {
        pc = labels.slice(0, 4).map(() => r.int(2, 8) * 5);
        pc.push(100 - sum(pc));
      } while (pc[4] < 5 || new Set(pc).size < 5);
      const total = r.int(4, 40) * 50000;
      const i = r.int(0, 4);
      let j;
      do j = r.int(0, 4);
      while (j === i || pc[j] === pc[i]);
      const chart = { kind: 'pie' as const, title: `Budget allocation (total €${numPlain(total)})`, labels, series: [{ name: 'Share', values: pc }], unit: '%' };
      const euro = '\\text{ €}';
      if (r.bool()) {
        const ans = (pc[i] * total) / 100;
        return {
          prompt: `How much money is spent on ${labels[i]}?`,
          chart,
          correct: N(ans, 0, euro),
          distractors: [w(N((pc[j] * total) / 100, 0, euro), `Feil kategori: dette er ${labels[j]}.`), w(N(total / 5, 0, euro), 'Kategoriene er ikke like store. Bruk prosenten i diagrammet.'), w(N((pc[i] * total) / 1000, 0, euro), 'Du delte på 1000 i stedet for 100.'), w(N(((100 - pc[i]) * total) / 100, 0, euro), 'Dette er alt **unntatt** kategorien.'), w(N(pc[i] * 1000, 0, euro), 'Prosenten må gjelde totalbudsjettet.')],
          fallback: (k) => N(ans + (k + 1) * 5000, 0, euro),
          explanation: [`${labels[i]}: $${pc[i]}\\%$ of $${num(total)}$ $= ${num(ans)}$ €.`],
          check: () => approx(ans / total, pc[i] / 100),
        };
      }
      const ans = ((pc[i] - pc[j]) * total) / 100;
      return {
        prompt: `How much more (or less, if negative) is spent on ${labels[i]} than on ${labels[j]}?`,
        chart,
        correct: N(ans, 0, euro),
        distractors: [w(N(-ans, 0, euro), 'Fortegnsfeil.'), w(N(pc[i] - pc[j], 0, euro), 'Dette er differansen i **prosentpoeng**. Gang med totalbudsjettet.'), w(N(((pc[i] + pc[j]) * total) / 100, 0, euro), 'Du la sammen i stedet for å trekke fra.'), w(N(((pc[i] - pc[j]) * total) / 1000, 0, euro), 'Del på 100, ikke 1000.'), w(N((pc[i] / pc[j]) * 100, 0, euro), 'Forholdet mellom prosentene er ikke et beløp.')],
        fallback: (k) => N(ans + (k + 1) * 5000, 0, euro),
        explanation: [`Difference in percentage points: $${pc[i]} - ${pc[j]} = ${pc[i] - pc[j]}$.`, `$${pc[i] - pc[j]}\\%$ of $${num(total)}$ $= ${num(ans)}$ €.`],
        check: () => approx((pc[i] * total) / 100 - (pc[j] * total) / 100, ans),
      };
    },
  },
  {
    id: 'num-line',
    topic: 'numerical',
    name: 'Line chart (growth)',
    gen(r) {
      const labels = ['2018', '2019', '2020', '2021', '2022', '2023'];
      let v: number[], inc: number[];
      do {
        v = [r.int(40, 120)];
        for (let k = 1; k < 6; k++) v.push(Math.max(10, v[k - 1] + r.int(-15, 30)));
        inc = v.slice(1).map((x, k) => x - v[k]);
      } while ([...inc].sort((a, b) => b - a)[0] - [...inc].sort((a, b) => b - a)[1] < 2 || v[5] === v[0]);
      const chart = { kind: 'line' as const, title: 'Visitors (thousands)', labels, series: [{ name: 'Visitors', values: v }], unit: 'k' };
      if (r.bool()) {
        const ans = (v[5] - v[0]) / 5;
        return {
          prompt: `What was the average annual change in visitors from 2018 to 2023 (thousands per year)?`,
          chart,
          correct: N(ans, 1),
          distractors: [w(N((v[5] - v[0]) / 6, 1), 'Fra 2018 til 2023 er det 5 årlige steg, ikke 6 (tell mellomrommene, ikke årene).'), w(N(v[5] - v[0], 1), 'Dette er total endring. Del på antall år.'), w(N(sum(v) / 6, 1), 'Dette er gjennomsnittlig **nivå**, ikke endring.'), w(N(((v[5] - v[0]) / v[0]) * 100, 1), 'Dette er total prosentvis endring.'), w(N((v[5] - v[0]) / 4, 1), 'Det er 5 steg, ikke 4.')],
          fallback: (k) => N(ans + k + 1, 1),
          explanation: [`From 2018 to 2023 there are 5 yearly steps (not 6).`, `$\\dfrac{${v[5]} - ${v[0]}}{5} = ${num(ans, 1)}$.`],
          check: () => approx(sum(inc) / inc.length, ans),
        };
      }
      const best = inc.indexOf(Math.max(...inc)) + 1;
      return {
        prompt: `In which year was the increase compared with the previous year the largest?`,
        chart,
        correct: T(labels[best]),
        distractors: labels.slice(1).filter((_, k) => k + 1 !== best).map((l) => w(T(l), `Økningen i ${l} var ${inc[labels.indexOf(l) - 1]}, mindre enn i ${labels[best]}. Se på **endringen** fra året før, ikke på nivået.`)),
        explanation: [`Year-on-year changes: ${labels.slice(1).map((l, k) => `${l}: ${inc[k] >= 0 ? '+' : ''}${inc[k]}`).join(', ')}.`, `Largest: ${labels[best]}.`],
        check: () => inc.every((d) => d <= v[best] - v[best - 1]),
      };
    },
  },
  {
    id: 'num-per-capita',
    topic: 'numerical',
    name: 'Per-capita comparison',
    gen(r) {
      const names = pickN(r, ENTITIES[0], 5);
      let pop: number[], gdp: number[], pc: number[];
      do {
        pop = names.map(() => r.int(5, 85));
        gdp = pop.map((p) => Math.round(p * r.int(18, 60)));
        pc = gdp.map((g, i) => g / pop[i]);
      } while ([...pc].sort((a, b) => b - a)[0] - [...pc].sort((a, b) => b - a)[1] < 1);
      const table = { caption: 'Population and GDP', headers: ['Country', 'Population (m)', 'GDP (€ bn)'], rows: names.map((n, i) => [n, pop[i], gdp[i]]) };
      if (r.bool()) {
        const best = pc.indexOf(Math.max(...pc));
        return {
          prompt: `Which country has the highest GDP per person?`,
          table,
          correct: T(names[best]),
          distractors: names.filter((_, i) => i !== best).map((nm) => w(T(nm), `${nm} har BNP per person ${num(pc[names.indexOf(nm)], 1)} tusen €, lavere enn ${names[best]}. Størst BNP er ikke det samme som størst BNP **per person**.`)),
          explanation: [`GDP per person (€ thousand) $=$ GDP / population: ${names.map((n, i) => `${n} ${num(pc[i], 1)}`).join(', ')}.`, `The largest GDP is not necessarily the largest per person.`],
          check: () => names.every((_, i) => gdp[i] * pop[best] <= gdp[best] * pop[i]),
        };
      }
      const i = r.int(0, 4);
      const ans = pc[i] * 1000;
      const euro = '\\text{ €}';
      return {
        prompt: `What is the GDP per person of ${names[i]} (to the nearest euro)?`,
        table,
        correct: N(ans, 0, euro),
        distractors: [w(N(pc[i], 0, euro), 'Enhetsfeil: € milliarder delt på millioner personer gir **tusen** euro per person.'), w(N(pc[i] * 100, 0, euro), 'Gang med 1000 (milliard/million = 1000), ikke 100.'), w(N(pc[i] * 10000, 0, euro), 'Gang med 1000, ikke 10 000.'), w(N(pc[(i + 1) % 5] * 1000, 0, euro), 'Feil land.'), w(N((pop[i] / gdp[i]) * 1000, 0, euro), 'Brøken er snudd: BNP **per** person er BNP delt på befolkning.')],
        fallback: (k) => N(ans + (k + 1) * 1000, 0, euro),
        explanation: [`Units: € billion / million people $=$ € thousand per person.`, `$${gdp[i]} / ${pop[i]} \\approx ${num(pc[i], 3)}$ thousand $\\approx ${num(ans, 0)}$ €.`],
        check: () => approx((gdp[i] * 1e9) / (pop[i] * 1e6), ans),
      };
    },
  },
];
