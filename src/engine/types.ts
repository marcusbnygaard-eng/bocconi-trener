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

/** 1 = grunnleggende, 2 = testnivå, 3 = vanskelig */
export type Level = 1 | 2 | 3;
export const LEVEL_NAMES: Record<Level, string> = { 1: 'Grunnleggende', 2: 'Testnivå', 3: 'Vanskelig' };

/** An answer option. `key` decides equality (value-based where possible). */
export interface Opt {
  text: string;
  key: string;
  /** Norwegian: why this (wrong) option is tempting and why it is wrong */
  why?: string;
}

/** One solution step (Norwegian), with the reason for taking it. */
export interface Step {
  s: string;
  why?: string;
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
  fixed?: { options: string[]; correct: number; whys?: string[] };
  explanation: (string | Step)[];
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
  /** difficulty levels the generator supports (default: [2]) */
  levels?: Level[];
  gen(rng: Rng, level: Level): Draft;
}

export interface Question {
  uid: string;
  templateId: string;
  seed: number;
  level: Level;
  topic: TopicId;
  section: Section;
  prompt: string;
  options: string[];
  optionKeys: string[];
  correct: number;
  penalty: number;
  /** why each option is wrong (undefined for the correct one) */
  optionWhy: (string | undefined)[];
  explanation: Step[];
  table?: DataTable;
  chart?: ChartData;
  passage?: Passage;
  check: () => boolean;
}
