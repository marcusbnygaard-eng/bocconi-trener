import { useState } from 'react';
import { SHORT_NAMES } from '../engine/registry';
import { learnTarget } from '../learn';
import { LearnSheet } from './LearnSheet';
import { LEVEL_NAMES, type Passage, type Question } from '../engine/types';
import { Chart, Table } from './Chart';
import { Rich } from './Rich';

const LETTERS = 'ABCDE';

export function PassageView({ p, open = true }: { p: Passage; open?: boolean }) {
  return (
    <details className="passage" open={open}>
      <summary>Tekst: {p.title}</summary>
      <h3>{p.title}</h3>
      {p.paragraphs.map((x, i) => <p key={i}>{x}</p>)}
    </details>
  );
}

interface Props {
  q: Question;
  number: number;
  selected: number | null;
  eliminated?: number[];
  onSelect?: (i: number) => void;
  onEliminate?: (i: number) => void;
  reveal?: boolean;
  showPassage?: boolean;
  /** worked example: no scoring language */
  example?: boolean;
  /** hide the "Lær dette" link (e.g. inside a lesson) */
  noLearn?: boolean;
}

export function QuestionCard({ q, number, selected, eliminated = [], onSelect, onEliminate, reveal = false, showPassage = true, example = false, noLearn = false }: Props) {
  const status = reveal ? (selected === null ? 'blank' : selected === q.correct ? 'right' : 'wrong') : '';
  const [learn, setLearn] = useState(false);
  const target = learnTarget(q.templateId);
  const canLearn = reveal && !noLearn && !!target;
  const everyday = target?.concept.everyday;
  const [simpler, setSimpler] = useState<string[] | null>(null);
  return (
    <article className={`qcard ${status}`}>
      <header className="qhead">
        <span className="qnum">Spørsmål {number}</span>
        <span className="qtopic">{SHORT_NAMES[q.topic]}</span>
        {q.section === 'math' && <span className={`lvlbadge lv${q.level}`}>{LEVEL_NAMES[q.level]}</span>}
        {q.options.length === 3 && <span className="qpen">−0,33 ved feil</span>}
      </header>
      {q.passage && showPassage && <PassageView p={q.passage} />}
      {q.table && <Table t={q.table} />}
      {q.chart && <Chart c={q.chart} />}
      <div className="prompt"><Rich text={q.prompt} block /></div>
      <ol className="options">
        {q.options.map((o, i) => {
          const el = eliminated.includes(i);
          const cls = [
            'opt',
            selected === i ? 'sel' : '',
            el ? 'elim' : '',
            reveal && i === q.correct ? 'correct' : '',
            reveal && selected === i && i !== q.correct ? 'incorrect' : '',
          ].join(' ');
          return (
            <li key={i} className={cls}>
              <button className="optmain" disabled={!onSelect || reveal} onClick={() => onSelect?.(i)} aria-pressed={selected === i}>
                <span className="letter">{LETTERS[i]}</span>
                <span className="otext"><Rich text={o} /></span>
              </button>
              {onEliminate && !reveal && (
                <button className="elimbtn" onClick={() => onEliminate(i)} aria-label={el ? 'Angre utelukking' : 'Utelukk alternativ'} title={el ? 'Angre utelukking' : 'Utelukk'}>
                  {el ? '↺' : '✕'}
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {reveal && (
        <div className="explain">
          <div className="verdict">
            {example
              ? status === 'right' ? `✓ Riktig — fasit: ${LETTERS[q.correct]}` : status === 'wrong' ? `✗ Ikke helt — fasit: ${LETTERS[q.correct]}` : `Fasit: ${LETTERS[q.correct]}`
              : <>{status === 'right' ? '✓ Riktig (+1)' : status === 'wrong' ? `✗ Feil (−${String(q.penalty).replace('.', ',')})` : '○ Blankt (0)'} — riktig svar: {LETTERS[q.correct]}</>}
          </div>
          {status === 'wrong' && selected !== null && q.optionWhy[selected] && (
            <div className="whywrong">
              <strong>Hvorfor {LETTERS[selected]} er feil:</strong> <Rich text={q.optionWhy[selected]!} />
            </div>
          )}
          <div className="stepshead">Løsning steg for steg</div>
          <ol className="steps">
            {q.explanation.map((s, i) => (
              <li key={i}>
                <Rich text={s.s} />
                {s.why && <div className="stepwhy">Hvorfor: <Rich text={s.why} /></div>}
              </li>
            ))}
          </ol>
          {simpler && (
            <div className="simpler">
              <div className="stepshead">💡 Enklere forklart</div>
              {simpler.map((p, i) => <p key={i}><Rich text={p} /></p>)}
            </div>
          )}
          <div className="explainbtns">
            {everyday && !simpler && <button className="btn small" onClick={() => setSimpler(everyday)}>💡 Forklar enklere</button>}
            {canLearn && <button className="btn small learnbtn" onClick={() => setLearn(true)}>📘 Lær dette</button>}
          </div>
          {learn && <LearnSheet tpl={q.templateId} onClose={() => setLearn(false)} />}
        </div>
      )}
    </article>
  );
}
