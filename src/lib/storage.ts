import type { Level, Section, TopicId } from '../engine/types';

export type Mode = 'practice' | 'sim' | 'review' | 'lesson';
/** res: 1 correct, 0 blank, -1 wrong */
export interface Attempt { t: number; tpl: string; topic: TopicId; res: 1 | 0 | -1; ms: number; mode: Mode; lvl?: Level }

export interface SimItem { tpl: string; seed: number; level?: Level; answer: number | null; eliminated: number[]; ms: number }
export interface SectionScore { n: number; correct: number; wrong: number; blank: number; score: number }
export interface SimRecord {
  id: string;
  t: number;
  durationMs: number;
  score: number;
  correct: number;
  wrong: number;
  blank: number;
  lost: number;
  bySection: Record<Section, SectionScore>;
  items: SimItem[];
}
export interface SimInProgress {
  id: string;
  startedAt: number;
  endsAt: number;
  items: SimItem[];
  page: number;
  pageStartedAt: number;
}
export interface ErrEntry {
  tpl: string;
  topic: TopicId;
  box: number;
  due: number;
  wrongCount: number;
  lastWrong: number;
  mastered: boolean;
}

const K = { attempts: 'bt.attempts', sims: 'bt.sims', errors: 'bt.errors', simNow: 'bt.simNow', levels: 'bt.levels', lessons: 'bt.lessons' };

function read<T>(key: string, fallback: T): T {
  try {
    const s = localStorage.getItem(key);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage full or blocked: ignore */
  }
}

export const loadAttempts = () => read<Attempt[]>(K.attempts, []);
export function addAttempts(a: Attempt[]) {
  const all = loadAttempts().concat(a);
  write(K.attempts, all.slice(-8000));
}

export const loadSims = () => read<SimRecord[]>(K.sims, []);
export function saveSim(s: SimRecord) {
  write(K.sims, loadSims().concat(s).slice(-100));
}

export const loadSimNow = () => read<SimInProgress | null>(K.simNow, null);
export const saveSimNow = (s: SimInProgress | null) => (s ? write(K.simNow, s) : localStorage.removeItem(K.simNow));

/* ---------- Error book (Leitner-style spaced repetition) ---------- */
const DAY = 86_400_000;
export const INTERVALS = [1, 3, 7, 14, 30]; // days after 1st, 2nd, ... correct review

export const loadErrors = () => read<ErrEntry[]>(K.errors, []);
const saveErrors = (e: ErrEntry[]) => write(K.errors, e);

/** Record results in the error book. Wrong answers enter/reset; correct reviews promote. */
export function updateErrorBook(results: { tpl: string; topic: TopicId; res: 1 | 0 | -1 }[], isReview: boolean, now = Date.now()) {
  const book = loadErrors();
  for (const r of results) {
    const e = book.find((x) => x.tpl === r.tpl);
    if (r.res === -1) {
      if (e) Object.assign(e, { box: 0, due: now, wrongCount: e.wrongCount + 1, lastWrong: now, mastered: false });
      else book.push({ tpl: r.tpl, topic: r.topic, box: 0, due: now, wrongCount: 1, lastWrong: now, mastered: false });
    } else if (r.res === 1 && e && !e.mastered && (isReview || e.due <= now)) {
      e.box += 1;
      if (e.box > INTERVALS.length) e.mastered = true;
      else e.due = now + INTERVALS[e.box - 1] * DAY;
    }
  }
  saveErrors(book);
}
export const dueErrors = (now = Date.now()) => loadErrors().filter((e) => !e.mastered && e.due <= now).sort((a, b) => a.due - b.due);

export const loadLevels = () => read<Record<string, Level>>(K.levels, {});
export const saveLevels = (l: Record<string, Level>) => write(K.levels, l);

export function resetAll() {
  Object.values(K).forEach((k) => localStorage.removeItem(k));
}
