import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { QuestionCard } from '../components/QuestionCard';
import { composeFromTemplates, composePractice, PRACTICE_SEC_PER_Q, samePassage, type PracticeTarget, type Ref } from '../engine/compose';
import { LESSON_META, lessonTemplates } from '../learn';
import { MATH_TOPICS, SHORT_NAMES, TOPIC_NAMES, generateQuestion, templatesFor } from '../engine/registry';
import type { TopicId } from '../engine/types';
import { fmtPts, fmtTime, pointsFor, resOf } from '../lib/scoring';
import { topicStats } from '../lib/stats';
import { addAttempts, updateErrorBook, type Mode } from '../lib/storage';
import { useNow } from '../lib/useNow';

export function PracticeSetup() {
  const stats = new Map(topicStats().map((s) => [s.topic, s]));
  const item = (t: TopicId) => {
    const s = stats.get(t)!;
    return (
      <a key={t} className="topic" href={`#/ove/${t}`}>
        <span className="tname">{TOPIC_NAMES[t]}</span>
        <span className="tmeta">{templatesFor(t).length} maler{s.n ? ` · ${Math.round(s.acc * 100)} % riktig (${s.n})` : ''}</span>
      </a>
    );
  };
  return (
    <div className="page">
      <h1>Temaøving</h1>
      <p className="muted">10 oppgaver · 1,5 min per oppgave (15 min totalt) · fasit og forklaring etter hvert svar. Trykk ✕ for å utelukke et alternativ.</p>
      <h2 className="sub">Matematikk</h2>
      <div className="topics">
        <a className="topic mixed" href="#/ove/mixed-math">
          <span className="tname">Blandet matte</span>
          <span className="tmeta">Alle 13 temaer</span>
        </a>
        {MATH_TOPICS.map(item)}
      </div>
      <h2 className="sub">Andre deler</h2>
      <div className="topics">
        {(['reading', 'numerical', 'critical'] as TopicId[]).map(item)}
        <a className="topic mixed" href="#/ove/mixed-all">
          <span className="tname">Blandet alt</span>
          <span className="tmeta">Matte + reading + numerical + CT</span>
        </a>
      </div>
    </div>
  );
}

export function PracticeRoute({ target }: { target: string }) {
  const [nonce, setNonce] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const lessonMeta = LESSON_META.find((m) => m.id === target);
  const refs = useMemo(() => (lessonMeta ? composeFromTemplates(lessonTemplates(target)) : composePractice(target as PracticeTarget)), [target, nonce]);
  const title = lessonMeta ? `Leksjon ${lessonMeta.n}` : target === 'mixed-math' ? 'Blandet matte' : target === 'mixed-all' ? 'Blandet alt' : SHORT_NAMES[target as TopicId] ?? target;
  return <PracticeSession key={nonce} refs={refs} title={title} mode="practice" onAgain={() => setNonce((n) => n + 1)} />;
}

interface Res { answer: number | null; ms: number }

interface SessionProps {
  refs: Ref[];
  title: string;
  mode: Mode;
  onAgain?: () => void;
  /** called once when the session ends, with number correct */
  onComplete?: (correct: number, total: number) => void;
  /** extra content at the top of the result page */
  banner?: (correct: number, total: number) => ReactNode;
}

