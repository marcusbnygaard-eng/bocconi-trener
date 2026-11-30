import { Frac } from '../lib/frac';
import { num } from '../lib/fmt';
import type { Rng } from '../lib/rng';
import type { Draft, Opt, Step } from './types';

const nk = (v: number) => {
  const r = Math.round(v * 1e6) / 1e6;
  return 'n:' + (Object.is(r, -0) ? 0 : r);
};

/** numeric option (rendered with num()) */
export const N = (v: number, dp = 2, suffix = ''): Opt => ({ text: `$${num(v, dp)}${suffix}$`, key: nk(Math.round(v * 10 ** dp) / 10 ** dp) });
/** percent option */
export const P = (v: number, dp = 1): Opt => N(v, dp, '\\%');
/** fraction option */
export const F = (f: Frac, suffix = ''): Opt => ({ text: `$${f.tex()}${suffix}$`, key: nk(f.value) });
/** math option with a known numeric value */
export const X = (tex: string, value: number): Opt => ({ text: `$${tex}$`, key: nk(value) });
/** plain text option */
export const T = (text: string): Opt => ({ text, key: 't:' + text.toLowerCase().replace(/\s+/g, ' ').trim() });
/** math text option compared literally */
export const L = (tex: string): Opt => ({ text: `$${tex}$`, key: 'l:' + tex.replace(/\s+/g, '') });

const SAMPLES = [0.3719, 1.6183, -2.2361, 3.1416];
/** expression in x, compared by evaluating at sample points */
export const E = (tex: string, f: (x: number) => number): Opt => ({
  text: `$${tex}$`,
  key:
    'e:' +
    SAMPLES.map((x) => {
      const v = f(x);
      return Number.isFinite(v) ? Math.round(v * 1e6) / 1e6 : 'inf';
    }).join(','),
});

/** set of numbers, compared as sorted values */
export const S = (tex: string, vals: number[]): Opt => ({
  text: `$${tex}$`,
  key: 's:' + [...new Set(vals.map((v) => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b).join(','),
});

const GRID: number[] = [];
for (let x = -40; x <= 60; x += 0.5) GRID.push(x);
/** solution set given by a predicate, compared on a half-integer grid */
export const I = (tex: string, pred: (x: number) => boolean): Opt => ({
  text: `$${tex}$`,
  key: 'i:' + GRID.map((x) => (pred(x) ? '1' : '0')).join(''),
});
export const gridPoints = GRID;

/** attach a Norwegian "why this is wrong" note to an option */
export const w = (o: Opt, why: string): Opt => ({ ...o, why });
export const GENERIC_WHY = 'Dette alternativet kommer ikke fra en typisk tankefeil. Det er bare et tall i nærheten av riktig svar. Følg løsningen over steg for steg.';

/** Turn a draft into shuffled options. Throws if fewer than 5 distinct options. */
export function buildOptions(d: Draft, rng: Rng): { options: string[]; keys: string[]; correct: number; whys: (string | undefined)[] } {
  if (d.fixed) {
    return { options: d.fixed.options, keys: d.fixed.options.map((o) => 't:' + o), correct: d.fixed.correct, whys: d.fixed.options.map((_, i) => (i === d.fixed!.correct ? undefined : d.fixed!.whys?.[i])) };
  }
  if (!d.correct || !d.distractors) throw new Error('Draft missing correct/distractors');
  const chosen: Opt[] = [];
  const seen = new Set([d.correct.key]);
  const texts = new Set([d.correct.text]);
  const tryAdd = (o: Opt) => {
    if (chosen.length >= 4 || seen.has(o.key) || texts.has(o.text) || o.text.includes('NaN') || o.text.includes('Infinity')) return;
    seen.add(o.key);
    texts.add(o.text);
    chosen.push(o);
  };
  d.distractors.forEach(tryAdd);
  for (let i = 0; chosen.length < 4 && i < 60; i++) {
    if (d.fallback) tryAdd(d.fallback(i));
    else tryAdd(numericFallback(d.correct, i));
  }
  if (chosen.length < 4) throw new Error('Could not build 4 distinct distractors for: ' + d.prompt);
  const all = [d.correct, ...chosen];
  const order = rng.shuffle([0, 1, 2, 3, 4]);
  return { options: order.map((i) => all[i].text), keys: order.map((i) => all[i].key), correct: order.indexOf(0), whys: order.map((i) => (i === 0 ? undefined : all[i].why ?? GENERIC_WHY)) };
}

const OFFS = [1, -1, 2, -2, 3, -3, 5, -5, 10, -10, 4, -4];
function numericFallback(c: Opt, i: number): Opt {
  if (!c.key.startsWith('n:')) return T('—' + i);
  const v = Number(c.key.slice(2));
  const off = OFFS[i % OFFS.length] * (1 + Math.floor(i / OFFS.length));
  const fm = /^\$(-?)\\frac\{(\d+)\}\{(\d+)\}\$$/.exec(c.text);
  if (fm) {
    const f = new Frac((fm[1] ? -1 : 1) * Number(fm[2]), Number(fm[3]));
    const g = new Frac(f.n + off, f.d);
    return g.d === 1 && g.n === 0 ? F(new Frac(f.n + 2 * off + 1, f.d)) : F(g);
  }
  if (Number.isInteger(v)) {
    const scale = Math.abs(v) >= 100 ? 10 ** (Math.floor(Math.log10(Math.abs(v))) - 1) : 1;
    return N(v + off * scale);
  }
  return N(Math.round((v + off * Math.max(0.1, Math.abs(v) * 0.1)) * 100) / 100);
}

/** solution step with the reason for taking it */
export const st = (s: string, why?: string): Step => (why ? { s, why } : { s });
