import type { Rng } from '../lib/rng';

export type Section = 'math' | 'reading' | 'numerical' | 'critical';

export type TopicId =
  | 'algebra'
  | 'equations'
  | 'functions'
  | 'explog'
  | 'analytic'
  | 'geometry'
  | 'trig'
  | 'sets'
  | 'combinatorics'
  | 'probability'
  | 'statistics'
  | 'percent'
  | 'word'
  | 'reading'
  | 'numerical'
  | 'critical';

/** An answer option. `key` decides equality (value-based where possible). */
export interface Opt {
  text: string;
  key: string;
}

export interface DataTable {
  caption?: string;
  headers: string[];
  rows: (string | number)[][];
}

export interface ChartData {
  kind: 'bar' | 'line' | 'pie';
  title: string;
  labels: string[];
  series: { name: string; values: number[] }[];
  unit?: string;
}

export interface Passage {
  id: string;
  title: string;
  paragraphs: string[];
}

/** What a template produces before options are deduplicated and shuffled. */
export interface Draft {
  prompt: string;
  correct?: Opt;
  distractors?: Opt[];
  /** extra candidates if distractors collapse after dedupe */
  fallback?: (i: number) => Opt;
  /** fixed option order (e.g. True / False / Cannot be determined) */
  fixed?: { options: string[]; correct: number };
  explanation: string[];
  table?: DataTable;
  chart?: ChartData;
  passage?: Passage;
  /** independent verification of the answer key */
  check: () => boolean;
}

export interface Template {
  id: string;
  topic: TopicId;
  name: string;
  gen(rng: Rng): Draft;
}

export interface Question {
  uid: string;
  templateId: string;
  seed: number;
  topic: TopicId;
  section: Section;
  prompt: string;
  options: string[];
  optionKeys: string[];
  correct: number;
  penalty: number;
  explanation: string[];
  table?: DataTable;
  chart?: ChartData;
  passage?: Passage;
  check: () => boolean;
}
