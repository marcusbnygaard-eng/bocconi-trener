import { makeRng, randomSeed, type Rng } from '../lib/rng';
import { MATH_TOPICS, getTemplate, levelsOf, templatesFor } from './registry';
import { PASSAGES } from './reading';
import type { Level, Question, TopicId } from './types';

export interface Ref { tpl: string; seed: number; level?: Level }

/** Exam composition: Mathematics 24, Reading 11, Numerical 6, Critical thinking 9 */
export const SIM_LAYOUT = { math: 24, reading: 11, numerical: 6, critical: 9 } as const;
export const SIM_MINUTES = 75;
export const PRACTICE_N = 10;
export const PRACTICE_SEC_PER_Q = 90;
/** Difficulty mix in the simulation: the real test mixes easy, typical and hard questions. */
export const SIM_LEVEL_WEIGHTS: [Level, number][] = [[1, 0.2], [2, 0.6], [3, 0.2]];

function readingPassages(r: Rng, n: number): Ref[][] {
  const blocks: Ref[][] = [];
  let count = 0;
  for (const p of r.shuffle([...PASSAGES])) {
    if (count >= n) break;
    const qs = p.questions.map((_, i) => i);
    const take = Math.min(qs.length, n - count);
    const chosen = take === qs.length ? qs : r.shuffle(qs).slice(0, take).sort((a, b) => a - b);
    blocks.push(chosen.map((i) => ({ tpl: `rc-${p.id}-${i + 1}`, seed: randomSeed() })));
    count += chosen.length;
  }
  return blocks;
}

function pickLevel(r: Rng): Level {
  const x = r.next();
  let acc = 0;
  for (const [l, wgt] of SIM_LEVEL_WEIGHTS) {
    acc += wgt;
    if (x < acc) return l;
  }
  return 2;
}

/** Pick n templates from a topic set, spreading over topics and templates. */
function spread(r: Rng, topics: TopicId[], n: number, level?: Level): Ref[] {
  const out: Ref[] = [];
  const used = new Set<string>();
  let order: TopicId[] = [];
  while (out.length < n) {
    if (!order.length) order = r.shuffle([...topics]);
    const topic = order.pop()!;
    const all = templatesFor(topic);
    const fitting = level ? all.filter((t) => levelsOf(t).includes(level)) : all;
    const base = fitting.length ? fitting : all;
    const fresh = base.filter((t) => !used.has(t.id));
    const t = r.pick(fresh.length ? fresh : base);
    used.add(t.id);
    out.push({ tpl: t.id, seed: randomSeed(), level });
  }
  return out;
}

/** Full simulation: questions mixed by topic and difficulty; a reading passage stays together. */
export function composeSimulation(seed = randomSeed()): Ref[] {
  const r = makeRng(seed);
  const math = spread(r, MATH_TOPICS, SIM_LAYOUT.math).map((x) => ({ ...x, level: pickLevel(r) }));
  const numerical = r.shuffle(templatesFor('numerical').map((t) => ({ tpl: t.id, seed: randomSeed() }))).slice(0, SIM_LAYOUT.numerical);
  const ctPlan = ['ct-venn', 'ct-venn', 'ct-order', 'ct-order', 'ct-data', 'ct-data', 'ct-percent', 'ct-order-must', 'ct-order-must'];
  const critical = ctPlan.map((tpl) => ({ tpl, seed: randomSeed() }));
  const blocks: Ref[][] = [...math, ...numerical, ...critical].map((x) => [x]);
  blocks.push(...readingPassages(r, SIM_LAYOUT.reading));
  return r.shuffle(blocks).flat();
}

export type PracticeTarget = TopicId | 'mixed-math' | 'mixed-all';

export function composePractice(target: PracticeTarget, level?: Level, n = PRACTICE_N, seed = randomSeed()): Ref[] {
  const r = makeRng(seed);
  if (target === 'reading') return readingPassages(r, n).flat();
  if (target === 'mixed-math') return spread(r, MATH_TOPICS, n).map((x) => ({ ...x, level: level ?? pickLevel(r) }));
  if (target === 'mixed-all') return r.shuffle([...spread(r, MATH_TOPICS, n - 4).map((x) => ({ ...x, level: pickLevel(r) })), ...spread(r, ['numerical', 'critical'], 2), ...readingPassages(r, 2).flat()]);
  return spread(r, [target], n, level);
}

/** n questions cycling through a template list at a given level (templates supporting that level first). */
export function composeFromTemplates(tpls: string[], n = PRACTICE_N, level?: Level, seed = randomSeed()): Ref[] {
  const r = makeRng(seed);
  const fitting = level ? tpls.filter((t) => levelsOf(getTemplate(t)!).includes(level)) : tpls;
  const pool = fitting.length >= 3 ? fitting : tpls;
  const out: Ref[] = [];
  let bag: string[] = [];
  while (out.length < n) {
    if (!bag.length) bag = r.shuffle([...pool]);
    out.push({ tpl: bag.pop()!, seed: randomSeed(), level });
  }
  return out;
}

/** Group consecutive questions on the same passage (for rendering it once). */
export function samePassage(a?: Question, b?: Question) {
  return !!a?.passage && !!b?.passage && a.passage.id === b.passage.id;
}
