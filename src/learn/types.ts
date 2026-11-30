import type { TopicId } from '../engine/types';

export interface Concept {
  /** anchor id, unique within the lesson */
  id: string;
  title: string;
  /** one line, always visible */
  gist: string;
  /** short explanation: what and WHY (rich text: $math$, **bold**) */
  body: string[];
  /** generator templates that practise this concept ("Lær dette" target) */
  tpls: string[];
  /** "Forklar enklere": plain explanation with an everyday example */
  everyday: string[];
}

export interface Formula {
  /** concept id it belongs to */
  c: string;
  /** Norwegian name */
  no: string;
  /** English term used on the test */
  en: string;
  tex: string;
  /** what each letter means */
  vars: string;
  /** when to use it */
  when: string;
  /** numeric verification of the formula with random values */
  verify: () => boolean;
}

export interface Tip {
  c?: string;
  title: string;
  text: string;
}

export interface Example {
  level: 'Lett' | 'Middels' | 'Testnivå';
  tpl: string;
  /** generator difficulty used for the example */
  lvl: 1 | 2 | 3;
  /** Norwegian: which method and why */
  method: string;
}

export interface Lesson {
  id: string;
  n: number;
  title: string;
  intro: string;
  concepts: Concept[];
  formulas: Formula[];
  examples: Example[];
  traps: Tip[];
  speed: Tip[];
  /** 5 template ids for "Sjekk deg selv" */
  check: string[];
}

/** Every lesson in the learning path; content exists only for built lessons. */
export interface LessonMeta {
  id: string;
  n: number;
  title: string;
  /** practice topics covered (used for mastery when content is missing) */
  topics: TopicId[];
}
