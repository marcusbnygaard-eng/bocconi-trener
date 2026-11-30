import { TOPIC_NAMES } from '../engine/registry';
import type { TopicId } from '../engine/types';
import { loadAttempts, type Attempt } from './storage';

export interface TopicStat { topic: TopicId; n: number; correct: number; wrong: number; blank: number; acc: number; avgMs: number; recentAcc: number }

export function topicStats(attempts: Attempt[] = loadAttempts()): TopicStat[] {
  const by = new Map<TopicId, Attempt[]>();
  for (const a of attempts) {
    if (!by.has(a.topic)) by.set(a.topic, []);
    by.get(a.topic)!.push(a);
  }
  return (Object.keys(TOPIC_NAMES) as TopicId[]).map((topic) => {
    const list = by.get(topic) || [];
    const n = list.length;
    const correct = list.filter((a) => a.res === 1).length;
    const wrong = list.filter((a) => a.res === -1).length;
    const recent = list.slice(-30);
    return {
      topic,
      n,
      correct,
      wrong,
      blank: n - correct - wrong,
      acc: n ? correct / n : 0,
      avgMs: n ? list.reduce((s, a) => s + a.ms, 0) / n : 0,
      recentAcc: recent.length ? recent.filter((a) => a.res === 1).length / recent.length : 0,
    };
  });
}

/** Three weakest topics (based on the latest 30 attempts per topic, min. 3 attempts). */
export function weakest(stats = topicStats(), k = 3): TopicStat[] {
  return stats
    .filter((s) => s.n >= 3)
    .sort((a, b) => a.recentAcc - b.recentAcc || b.avgMs - a.avgMs)
    .slice(0, k);
}

export const TEST_DATE = new Date('2027-01-15T09:00:00');
export const daysLeft = () => Math.max(0, Math.ceil((TEST_DATE.getTime() - Date.now()) / 86_400_000));
