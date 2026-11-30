import type { Question } from '../engine/types';

export const pointsFor = (q: Question, answer: number | null) => (answer === null ? 0 : answer === q.correct ? 1 : -q.penalty);
export const resOf = (q: Question, answer: number | null): 1 | 0 | -1 => (answer === null ? 0 : answer === q.correct ? 1 : -1);

/** Expected value of guessing uniformly among k options with penalty p */
export const evGuess = (k: number, p: number) => 1 / k - ((k - 1) / k) * p;

export interface Strategy {
  lostOnWrong: number;
  wrongCount: number;
  /** blanks where at least one option was eliminated */
  elimBlanks: number;
  /** expected gain from guessing among the remaining options on those blanks (uses whether the eliminations were right) */
  elimGain: number;
  /** of those, how many had the correct answer still among the remaining options */
  elimCorrectKept: number;
  blanks: number;
  /** expected gain from blind guessing on every blank */
  blindGain: number;
}

export function strategy(qs: Question[], answers: (number | null)[], eliminated: number[][]): Strategy {
  const s: Strategy = { lostOnWrong: 0, wrongCount: 0, elimBlanks: 0, elimGain: 0, elimCorrectKept: 0, blanks: 0, blindGain: 0 };
  qs.forEach((q, i) => {
    const a = answers[i];
    const k = q.options.length;
    if (a !== null && a !== q.correct) {
      s.lostOnWrong += q.penalty;
      s.wrongCount++;
    }
    if (a === null) {
      s.blanks++;
      s.blindGain += evGuess(k, q.penalty);
      const el = eliminated[i] || [];
      if (el.length > 0 && el.length < k) {
        s.elimBlanks++;
        const remaining = k - el.length;
        if (el.includes(q.correct)) s.elimGain -= q.penalty;
        else {
          s.elimCorrectKept++;
          s.elimGain += evGuess(remaining, q.penalty);
        }
      }
    }
  });
  return s;
}

export const fmtPts = (x: number) => (Math.round(x * 100) / 100).toLocaleString('nb-NO', { maximumFractionDigits: 2 });
export const fmtTime = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