export function PracticeSession({ refs, title, mode, onAgain, onComplete, banner }: SessionProps) {
  const qs = useMemo(() => refs.map((r) => generateQuestion(r.tpl, r.seed)), [refs]);
  const [endsAt] = useState(() => Date.now() + qs.length * PRACTICE_SEC_PER_Q * 1000);
  const [idx, setIdx] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [elim, setElim] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [results, setResults] = useState<Res[]>([]);
  const [done, setDone] = useState(false);
  const qStart = useRef(Date.now());
  const now = useNow(done ? 0 : 500);
  const remaining = endsAt - now;
  const q = qs[idx];

  const record = (answer: number | null) => {
    const ms = Date.now() - qStart.current;
    const res = resOf(q, answer);
    addAttempts([{ t: Date.now(), tpl: q.templateId, topic: q.topic, res, ms, mode }]);
    updateErrorBook([{ tpl: q.templateId, topic: q.topic, res }], mode === 'review');
    setResults((r) => [...r, { answer, ms }]);
    setRevealed(true);
  };
  const next = () => {
    if (idx + 1 >= qs.length) return setDone(true);
    setIdx(idx + 1);
    setSel(null);
    setElim([]);
    setRevealed(false);
    qStart.current = Date.now();
    window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!done && remaining <= 0) setDone(true);
  }, [remaining, done]);
  const nCorrect = qs.slice(0, results.length).filter((qq, i) => results[i].answer === qq.correct).length;
  const completed = useRef(false);
  useEffect(() => {
    if (done && !completed.current) {
      completed.current = true;
      onComplete?.(nCorrect, qs.length);
    }
  }, [done, nCorrect, qs.length, onComplete]);

  if (done) {
    const answered = qs.slice(0, results.length);
    const pts = answered.reduce((s, qq, i) => s + pointsFor(qq, results[i].answer), 0);
    const c = nCorrect;
    const w = answered.filter((qq, i) => results[i].answer !== null && results[i].answer !== qq.correct).length;
    return (
      <div className="page">
        <h1>{title}: resultat</h1>
        {banner?.(c, qs.length)}
        {results.length < qs.length && <p className="warn">Tiden gikk ut — {qs.length - results.length} oppgave(r) ble ikke besvart.</p>}
        <div className="scorebox">
          <div className="big">{fmtPts(pts)}<small> / {qs.length}</small></div>
          <div>{c} riktige · {w} feil · {results.length - c - w} blanke · snitt {fmtTime(results.reduce((s, r) => s + r.ms, 0) / Math.max(1, results.length))} per oppgave</div>
        </div>
        <div className="actions">
          {onAgain && <button className="btn primary" onClick={onAgain}>Øv igjen</button>}
          <a className="btn" href={mode === 'review' ? '#/feilbok' : '#/ove'}>{mode === 'review' ? 'Til feilboka' : 'Velg tema'}</a>
        </div>
        <h2 className="sub">Gjennomgang</h2>
        {answered.map((qq, i) => (
          <details key={qq.uid} className="review">
            <summary className={results[i].answer === null ? 'blank' : results[i].answer === qq.correct ? 'right' : 'wrong'}>
              {i + 1}. {SHORT_NAMES[qq.topic]} — {results[i].answer === null ? 'blank' : results[i].answer === qq.correct ? 'riktig' : 'feil'} · {fmtTime(results[i].ms)}
            </summary>
            <QuestionCard q={qq} number={i + 1} selected={results[i].answer} reveal showPassage={!samePassage(answered[i - 1], qq)} />
          </details>
        ))}
      </div>
    );
  }

  const qElapsed = now - qStart.current;
  return (
    <div className="page session">
      <div className="sessionbar">
        <span>{title} · {idx + 1}/{qs.length}</span>
        <span className={qElapsed > PRACTICE_SEC_PER_Q * 1000 && !revealed ? 'over' : ''}>⏱ {fmtTime(qElapsed)}</span>
        <span className={remaining < 120000 ? 'over' : ''}>Totalt {fmtTime(remaining)}</span>
      </div>
      <div className="progress"><div style={{ width: `${(idx / qs.length) * 100}%` }} /></div>
      <QuestionCard
        q={q}
        number={idx + 1}
        selected={revealed ? (results[idx]?.answer ?? null) : sel}
        eliminated={elim}
        onSelect={(i) => setSel(sel === i ? null : i)}
        onEliminate={(i) => {
          setElim(elim.includes(i) ? elim.filter((x) => x !== i) : [...elim, i]);
          if (sel === i) setSel(null);
        }}
        reveal={revealed}
      />
      <div className="actions sticky">
        {!revealed ? (
          <>
            <button className="btn" onClick={() => record(null)}>Hopp over</button>
            <button className="btn primary" disabled={sel === null} onClick={() => record(sel)}>Svar</button>
          </>
        ) : (
          <button className="btn primary" onClick={next}>{idx + 1 >= qs.length ? 'Se resultat' : 'Neste →'}</button>
        )}
      </div>
    </div>
  );
}
