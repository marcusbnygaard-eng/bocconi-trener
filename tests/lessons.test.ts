import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { LESSONS, LESSON_META, learnTarget, lessonTemplates, masteryOf } from '../src/learn';
import { ALL_TEMPLATES, MATH_TOPICS, generateQuestion, getTemplate, levelsOf } from '../src/engine/registry';
import type { Attempt } from '../src/lib/storage';

const segs = (s: string) => [...s.matchAll(/\$([^$]+)\$/g)].map((m) => m[1]);
function renders(s: string, ctx: string) {
  expect((s.match(/\$/g) || []).length % 2, `${ctx}: unbalanced $ in "${s}"`).toBe(0);
  for (const seg of segs(s)) expect(() => katex.renderToString(seg, { throwOnError: true }), `${ctx}: ${seg}`).not.toThrow();
}

describe('learning path', () => {
  it('has all 13 lessons built, in the planned order', () => {
    expect(LESSON_META.map((m) => m.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    expect(LESSONS.map((l) => l.id)).toEqual(LESSON_META.map((m) => m.id));
    expect(LESSONS.map((l) => l.title)).toEqual(LESSON_META.map((m) => m.title));
  });
  it('every math template belongs to exactly one concept ("Lær dette" always works)', () => {
    const covered = LESSONS.flatMap((l) => l.concepts.flatMap((c) => c.tpls));
    const expected = ALL_TEMPLATES.filter((t) => MATH_TOPICS.includes(t.topic)).map((t) => t.id);
    expect([...covered].sort()).toEqual([...expected].sort());
    expect(new Set(covered).size).toBe(covered.length);
    for (const l of LESSONS) for (const c of l.concepts) for (const t of c.tpls) expect(learnTarget(t)?.concept.id).toBe(c.id);
  });
  it('every lesson has templates for mastery', () => {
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
    for (const c of l.concepts) expect(c.everyday.length, `${id}/${c.id} everyday`).toBeGreaterThan(0);
    for (const f of l.formulas) {
      expect(ids, `formula ${f.no}`).toContain(f.c);
      expect(f.vars.length, `${f.no} vars`).toBeGreaterThan(5);
      expect(f.when.length, `${f.no} when`).toBeGreaterThan(5);
    }
    for (const t of l.traps) if (t.c) expect(ids, `trap ${t.title}`).toContain(t.c);
    const own = new Set(l.concepts.flatMap((c) => c.tpls));
    for (const t of [...l.check, ...l.examples.map((e) => e.tpl)]) {
      expect(getTemplate(t), t).toBeDefined();
      expect(own.has(t), `${t} belongs to this lesson`).toBe(true);
    }
    for (const e of l.examples) expect(levelsOf(getTemplate(e.tpl)!), `${e.tpl} supports level ${e.lvl}`).toContain(e.lvl);
  });
  it('every formula is numerically correct', () => {
    for (const f of l.formulas) for (let k = 0; k < 5; k++) expect(f.verify(), `${id}: ${f.no}`).toBe(true);
  });
  it('all text renders with KaTeX', () => {
    renders(l.intro, `${id} intro`);
    for (const c of l.concepts) [c.title, c.gist, ...c.body, ...c.everyday].forEach((s) => renders(s, `${id}/${c.id}`));
    for (const f of l.formulas) {
      [f.en, f.vars, f.when].forEach((s) => renders(s, `${id} formula ${f.no}`));
      expect(() => katex.renderToString(`\\displaystyle ${f.tex}`, { throwOnError: true }), `${id}: ${f.tex}`).not.toThrow();
    }
    for (const t of [...l.traps, ...l.speed]) [t.title, t.text].forEach((s) => renders(s, `${id} tip`));
    for (const e of l.examples) renders(e.method, `${id} example`);
  });
  it('worked examples: 1000 generated variants each have a verified answer key and step-by-step reasons', () => {
    for (const e of l.examples) {
      for (let seed = 1; seed <= 1000; seed++) {
        const q = generateQuestion(e.tpl, seed * 31 + 7, e.lvl);
        expect(q.check(), `${e.tpl} seed ${q.seed}`).toBe(true);
        expect(new Set(q.optionKeys).size).toBe(q.options.length);
        expect(q.explanation.some((s) => s.why)).toBe(true);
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
