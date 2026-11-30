import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { QuestionCard } from '../components/QuestionCard';
import { composeFromTemplates, composePractice, PRACTICE_SEC_PER_Q, samePassage, type PracticeTarget, type Ref } from '../engine/compose';
import { LESSON_META, lessonOfTemplate, lessonTemplates, levelFor, levelForTopic, levelProgress, maybePromote } from '../learn';
import { MATH_TOPICS, SHORT_NAMES, TOPIC_NAMES, generateQuestion, templatesFor } from '../engine/registry';
import { LEVEL_NAMES, type Level, type TopicId } from '../engine/types';
import { fmtPts, fmtTime, pointsFor, resOf } from '../lib/scoring';
import { topicStats } from '../lib/stats';
import { addAttempts, loadAttempts, updateErrorBook, type Mode } from '../lib/storage';
import { useNow } from '../lib/useNow';

export function PracticeSetup() {
  const stats = new Map(topicStats().map((s) => [s.topic, s]));
  const attempts = loadAttempts();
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
      <h1>Øving</h1>
      <p className="muted">10 oppgaver · 1,5 min per oppgave · full løsning etter hvert svar. Du starter på <strong>grunnleggende</strong> og går opp et nivå når du har 8 av de 10 siste riktige.</p>
      <h2 className="sub">Matematikk – per leksjon</h2>
      <div className="topics">
        <a className="topic mixed" href="#/ove/mixed-math">
          <span className="tname">Blandet matte</span>
          <span className="tmeta">Alle temaer, blandet vanskelighetsgrad (som på testen)</span>
        </a>
        {LESSON_META.map((m) => {
          const p = levelProgress(m.id, attempts);
          return (
            <a key={m.id} className="topic" href={`#/ove/${m.id}`}>
              <span className="tname">{m.n}. {m.title}</span>
              <span className="tmeta"><LevelBadge level={p.level} /> {p.level < 3 ? `${p.correct}/${p.n} riktige på dette nivået (8 av 10 for neste)` : 'høyeste nivå'}</span>
            </a>
          );
        })}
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

export function LevelBadge({ level }: { level: Level }) {
  return <span className={`lvlbadge lv${level}`}>{LEVEL_NAMES[level]}</span>;
}

export function PracticeRoute({ target }: { target: string }) {
  const [nonce, setNonce] = useState(0);
  const lessonMeta = LESSON_META.find((m) => m.id === target);
  const isMathTopic = (MATH_TOPICS as string[]).includes(target);
  const level: Level | undefined = lessonMeta ? levelFor(target) : isMathTopic ? levelForTopic(target as TopicId) : undefined;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const refs = useMemo(() => (lessonMeta ? composeFromTemplates(lessonTemplates(target), undefined, level) : composePractice(target as PracticeTarget, level)), [target, nonce]);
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
  const qs = useMemo(() => refs.map((r) => generateQuestion(r.tpl, r.seed, r.level ?? 2)), [refs]);
  const [promoted, setPromoted] = useState<{ lesson: string; level: Level }[]>([]);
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
    addAttempts([{ t: Date.now(), tpl: q.templateId, topic: q.topic, res, ms, mode, lvl: q.level }]);
    updateErrorBook([{ tpl: q.templateId, topic: q.topic, res }], mode === 'review');
    const lessonId = lessonOfTemplate(q.templateId);
    if (lessonId && q.level === levelFor(lessonId)) {
      const up = maybePromote(lessonId);
      if (up) setPromoted((p) => [...p, { lesson: lessonId, level: up }]);
    }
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
        {promoted.map((p) => (
          <div key={p.lesson + p.level} className="passbox ok">🎉 Nytt nivå i leksjon {LESSON_META.find((m) => m.id === p.lesson)?.n}: <strong>{LEVEL_NAMES[p.level]}</strong>. Neste økt bruker det nye nivået.</div>
        ))}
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
      {promoted.length > 0 && idx === results.length - 1 && revealed && promoted[promoted.length - 1] && (
        <div className="passbox ok">🎉 8 av 10 riktige – nytt nivå: <strong>{LEVEL_NAMES[promoted[promoted.length - 1].level]}</strong></div>
      )}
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
