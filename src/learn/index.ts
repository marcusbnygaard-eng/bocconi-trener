import { templatesFor } from '../engine/registry';
import type { Level, TopicId } from '../engine/types';
import { dueErrors, loadAttempts, loadLevels, loadSimNow, loadSims, saveLevels, type Attempt } from '../lib/storage';
import { lesson1, lesson2 } from './lesson1-2';
import { lesson3, lesson4 } from './lesson3-4';
import { lesson5, lesson6, lesson7 } from './lesson5-7';
import { lesson8, lesson9, lesson10 } from './lesson8-10';
import { lesson11, lesson12, lesson13 } from './lesson11-13';
import type { Concept, Lesson, LessonMeta } from './types';
import { nextBasic } from './basics';

export const LESSON_META: LessonMeta[] = [
  { id: 'l1', n: 1, title: 'Tall, prosent og enheter', topics: ['percent', 'word'] },
  { id: 'l2', n: 2, title: 'Potenser, røtter og polynomer', topics: ['algebra'] },
  { id: 'l3', n: 3, title: 'Likninger av 1. og 2. grad', topics: ['equations'] },
  { id: 'l4', n: 4, title: 'Ulikheter, likningssystemer og absoluttverdi', topics: ['equations'] },
  { id: 'l5', n: 5, title: 'Funksjoner: notasjon, invers, sammensetning, grafer', topics: ['functions'] },
  { id: 'l6', n: 6, title: 'Logaritmer og eksponentialfunksjoner', topics: ['explog'] },
  { id: 'l7', n: 7, title: 'Analytisk geometri: linjer, parabel, sirkel', topics: ['analytic'] },
  { id: 'l8', n: 8, title: 'Mengder', topics: ['sets'] },
  { id: 'l9', n: 9, title: 'Kombinatorikk', topics: ['combinatorics'] },
  { id: 'l10', n: 10, title: 'Sannsynlighet', topics: ['probability'] },
  { id: 'l11', n: 11, title: 'Statistikk', topics: ['statistics'] },
  { id: 'l12', n: 12, title: 'Plangeometri', topics: ['geometry'] },
  { id: 'l13', n: 13, title: 'Trigonometri', topics: ['trig'] },
];

/** Lessons with full content (built so far). */
export const LESSONS: Lesson[] = [lesson1, lesson2, lesson3, lesson4, lesson5, lesson6, lesson7, lesson8, lesson9, lesson10, lesson11, lesson12, lesson13];
const byId = new Map(LESSONS.map((l) => [l.id, l]));
export const getLesson = (id: string) => byId.get(id);

/** template id -> lesson + concept ("Lær dette") */
const conceptOf = new Map<string, { lesson: Lesson; concept: Concept }>();
for (const lesson of LESSONS) for (const concept of lesson.concepts) for (const t of concept.tpls) conceptOf.set(t, { lesson, concept });
export const learnTarget = (tpl: string) => conceptOf.get(tpl);

/** Templates whose results count towards a lesson's mastery. */
export function lessonTemplates(id: string): string[] {
  const l = byId.get(id);
  if (l) return [...new Set(l.concepts.flatMap((c) => c.tpls))];
  const meta = LESSON_META.find((m) => m.id === id)!;
  return meta.topics.flatMap((t: TopicId) => templatesFor(t).map((x) => x.id)).filter((t) => !conceptOf.has(t));
}

export const lessonOfTemplate = (tpl: string) => conceptOf.get(tpl)?.lesson.id;

/* ---------------- adaptive difficulty ---------------- */
export const PROMOTE_WINDOW = 10;
export const PROMOTE_NEED = 8; // 80 %
export const levelFor = (lessonId: string): Level => loadLevels()[lessonId] ?? 1;
export function setLevel(lessonId: string, l: Level) {
  const all = loadLevels();
  all[lessonId] = l;
  saveLevels(all);
}
/** latest attempts in this lesson at its current level */
export function levelProgress(lessonId: string, attempts: Attempt[] = loadAttempts()) {
  const level = levelFor(lessonId);
  const tpls = new Set(lessonTemplates(lessonId));
  const recent = attempts.filter((a) => tpls.has(a.tpl) && (a.lvl ?? 2) === level && a.mode !== 'sim').slice(-PROMOTE_WINDOW);
  return { level, n: recent.length, correct: recent.filter((a) => a.res === 1).length };
}
/** move up a level when ≥ 80 % of the last 10 at the current level are correct */
export function maybePromote(lessonId: string): Level | null {
  const p = levelProgress(lessonId);
  if (p.level < 3 && p.n >= PROMOTE_WINDOW && p.correct >= PROMOTE_NEED) {
    const next = (p.level + 1) as Level;
    setLevel(lessonId, next);
    return next;
  }
  return null;
}
/** level to use when practising a whole topic (the easiest of the lessons covering it) */
export function levelForTopic(topic: TopicId): Level {
  const ls = LESSON_META.filter((m) => m.topics.includes(topic)).map((m) => levelFor(m.id));
  return ls.length ? (Math.min(...ls) as Level) : 2;
}

