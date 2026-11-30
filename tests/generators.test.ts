import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ALL_TEMPLATES, MATH_TOPICS, generateQuestion, levelsOf, templatesFor } from '../src/engine/registry';
import { GENERIC_WHY } from '../src/engine/opt';
import type { Level } from '../src/engine/types';

const RUNS = 1000;
const KATEX_RUNS = 40;

function mathSegments(s: string): string[] {
  return [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
}

describe('template coverage', () => {
  it('has at least 40 math templates spread over all math topics', () => {
    const mathCount = ALL_TEMPLATES.filter((t) => MATH_TOPICS.includes(t.topic)).length;
    expect(mathCount).toBeGreaterThanOrEqual(40);
    for (const topic of MATH_TOPICS) expect(templatesFor(topic).length, topic).toBeGreaterThanOrEqual(2);
  });
  it('every math topic offers all three difficulty levels', () => {
    for (const topic of MATH_TOPICS) {
      const lv = new Set(templatesFor(topic).flatMap(levelsOf));
      expect([...lv].sort(), topic).toEqual([1, 2, 3]);
    }
  });
  it('has unique template ids', () => {
    expect(new Set(ALL_TEMPLATES.map((t) => t.id)).size).toBe(ALL_TEMPLATES.length);
  });
});

const cases = ALL_TEMPLATES.flatMap((t) => levelsOf(t).map((l) => [`${t.id} (nivå ${l})`, t, l] as const));

describe.each(cases)('%s', (_name, t, level) => {
  const isMath = MATH_TOPICS.includes(t.topic);
  it(`${RUNS} runs: verified answer key, 5 distinct options, no distractor equal to the answer, explained`, () => {
    let generic = 0, wrongOpts = 0;
    for (let seed = 1; seed <= RUNS; seed++) {
      const q = generateQuestion(t.id, seed * 7919 + 13, level as Level);
      const ctx = `${t.id}/L${level} seed=${q.seed}`;
      expect(q.level, ctx).toBe(level);
      const n = q.options.length;
      if (t.topic === 'critical') expect([3, 5], ctx).toContain(n);
      else expect(n, ctx).toBe(5);
      expect(q.correct, ctx).toBeGreaterThanOrEqual(0);
      expect(q.correct, ctx).toBeLessThan(n);
      expect(new Set(q.options).size, ctx + ' texts ' + q.options.join(' | ')).toBe(n);
      expect(new Set(q.optionKeys).size, ctx + ' keys ' + q.optionKeys.join(' | ')).toBe(n);
      q.optionKeys.forEach((k, i) => {
        if (i !== q.correct) expect(k, ctx).not.toBe(q.optionKeys[q.correct]);
      });
      expect(q.check(), ctx + ' check() failed: ' + q.prompt + ' => ' + q.options[q.correct]).toBe(true);
      const all = [q.prompt, ...q.options, ...q.explanation.flatMap((s) => [s.s, s.why ?? '']), ...q.optionWhy.map((x) => x ?? '')].join(' ');
      expect(all, ctx).not.toMatch(/NaN|undefined|Infinity|\[object|—\d/);
      expect(q.explanation.length, ctx).toBeGreaterThan(0);
      // every wrong option explains why it is wrong
      q.optionWhy.forEach((wy, i) => {
        if (i === q.correct) return;
        expect(wy, ctx + ' missing why for ' + q.options[i]).toBeTruthy();
        wrongOpts++;
        if (wy === GENERIC_WHY) generic++;
      });
      if (isMath) expect(q.explanation.some((s) => s.why), ctx + ' no step has a "why"').toBe(true);
    }
    // specific (non-generic) explanations for at least 85 % of wrong options
    if (isMath) expect(generic / wrongOpts, `${t.id}/L${level} generic why share`).toBeLessThan(0.15);
  });
  it(`renders all math with KaTeX (${KATEX_RUNS} runs)`, () => {
    for (let seed = 1; seed <= KATEX_RUNS; seed++) {
      const q = generateQuestion(t.id, seed * 104729 + 3, level as Level);
      const texts = [q.prompt, ...q.options, ...q.explanation.flatMap((s) => [s.s, s.why ?? '']), ...q.optionWhy.map((x) => x ?? '')];
      for (const s of texts) {
        for (const seg of mathSegments(s)) {
          expect(() => katex.renderToString(seg, { throwOnError: true }), `${t.id}: ${seg}`).not.toThrow();
        }
        expect((s.match(/\$/g) || []).length % 2, `${t.id}: unbalanced $ in ${s}`).toBe(0);
      }
    }
  });
});
