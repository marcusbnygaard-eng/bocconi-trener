import { makeRng, randomSeed, type Rng } from '../lib/rng';
import { MATH_TOPICS, templatesFor } from './registry';
import { PASSAGES } from './reading';
import type { Question, TopicId } from './types';

export interface Ref { tpl: string; seed: number }

/** Exam composition: Mathematics 24, Reading 11, Numerical 6, Critical thinking 9 */
export const SIM_LAYOUT = { math: 24, reading: 11, numerical: 6, critical: 9 } as const;
export const SIM_MINUTES = 75;
export const PRACTICE_N = 10;
export const PRACTICE_SEC_PER_Q = 90;

function readingRefs(r: Rng, n: number): Ref[] {
  const out: Ref[] = [];
  for (const p of r.shuffle([...PASSAGES])) {
    if (out.length >= n) break;
    const qs = p.questions.map((_, i) => i);
    const take = Math.min(qs.length, n - out.length);
    const chosen = take === qs.length ? qs : r.shuffle(qs).slice(0, take).sort((a, b) => a - b);
    chosen.forEach((i) => out.push({ tpl: `rc-${p.id}-${i + 1}`, seed: randomSeed() }));
  }
  return out;
}

/** Pick n templates from a topic set, spreading over topics and templates. */
function spread(r: Rng, topics: TopicId[], n: number): Ref[] {
  const out: Ref[] = [];
  const used = new Set<string>();
  let order: TopicId[] = [];
  while (out.length < n) {
    if (!order.length) order = r.shuffle([...topics]);
    const topic = order.pop()!;
    const tpls = templatesFor(topic).filter((t) => !used.has(t.id));
    const pool = tpls.length ? tpls : templatesFor(topic);
    const t = r.pick(pool);
    used.add(t.id);
    out.push({ tpl: t.id, seed: randomSeed() });
  }
  return out;
}

export function composeSimulation(seed = randomSeed()): Ref[] {
  const r = makeRng(seed);
  const math = r.shuffle(spread(r, MATH_TOPICS, SIM_LAYOUT.math));
  const reading = readingRefs(r, SIM_LAYOUT.reading);
  const numerical = r.shuffle(templatesFor('numerical').map((t) => ({ tpl: t.id, seed: randomSeed() }))).slice(0, SIM_LAYOUT.numerical);
  const ctPlan = ['ct-venn', 'ct-venn', 'ct-order', 'ct-order', 'ct-data', 'ct-data', 'ct-percent', 'ct-order-must', 'ct-order-must'];
  const critical = r.shuffle(ctPlan.map((tpl) => ({ tpl, seed: randomSeed() })));
  return [...math, ...reading, ...numerical, ...critical];
}

export type PracticeTarget = TopicId | 'mixed-math' | 'mixed-all';

export function composePractice(target: PracticeTarget, n = PRACTICE_N, seed = randomSeed()): Ref[] {
  const r = makeRng(seed);
  if (target === 'reading') return readingRefs(r, n);
  if (target === 'mixed-math') return spread(r, MATH_TOPICS, n);
  if (target === 'mixed-all') return r.shuffle([...spread(r, MATH_TOPICS, n - 4), ...spread(r, ['numerical', 'critical'], 2), ...readingRefs(r, 2)]);
  return spread(r, [target], n);
}

/** n questions cycling through a fixed template list (shuffled, as even as possible). */
export function composeFromTemplates(tpls: string[], n = PRACTICE_N, seed = randomSeed()): Ref[] {
  const r = makeRng(seed);
  const out: Ref[] = [];
  let bag: string[] = [];
  while (out.length < n) {
    if (!bag.length) bag = r.shuffle([...tpls]);
    out.push({ tpl: bag.pop()!, seed: randomSeed() });
  }
  return out;
}

/** Group consecutive questions on the same passage (for rendering it once). */
export function samePassage(a?: Question, b?: Question) {
  return !!a?.passage && !!b?.passage && a.passage.id === b.passage.id;
}
