import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { LESSONS, LESSON_META, learnTarget, lessonTemplates, masteryOf } from '../src/learn';
import { generateQuestion, getTemplate, templatesFor } from '../src/engine/registry';
import type { Attempt } from '../src/lib/storage';

const segs = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
function renders(s: string, ctx: string) {
  expect((s.match(/\$/g) || []).length % 2, `${ctx}: unbalanced $ in "${s}"`).toBe(0);
  for (const seg of segs(s)) expect(() => katex.renderToString(seg, { throwOnError: true }), `${ctx}: ${seg}`).not.toThrow();
}

describe('learning path', () => {
  it('has 13 lessons in the planned order', () => {
    expect(LESSON_META.map((m) => m.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    expect(LESSON_META[0].title).toMatch(/prosent/i);
    expect(LESSON_META[12].title).toMatch(/Trigonometri/);
  });
  it('lessons 1–4 cover every percent/word/algebra/equations template exactly once', () => {
    const covered = LESSONS.flatMap((l) => l.concepts.flatMap((c) => c.tpls));
    const expected = (['percent', 'word', 'algebra', 'equations'] as const).flatMap((t) => templatesFor(t).map((x) => x.id));
    expect([...covered].sort()).toEqual([...expected].sort());
    expect(new Set(covered).size).toBe(covered.length);
  });
  it('maps every covered template to its lesson ("Lær dette")', () => {
    for (const l of LESSONS) for (const c of l.concepts) for (const t of c.tpls) expect(learnTarget(t)?.concept.id).toBe(c.id);
    expect(learnTarget('trig-exact')).toBeUndefined();
  });
  it('unbuilt lessons still have templates for mastery', () => {
    for (const m of LESSON_META) expect(lessonTemplates(m.id).length, m.id).toBeGreaterThan(0);
  });
});

describe.each(LESSONS.map((l) => [l.id, l] as const))('lesson %s', (id, l) => {
  it('has the required structure', () => {
    expect(l.concepts.length).toBeGreaterThanOrEqual(3);
    expect(l.formulas.length).toBeGreaterThanOrEqual(5);
    expect(l.examples.map((e) => e.level)).toEqual(['Lett', 'Middels', 'Testnivå']);
    expect(l.traps.length).toBeGreaterThanOrEqual(3);
    expect(l.speed.length).toBeGreaterThanOrEqual(2);
    expect(l.check).toHaveLength(5);
    const ids = l.concepts.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const f of l.formulas) expect(ids, `formula ${f.no}`).toContain(f.c);
    for (const t of l.traps) if (t.c) expect(ids, `trap ${t.title}`).toContain(t.c);
    const own = new Set(l.concepts.flatMap((c) => c.tpls));
    for (const t of [...l.check, ...l.examples.map((e) => e.tpl)]) {
      expect(getTemplate(t), t).toBeDefined();
      expect(own.has(t), `${t} belongs to this lesson`).toBe(true);
    }
  });
  it('every formula is numerically correct', () => {
    for (const f of l.formulas) for (let k = 0; k < 5; k++) expect(f.verify(), `${id}: ${f.no}`).toBe(true);
  });
  it('all text renders with KaTeX', () => {
    renders(l.intro, `${id} intro`);
    for (const c of l.concepts) [c.title, c.gist, ...c.body].forEach((s) => renders(s, `${id}/${c.id}`));
    for (const f of l.formulas) {
      renders(f.en, `${id} formula en`);
      expect(() => katex.renderToString(`\\displaystyle ${f.tex}`, { throwOnError: true }), `${id}: ${f.tex}`).not.toThrow();
    }
    for (const t of [...l.traps, ...l.speed]) [t.title, t.text].forEach((s) => renders(s, `${id} tip`));
    for (const e of l.examples) renders(e.method, `${id} example`);
  });
  it('worked examples: 1000 generated variants each have a verified answer key and 5 distinct options', () => {
    for (const e of l.examples) {
      for (let seed = 1; seed <= 1000; seed++) {
        const q = generateQuestion(e.tpl, seed * 31 + 7);
        expect(q.check(), `${e.tpl} seed ${q.seed}`).toBe(true);
        expect(new Set(q.optionKeys).size).toBe(q.options.length);
        expect(q.explanation.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('mastery levels', () => {
  const mk = (tpl: string, res: 1 | -1, n: number): Attempt[] => Array.from({ length: n }, (_, i) => ({ t: i, tpl, topic: 'percent', res, ms: 1000, mode: 'practice' }));
  it('goes ikke startet → lært → øvd → sitter', () => {
    expect(masteryOf('l1', [], {}).level).toBe('ikke startet');
    expect(masteryOf('l1', [], { l1: { passed: true, best: 4, at: 0 } }).level).toBe('lært');
    expect(masteryOf('l1', [...mk('pct-reverse', 1, 5), ...mk('pct-points', -1, 5)], {}).level).toBe('øvd');
    expect(masteryOf('l1', [...mk('pct-reverse', -1, 5), ...mk('pct-points', 1, 15)], {}).level).toBe('sitter');
    expect(masteryOf('l1', [...mk('pct-points', 1, 14), ...mk('pct-reverse', -1, 6)], {}).level).toBe('øvd');
  });
  it('ignores attempts from other lessons', () => {
    expect(masteryOf('l2', mk('pct-reverse', 1, 30), {}).level).toBe('ikke startet');
  });
});
