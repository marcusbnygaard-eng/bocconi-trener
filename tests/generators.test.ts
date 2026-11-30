import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { ALL_TEMPLATES, MATH_TOPICS, generateQuestion, templatesFor } from '../src/engine/registry';

const RUNS = 1000;
const KATEX_RUNS = 60;

function mathSegments(s: string): string[] {
  const out: string[] = [];
  const re = /\$([^$]+)\$/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) out.push(m[1]);
  return out;
}

describe('template coverage', () => {
  it('has at least 40 math templates spread over all math topics', () => {
    const mathCount = ALL_TEMPLATES.filter((t) => MATH_TOPICS.includes(t.topic)).length;
    expect(mathCount).toBeGreaterThanOrEqual(40);
    for (const topic of MATH_TOPICS) expect(templatesFor(topic).length, topic).toBeGreaterThanOrEqual(2);
  });
  it('has unique template ids', () => {
    expect(new Set(ALL_TEMPLATES.map((t) => t.id)).size).toBe(ALL_TEMPLATES.length);
  });
});

describe.each(ALL_TEMPLATES.map((t) => [t.id, t] as const))('%s', (id, t) => {
  it(`${RUNS} runs: correct key, distinct options, no distractor equal to answer`, () => {
    for (let seed = 1; seed <= RUNS; seed++) {
      const q = generateQuestion(id, seed * 7919 + 13);
      const ctx = `${id} seed=${q.seed}`;
      const n = q.options.length;
      if (t.topic === 'critical') expect([3, 5], ctx).toContain(n);
      else expect(n, ctx).toBe(5);
      expect(q.correct, ctx).toBeGreaterThanOrEqual(0);
      expect(q.correct, ctx).toBeLessThan(n);
      // all options distinct (text and value key)
      expect(new Set(q.options).size, ctx + ' texts ' + q.options.join(' | ')).toBe(n);
      expect(new Set(q.optionKeys).size, ctx + ' keys ' + q.optionKeys.join(' | ')).toBe(n);
      // no distractor equal to correct answer
      q.optionKeys.forEach((k, i) => {
        if (i !== q.correct) expect(k, ctx).not.toBe(q.optionKeys[q.correct]);
      });
      // answer key independently verified
      expect(q.check(), ctx + ' check() failed: ' + q.prompt + ' => ' + q.options[q.correct]).toBe(true);
      const all = [q.prompt, ...q.options, ...q.explanation].join(' ');
      expect(all, ctx).not.toMatch(/NaN|undefined|Infinity|\[object|—\d/);
      expect(q.explanation.length, ctx).toBeGreaterThan(0);
    }
  });
  it(`renders all math with KaTeX (${KATEX_RUNS} runs)`, () => {
    for (let seed = 1; seed <= KATEX_RUNS; seed++) {
      const q = generateQuestion(id, seed * 104729 + 3);
      for (const s of [q.prompt, ...q.options, ...q.explanation]) {
        for (const seg of mathSegments(s)) {
          expect(() => katex.renderToString(seg, { throwOnError: true }), `${id}: ${seg}`).not.toThrow();
        }
        expect((s.match(/\$/g) || []).length % 2, `${id}: unbalanced $ in ${s}`).toBe(0);
      }
    }
  });
});
