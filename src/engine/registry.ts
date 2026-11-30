import { makeRng } from '../lib/rng';
import { buildOptions } from './opt';
import type { Question, Section, Template, TopicId } from './types';
import { algebra } from './math/algebra';
import { equations } from './math/equations';
import { functions } from './math/functions';
import { explog } from './math/explog';
import { analytic } from './math/analytic';
import { geometry } from './math/geometry';
import { trig } from './math/trig';
import { sets } from './math/sets';
import { combinatorics } from './math/combinatorics';
import { probability } from './math/probability';
import { statistics } from './math/statistics';
import { percent } from './math/percent';
import { word } from './math/word';
import { numerical } from './numerical';
import { critical } from './critical';
import { reading } from './reading';

export const MATH_TOPICS: TopicId[] = [
  'algebra', 'equations', 'functions', 'explog', 'analytic', 'geometry', 'trig',
  'sets', 'combinatorics', 'probability', 'statistics', 'percent', 'word',
];

export const TOPIC_NAMES: Record<TopicId, string> = {
  algebra: 'Algebra: polynomer, potenser, røtter',
  equations: 'Likninger, ulikheter og systemer',
  functions: 'Funksjoner',
  explog: 'Logaritmer og eksponential',
  analytic: 'Analytisk geometri',
  geometry: 'Plangeometri',
  trig: 'Trigonometri',
  sets: 'Mengder',
  combinatorics: 'Kombinatorikk',
  probability: 'Sannsynlighet',
  statistics: 'Statistikk',
  percent: 'Prosent og enheter',
  word: 'Tekstoppgaver',
  reading: 'Reading comprehension',
  numerical: 'Numerical reasoning',
  critical: 'Critical thinking',
};

export const SHORT_NAMES: Record<TopicId, string> = {
  algebra: 'Algebra', equations: 'Likninger', functions: 'Funksjoner', explog: 'Log/eksp',
  analytic: 'Analytisk geo', geometry: 'Plangeometri', trig: 'Trigonometri', sets: 'Mengder',
  combinatorics: 'Kombinatorikk', probability: 'Sannsynlighet', statistics: 'Statistikk',
  percent: 'Prosent/enheter', word: 'Tekstoppgaver', reading: 'Reading', numerical: 'Numerical', critical: 'Critical thinking',
};

export const ALL_TEMPLATES: Template[] = [
  ...algebra, ...equations, ...functions, ...explog, ...analytic, ...geometry, ...trig,
  ...sets, ...combinatorics, ...probability, ...statistics, ...percent, ...word,
  ...numerical, ...critical, ...reading,
];

const byId = new Map(ALL_TEMPLATES.map((t) => [t.id, t]));
export const getTemplate = (id: string) => byId.get(id);
export const templatesFor = (topic: TopicId) => ALL_TEMPLATES.filter((t) => t.topic === topic);

export function sectionOf(topic: TopicId): Section {
  if (topic === 'reading' || topic === 'numerical' || topic === 'critical') return topic;
  return 'math';
}

export function generateQuestion(templateId: string, seed: number): Question {
  const t = byId.get(templateId);
  if (!t) throw new Error('Unknown template ' + templateId);
  const rng = makeRng(seed);
  const d = t.gen(rng);
  const { options, keys, correct } = buildOptions(d, rng);
  return {
    uid: `${templateId}:${seed}`,
    templateId,
    seed,
    topic: t.topic,
    section: sectionOf(t.topic),
    prompt: d.prompt,
    options,
    optionKeys: keys,
    correct,
    penalty: options.length === 3 ? 0.33 : 0.2,
    explanation: d.explanation,
    table: d.table,
    chart: d.chart,
    passage: d.passage,
    check: d.check,
  };
}
