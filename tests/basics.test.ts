import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { BASICS } from '../src/learn/basics';
import { FORMULA_EXAMPLES, formulaExample } from '../src/learn/formulaExamples';
import { LESSONS } from '../src/learn';

function renders(s: string, ctx: string) {
  expect((s.match(/\$/g) || []).length % 2, `${ctx}: unbalanced $ in "${s}"`).toBe(0);
  for (const m of s.matchAll(/\$([^$]+)\$/g)) expect(() => katex.renderToString(m[1], { throwOnError: true }), `${ctx}: ${m[1]}`).not.toThrow();
}

describe('grunnkurs', () => {
  it('has 8 modules covering the foundations', () => {
    expect(BASICS.length).toBe(8);
    expect(new Set(BASICS.map((b) => b.id)).size).toBe(8);
  });
  it.each(BASICS.map((b) => [b.id, b] as const))('%s: structure and rendering', (_id, b) => {
    expect(b.screens.length).toBeGreaterThanOrEqual(4);
    expect(b.quiz.length).toBe(4);
    for (const s of b.screens) [s.t, ...s.p].forEach((x) => renders(x, b.id));
    for (const q of b.quiz) {
      expect(q.c).toBeGreaterThanOrEqual(0);
      expect(q.c).toBeLessThan(4);
      expect(new Set(q.o).size, q.q).toBe(4);
      [q.q, ...q.o, q.why, q.wrong].forEach((x) => renders(x, b.id));
    }
  });
  it('quiz answers are correct (checked numerically where the answer is a number)', () => {
    const val = (s: string) => {
      const t = s.replace(/\$/g, '').replace(/\{,\}/g, '.').replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)').replace(/\s/g, '');
      return /^-?[\d.()/]+$/.test(t) ? Function(`return ${t}`)() as number : NaN;
    };
    const expected: Record<string, number> = {
      'Hva er $-4 + 9$?': -4 + 9, 'Hva er $3 - (-6)$?': 3 - -6, 'Hva er $(-5)\\cdot(-2)$?': -5 * -2, 'Hva er $(-4)^2$?': 16,
      'Hva er $\\frac{1}{4} + \\frac{1}{2}$?': 0.75, 'Hva er $6 : \\frac{1}{2}$?': 12, 'Hva er $10 - 2\\cdot 3$?': 4, 'Hva er $(2 + 3)^2$?': 25,
      'Hva er $3x + 4$ når $x = 2$?': 10, 'Hva er $x^2$ når $x = -5$?': 25, 'Løs $x + 8 = 15$.': 7, 'Løs $4x = 20$.': 5, 'Løs $2x - 3 = 7$.': 5,
      'Løs $\\dfrac{x}{3} = 4$.': 12, 'Hva er $10\\%$ av $80$?': 8, 'Hva er $25\\%$ av $60$?': 15, 'Hva er $3^4$?': 81, 'Hva er $\\sqrt{64}$?': 8, 'Hva er $5^0$?': 1, 'Hva er $2^{-2}$?': 0.25,
    };
    let checked = 0;
    for (const b of BASICS)
      for (const q of b.quiz)
        if (q.q in expected) {
          expect(val(q.o[q.c]), q.q).toBeCloseTo(expected[q.q], 9);
          checked++;
        }
    expect(checked).toBe(Object.keys(expected).length);
  });
});

describe('formula examples ("Eksempel med tall")', () => {
  it('every formula in every lesson has a worked example that renders', () => {
    for (const l of LESSONS)
      for (const f of l.formulas) {
        const ex = formulaExample(l.id, f.c, f.no);
        expect(ex, `${l.id} ${f.no}`).toBeTruthy();
        renders(ex!, `${l.id} ${f.no}`);
      }
    expect(Object.keys(FORMULA_EXAMPLES).length).toBe(LESSONS.reduce((s, l) => s + l.formulas.length, 0));
  });
});
