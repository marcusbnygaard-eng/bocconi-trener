import { useState } from 'react';
import { Rich } from '../components/Rich';
import { BASICS, loadBasicsDone, markBasicDone } from '../learn/basics';

const LETTERS = 'ABCD';

export function BasicsHome() {
  const done = loadBasicsDone();
  return (
    <div className="page">
      <h1>Grunnkurs</h1>
      <p className="muted">Start her hvis bokstaver, brøk eller formler føles uforståelige. Ett lite steg om gangen, forklart som en lærer ville gjort det på tavla. Hvert kapittel tar omtrent 5 minutter.</p>
      <ol className="path">
        {BASICS.map((b, i) => (
          <li key={b.id}>
            <a href={`#/grunnkurs/${b.id}`}>
              <span className="pn">{i + 1}</span>
              <span className="pt">{b.title}<small> · {b.goal}</small></span>
              {done[b.id] ? <span className="mastery m-sitter">ferdig</span> : <span className="mastery m-ikke-startet">start</span>}
            </a>
          </li>
        ))}
      </ol>
      <p className="muted">Når grunnkurset er ferdig, fortsetter du med <a href="#/laer/l1">Leksjon 1</a>.</p>
    </div>
  );
}

export function BasicModuleView({ id }: { id: string }) {
  const idx = BASICS.findIndex((b) => b.id === id);
  const m = BASICS[idx];
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  if (!m) return <div className="page"><p>Fant ikke kapittelet.</p></div>;
  const nS = m.screens.length, nQ = m.quiz.length;
  const total = nS + nQ;
  const next = BASICS[idx + 1];

  if (step >= total) {
    markBasicDone(m.id);
    return (
      <div className="page">
        <h1>{m.title}: ferdig ✓</h1>
        <div className={`scorebox ${score >= nQ - 1 ? 'goal' : ''}`}>
          <div className="big">{score}<small> / {nQ}</small></div>
          <div>{score >= nQ - 1 ? 'Bra! Du har grunnlaget her.' : 'Ta kapittelet en gang til. Det er helt normalt å trenge det.'}</div>
        </div>
        <div className="actions">
          <button className="btn" onClick={() => { setStep(0); setScore(0); setSel(null); setAnswered(false); }}>Ta det igjen</button>
          {next ? <a className="btn primary" href={`#/grunnkurs/${next.id}`}>Neste: {next.title} →</a> : <a className="btn primary" href="#/laer/l1">Videre til Leksjon 1 →</a>}
        </div>
      </div>
    );
  }

  const inQuiz = step >= nS;
  return (
    <div className="page basics">
      <div className="sessionbar"><span>{m.title}</span><span>{step + 1} / {total}</span></div>
      <div className="progress"><div style={{ width: `${(step / total) * 100}%` }} /></div>
      {!inQuiz ? (
        <article className="card teach">
          <div className="muted small">Steg {step + 1} av {nS}</div>
          <h2>{m.screens[step].t}</h2>
          {m.screens[step].p.map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </article>
      ) : (
        (() => {
          const q = m.quiz[step - nS];
          return (
            <article className="qcard">
              <div className="qhead"><span className="qnum">Sjekk deg selv {step - nS + 1} av {nQ}</span></div>
              <div className="prompt"><Rich text={q.q} block /></div>
              <ol className="options">
                {q.o.map((o, i) => (
                  <li key={i} className={['opt', sel === i ? 'sel' : '', answered && i === q.c ? 'correct' : '', answered && sel === i && i !== q.c ? 'incorrect' : ''].join(' ')}>
                    <button className="optmain" disabled={answered} onClick={() => setSel(i)}>
                      <span className="letter">{LETTERS[i]}</span>
                      <span className="otext"><Rich text={o} /></span>
                    </button>
                  </li>
                ))}
              </ol>
              {answered && (
                <div className="explain">
                  <div className="verdict">{sel === q.c ? '✓ Riktig!' : `✗ Ikke helt. Riktig svar er ${LETTERS[q.c]}.`}</div>
                  {sel !== q.c && <div className="whywrong"><strong>Tips:</strong> <Rich text={q.wrong} /></div>}
                  <p><strong>Slik regner du det:</strong> <Rich text={q.why} /></p>
                </div>
              )}
            </article>
          );
        })()
      )}
      <div className="actions sticky">
        {step > 0 && !inQuiz && <button className="btn" onClick={() => setStep(step - 1)}>← Tilbake</button>}
        {!inQuiz && <button className="btn primary" onClick={() => setStep(step + 1)}>{step + 1 === nS ? 'Til spørsmålene →' : 'Neste →'}</button>}
        {inQuiz && !answered && <button className="btn primary" disabled={sel === null} onClick={() => { setAnswered(true); if (sel === m.quiz[step - nS].c) setScore(score + 1); }}>Svar</button>}
        {inQuiz && answered && <button className="btn primary" onClick={() => { setStep(step + 1); setSel(null); setAnswered(false); window.scrollTo(0, 0); }}>Neste →</button>}
      </div>
    </div>
  );
}
