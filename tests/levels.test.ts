import { beforeEach, describe, expect, it } from 'vitest';

// minimal localStorage for node
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, v),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: () => null,
  length: 0,
};

const { addAttempts } = await import('../src/lib/storage');
const { levelFor, levelProgress, maybePromote, lessonTemplates } = await import('../src/learn');
const { composeFromTemplates, composeSimulation, SIM_LAYOUT } = await import('../src/engine/compose');
const { generateQuestion } = await import('../src/engine/registry');

const att = (tpl: string, ok: boolean, lvl: 1 | 2 | 3) => ({ t: Date.now(), tpl, topic: 'percent' as const, res: (ok ? 1 : -1) as 1 | -1, ms: 1000, mode: 'practice' as const, lvl });

describe('adaptive difficulty', () => {
  beforeEach(() => store.clear());
  it('starts at grunnleggende (level 1)', () => {
    expect(levelFor('l1')).toBe(1);
  });
  it('does not move up with fewer than 8 of the last 10 correct', () => {
    const t = lessonTemplates('l1')[0];
    addAttempts([...Array(7)].map(() => att(t, true, 1)).concat([...Array(3)].map(() => att(t, false, 1))));
    expect(maybePromote('l1')).toBeNull();
    expect(levelFor('l1')).toBe(1);
  });
  it('moves up one level at 8 of the last 10 correct, then counts afresh on the new level', () => {
    const t = lessonTemplates('l1')[0];
    addAttempts([...Array(2)].map(() => att(t, false, 1)).concat([...Array(8)].map(() => att(t, true, 1))));
    expect(maybePromote('l1')).toBe(2);
    expect(levelFor('l1')).toBe(2);
    expect(levelProgress('l1').n).toBe(0);
    expect(maybePromote('l1')).toBeNull();
    addAttempts([...Array(10)].map(() => att(t, true, 2)));
    expect(maybePromote('l1')).toBe(3);
    addAttempts([...Array(10)].map(() => att(t, true, 3)));
    expect(maybePromote('l1')).toBeNull();
    expect(levelFor('l1')).toBe(3);
  });
  it('practice at a level generates questions at that level', () => {
    for (const lvl of [1, 2, 3] as const) {
      const refs = composeFromTemplates(lessonTemplates('l3'), 10, lvl);
      const qs = refs.map((r) => generateQuestion(r.tpl, r.seed, r.level));
      expect(qs.filter((q) => q.level === lvl).length).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('simulation composition (calibrated to the official description)', () => {
  it('has 24/11/6/9 questions, mixed order and mixed difficulty', () => {
    const refs = composeSimulation(12345);
    const qs = refs.map((r) => generateQuestion(r.tpl, r.seed, r.level ?? 2));
    const count = (s: string) => qs.filter((q) => q.section === s).length;
    expect([count('math'), count('reading'), count('numerical'), count('critical')]).toEqual([SIM_LAYOUT.math, SIM_LAYOUT.reading, SIM_LAYOUT.numerical, SIM_LAYOUT.critical]);
    // mixed by topic: math is not one block at the start
    const firstNonMath = qs.findIndex((q) => q.section !== 'math');
    expect(firstNonMath).toBeLessThan(20);
    // reading questions from the same passage are consecutive
    const ids = qs.map((q) => q.passage?.id).filter(Boolean);
    const runs = ids.filter((id, i) => i === 0 || id !== ids[i - 1]).length;
    expect(runs).toBe(new Set(ids).size);
    // mixed difficulty among math questions
    const lv = new Set(qs.filter((q) => q.section === 'math').map((q) => q.level));
    expect(lv.size).toBeGreaterThanOrEqual(2);
  });
});