/* ---------------- progress (lesson self-check) ---------------- */
export interface LessonProgress { passed: boolean; best: number; at: number }
const PKEY = 'bt.lessons'; // same key as storage.K.lessons
export function loadProgress(): Record<string, LessonProgress> {
  try {
    return JSON.parse(localStorage.getItem(PKEY) || '{}');
  } catch {
    return {};
  }
}
export const PASS_MARK = 4;
export function recordCheck(id: string, correct: number) {
  const all = loadProgress();
  const prev = all[id];
  all[id] = { passed: (prev?.passed ?? false) || correct >= PASS_MARK, best: Math.max(prev?.best ?? 0, correct), at: Date.now() };
  try {
    localStorage.setItem(PKEY, JSON.stringify(all));
  } catch {
    /* ignore */
  }
}

/* ---------------- mastery ---------------- */
export type Mastery = 'ikke startet' | 'lært' | 'øvd' | 'sitter';
export const MASTERY_ORDER: Mastery[] = ['ikke startet', 'lært', 'øvd', 'sitter'];
/**
 * sitter: ≥ 15 of the latest 20 attempts on the lesson's templates are correct (≥ 75 %)
 * øvd:    ≥ 10 attempts on the lesson's templates
 * lært:   self-check passed (4 of 5)
 */
export function masteryOf(id: string, attempts: Attempt[] = loadAttempts(), progress = loadProgress()): { level: Mastery; n: number; recentAcc: number } {
  const tpls = new Set(lessonTemplates(id));
  const mine = attempts.filter((a) => tpls.has(a.tpl));
  const recent = mine.slice(-20);
  const recentAcc = recent.length ? recent.filter((a) => a.res === 1).length / recent.length : 0;
  let level: Mastery = 'ikke startet';
  if (progress[id]?.passed) level = 'lært';
  if (mine.length >= 10) level = 'øvd';
  if (recent.length >= 20 && recentAcc >= 0.75) level = 'sitter';
  return { level, n: mine.length, recentAcc };
}

/* ---------------- what to do today ---------------- */
export interface Suggestion { title: string; text: string; href: string; kind: 'sim' | 'lesson' | 'errors' | 'practice' }

export function suggestions(now = Date.now()): Suggestion[] {
  const out: Suggestion[] = [];
  const running = loadSimNow();
  if (running && running.endsAt > now) out.push({ kind: 'sim', title: 'Fullfør simuleringen', text: 'Du har en simulering i gang, og klokka går.', href: '#/sim/pagaende' });
  const nb = nextBasic();
  if (nb) out.push({ kind: 'lesson', title: `Grunnkurs: ${nb.title}`, text: 'Grunnmuren først. Ett lite steg om gangen, forklart fra bunnen.', href: `#/grunnkurs/${nb.id}` });
  const due = dueErrors(now).length;
  if (due >= 5) out.push({ kind: 'errors', title: `Repeter feilboka (${due})`, text: 'Repetisjon på riktig tidspunkt er det som får stoffet til å sitte.', href: '#/feilbok/ove' });
  const progress = loadProgress();
  const attempts = loadAttempts();
  const nextLesson = LESSONS.find((l) => !progress[l.id]?.passed);
  if (nextLesson) out.push({ kind: 'lesson', title: `Leksjon ${nextLesson.n}: ${nextLesson.title}`, text: progress[nextLesson.id] ? 'Les gjennom igjen og ta sjekken: du trenger 4 av 5.' : 'Neste steg i læringsstien.', href: `#/laer/${nextLesson.id}` });
  const sims = loadSims();
  const lastSim = sims[sims.length - 1];
  const daysSinceSim = lastSim ? (now - lastSim.t) / 86_400_000 : Infinity;
  if (!running && (daysSinceSim >= 7 || (!lastSim && attempts.length >= 30))) out.push({ kind: 'sim', title: 'Ta en full simulering', text: lastSim ? `Det er ${Math.floor(daysSinceSim)} dager siden forrige. Én i uka gjør tempoet vant.` : 'Få en status før du øver mer.', href: '#/sim' });
  if (due > 0 && due < 5) out.push({ kind: 'errors', title: `Repeter feilboka (${due})`, text: 'Noen få oppgaver er klare for repetisjon.', href: '#/feilbok/ove' });
  // practise a learned-but-not-solid lesson
  const practise = LESSON_META.map((m) => ({ m, s: masteryOf(m.id, attempts, progress) })).find(({ s }) => s.level === 'lært' || (s.level === 'øvd' && s.recentAcc < 0.75));
  if (practise) {
    const topic = practise.m.topics[0];
    out.push({ kind: 'practice', title: `Øv: ${practise.m.title}`, text: practise.s.level === 'lært' ? 'Du har lært teorien. Nå trengs mengdetrening.' : `${Math.round(practise.s.recentAcc * 100)} % riktig på de siste. Målet er 75 %.`, href: `#/ove/${topic}` });
  }
  if (!out.length) out.push({ kind: 'practice', title: 'Blandet matte', text: 'Hold alt varmt med en blandet økt.', href: '#/ove/mixed-math' });
  return out.slice(0, 3);
}
