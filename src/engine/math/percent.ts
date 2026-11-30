import { num, numPlain } from '../../lib/fmt';
import { N, P } from '../opt';
import { approx } from '../mathutil';
import type { Template } from '../types';

export const percent: Template[] = [
  {
    id: 'pct-successive',
    topic: 'percent',
    name: 'Successive percentage changes',
    gen(r) {
      const a = r.pick([10, 20, 25, 30, 40, 50]), b = r.pick([10, 20, 25, 30, 40, 50]);
      const s1 = r.sign(), s2 = -s1 as 1 | -1;
      const net = ((1 + (s1 * a) / 100) * (1 + (s2 * b) / 100) - 1) * 100;
      const w = (s: number) => (s > 0 ? 'increases' : 'decreases');
      return {
        prompt: `A price ${w(s1)} by ${a}% and then ${w(s2)} by ${b}%. What is the overall percentage change? (negative = decrease)`,
        correct: P(net, 2),
        distractors: [P(s1 * a + s2 * b, 2), P(s1 * a + s2 * b - (s1 * s2 * a * b) / 100, 2), P(-net, 2), P(a + b, 2), P(net + 10, 2)],
        fallback: (i) => P(net + (i + 1) * 5, 2),
        explanation: [
          `Multiply the factors: $${num(1 + (s1 * a) / 100)}\\cdot ${num(1 + (s2 * b) / 100)} = ${num(1 + net / 100, 4)}$.`,
          `Change: $${num(1 + net / 100, 4)} - 1 = ${num(net / 100, 4)} = ${num(net, 2)}\\%$. Percentages do not simply add.`,
        ],
        check: () => {
          let p = 100;
          p *= 1 + (s1 * a) / 100;
          p *= 1 + (s2 * b) / 100;
          return approx(p - 100, net);
        },
      };
    },
  },
  {
    id: 'pct-reverse',
    topic: 'percent',
    name: 'Reverse percentage',
    gen(r) {
      const p = r.pick([10, 20, 25, 40, 50, 60, 15, 30]);
      const up = r.bool(0.4);
      const orig = r.int(4, 40) * 20;
      const X = (orig * (100 + (up ? p : -p))) / 100;
      return {
        prompt: up ? `After a ${p}% price increase, a jacket costs €${numPlain(X)}. What did it cost before the increase?` : `After a ${p}% discount, a jacket costs €${numPlain(X)}. What was the original price?`,
        correct: N(orig, 2, '\\text{ €}'),
        distractors: [N((X * (100 - (up ? p : -p))) / 100, 2, '\\text{ €}'), N(up ? X - p : X + p, 2, '\\text{ €}'), N(X / (1 - (up ? p : -p) / 100), 2, '\\text{ €}'), N(up ? X - (orig * p) / 200 : X + (X * p) / 200, 2, '\\text{ €}'), N(X, 2, '\\text{ €}')],
        explanation: [
          `The new price is $${up ? 100 + p : 100 - p}\\%$ of the original: $${num((100 + (up ? p : -p)) / 100)}\\cdot x = ${num(X)}$.`,
          `$x = ${num(X)} / ${num((100 + (up ? p : -p)) / 100)} = ${num(orig)}$. (Taking ${p}% of the new price is the classic mistake.)`,
        ],
        check: () => approx((orig * (100 + (up ? p : -p))) / 100, X),
      };
    },
  },
  {
    id: 'pct-points',
    topic: 'percent',
    name: 'Percent vs percentage points',
    gen(r) {
      let a, b;
      do [a, b] = [r.int(2, 30), r.int(2, 40)];
      while (a === b || Math.abs(b - a) < 2);
      const askPct = r.bool();
      const pp = b - a, rel = ((b - a) / a) * 100;
      return {
        prompt: `An interest rate changes from ${a}% to ${b}%. By how much has it changed in ${askPct ? 'percent (relative change)' : 'percentage points'}?`,
        correct: askPct ? P(rel, 2) : N(pp, 2, '\\text{ p.p.}'),
        distractors: askPct
          ? [P(pp, 2), P(((b - a) / b) * 100, 2), P((b / a) * 100, 2), P(-rel, 2), P(rel / 100, 2)]
          : [N(rel, 2, '\\text{ p.p.}'), N(-pp, 2, '\\text{ p.p.}'), N(((b - a) / b) * 100, 2, '\\text{ p.p.}'), N(b + a, 2, '\\text{ p.p.}'), N(pp / 100, 2, '\\text{ p.p.}')],
        explanation: [`Percentage points: simple difference $${b} - ${a} = ${pp}$.`, `Percent change: $\\dfrac{${b} - ${a}}{${a}}\\cdot 100\\% \\approx ${num(rel)}\\%$ (relative to the old value).`],
        check: () => approx(a * (1 + rel / 100), b) && a + pp === b,
      };
    },
  },
  {
    id: 'unit-conversion',
    topic: 'percent',
    name: 'Unit conversion',
    gen(r) {
      const v = r.int(0, 3);
      if (v === 0) {
        const ms = r.int(2, 40) * 5;
        const kmh = ms * 3.6;
        const toMs = r.bool();
        return toMs
          ? { prompt: `Convert $${num(kmh)}$ km/h to m/s.`, correct: N(ms, 2, '\\text{ m/s}'), distractors: [N(kmh * 3.6, 2, '\\text{ m/s}'), N(kmh / 60, 2, '\\text{ m/s}'), N(kmh / 1000 * 60, 2, '\\text{ m/s}'), N(kmh / 36, 2, '\\text{ m/s}'), N(kmh * 1000 / 60, 2, '\\text{ m/s}')], explanation: [`$1\\text{ km/h} = \\dfrac{1000\\text{ m}}{3600\\text{ s}} = \\dfrac{1}{3.6}$ m/s.`, `$${num(kmh)} / 3.6 = ${ms}$ m/s.`], check: () => approx((kmh * 1000) / 3600, ms) }
          : { prompt: `Convert $${ms}$ m/s to km/h.`, correct: N(kmh, 2, '\\text{ km/h}'), distractors: [N(ms / 3.6, 2, '\\text{ km/h}'), N(ms * 60, 2, '\\text{ km/h}'), N(ms * 36, 2, '\\text{ km/h}'), N((ms * 60) / 1000, 2, '\\text{ km/h}'), N(ms * 3600, 2, '\\text{ km/h}')], explanation: [`Multiply by $3.6$: $${ms}\\cdot 3.6 = ${num(kmh)}$ km/h.`], check: () => approx((ms / 1000) * 3600, kmh) };
      }
      if (v === 1) {
        const m2 = r.int(2, 90) / 10;
        const cm2 = m2 * 10000;
        return { prompt: `How many cm² are there in $${num(m2)}$ m²?`, correct: N(cm2, 2, '\\text{ cm}^2'), distractors: [N(m2 * 100, 2, '\\text{ cm}^2'), N(m2 * 1000, 2, '\\text{ cm}^2'), N(m2 * 1000000, 2, '\\text{ cm}^2'), N(m2 * 200, 2, '\\text{ cm}^2'), N(m2 / 100, 2, '\\text{ cm}^2')], explanation: [`$1\\text{ m} = 100\\text{ cm}$, so $1\\text{ m}^2 = 100^2 = 10{,}000\\text{ cm}^2$.`, `$${num(m2)}\\cdot 10{,}000 = ${num(cm2)}$.`], check: () => approx(m2 * 100 * 100, cm2) };
      }
      if (v === 2) {
        const L = r.int(2, 80) / 4;
        const cm3 = L * 1000;
        const m3 = L / 1000;
        const ask3 = r.bool();
        return ask3
          ? { prompt: `How many cm³ are there in $${num(L)}$ litres?`, correct: N(cm3, 2, '\\text{ cm}^3'), distractors: [N(L * 100, 2, '\\text{ cm}^3'), N(L * 10, 2, '\\text{ cm}^3'), N(L * 1000000, 2, '\\text{ cm}^3'), N(L / 1000, 4, '\\text{ cm}^3'), N(L * 10000, 2, '\\text{ cm}^3')], explanation: [`$1\\text{ L} = 1\\text{ dm}^3 = 1000\\text{ cm}^3$.`, `$${num(L)}\\cdot 1000 = ${num(cm3)}$.`], check: () => approx(L * 10 ** 3, cm3) }
          : { prompt: `How many m³ are there in $${num(L)}$ litres?`, correct: N(m3, 5, '\\text{ m}^3'), distractors: [N(L / 100, 5, '\\text{ m}^3'), N(L * 1000, 5, '\\text{ m}^3'), N(L / 10, 5, '\\text{ m}^3'), N(L / 1000000, 7, '\\text{ m}^3'), N(L / 10000, 5, '\\text{ m}^3')], explanation: [`$1\\text{ m}^3 = 1000$ L.`, `$${num(L)} / 1000 = ${num(m3, 5)}$ m³.`], check: () => approx((L * 1000) / 100 ** 3, m3) };
      }
      const minutes = r.int(10, 230);
      const hours = minutes / 60;
      return {
        prompt: `A trip takes ${minutes} minutes. How many hours is that (to 2 decimals)?`,
        correct: N(hours, 2, '\\text{ h}'),
        distractors: [N(Math.floor(minutes / 60) + (minutes % 60) / 100, 2, '\\text{ h}'), N(minutes / 100, 2, '\\text{ h}'), N(minutes / 3600, 4, '\\text{ h}'), N(hours + 0.1, 2, '\\text{ h}'), N(minutes * 60, 0, '\\text{ h}')],
        explanation: [`Divide by 60: $${minutes}/60 \\approx ${num(hours)}$ h. (${Math.floor(minutes / 60)} h ${minutes % 60} min is not ${Math.floor(minutes / 60)}.${String(minutes % 60).padStart(2, '0')} h!)`],
        check: () => approx(hours * 3600, minutes * 60),
      };
    },
  },
  {
    id: 'pct-relative',
    topic: 'percent',
    name: '"More than" vs "less than"',
    gen(r) {
      const p = r.pick([20, 25, 50, 60, 100, 150, 300, 400, 10, 40]);
      const name = r.pick([['Anna', 'Ben'], ['Firm A', 'Firm B'], ['Milan', 'Turin']] as const);
      const ans = (p / (100 + p)) * 100;
      return {
        prompt: `${name[0]}'s income is ${p}% higher than ${name[1]}'s. By what percentage is ${name[1]}'s income lower than ${name[0]}'s?`,
        correct: P(ans, 2),
        distractors: [P(p, 2), P((p / (100 - p === 0 ? 1 : 100 - p)) * 100, 2), P(100 - p > 0 ? 100 - p : p / 2, 2), P(100 / (100 + p) * 100, 2), P(p / 2, 2)],
        fallback: (i) => P(ans + (i + 1) * 3, 2),
        explanation: [`Let ${name[1]} $= 100$. Then ${name[0]} $= ${100 + p}$.`, `${name[1]} is lower by $\\dfrac{${p}}{${100 + p}}\\cdot 100\\% \\approx ${num(ans)}\\%$ — the base is now ${name[0]}'s income.`],
        check: () => approx(((100 + p - 100) / (100 + p)) * 100, ans),
      };
    },
  },
  {
    id: 'pct-compound',
    topic: 'percent',
    name: 'Compound interest',
    gen(r) {
      const Cap = r.int(2, 50) * 100, rate = r.pick([5, 10, 20, 4, 2]), n = r.int(2, 3);
      const ans = Cap * (1 + rate / 100) ** n;
      return {
        prompt: `€${numPlain(Cap)} is invested at ${rate}% annual interest, compounded yearly. What is the value after ${n} years?`,
        correct: N(ans, 2, '\\text{ €}'),
        distractors: [N(Cap * (1 + (n * rate) / 100), 2, '\\text{ €}'), N(ans - Cap, 2, '\\text{ €}'), N(Cap * (1 + (rate / 100) ** n), 2, '\\text{ €}'), N(Cap * (1 + rate / 100) ** (n + 1), 2, '\\text{ €}'), N((Cap * rate * n) / 100, 2, '\\text{ €}')],
        explanation: [`Each year multiplies by $${num(1 + rate / 100)}$: $${num(Cap)}\\cdot ${num(1 + rate / 100)}^{${n}} = ${num(ans)}$.`, `Simple interest would give only $${num(Cap * (1 + (n * rate) / 100))}$.`],
        check: () => {
          let v = Cap;
          for (let i = 0; i < n; i++) v += (v * rate) / 100;
          return approx(v, ans);
        },
      };
    },
  },
];
