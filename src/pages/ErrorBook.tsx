import { useMemo, useState } from 'react';
import { SHORT_NAMES, getTemplate } from '../engine/registry';
import { randomSeed } from '../lib/rng';
import { dueErrors, INTERVALS, loadErrors, type ErrEntry } from '../lib/storage';
import { PracticeSession } from './Practice';
import { lessonOfTemplate, levelFor } from '../learn';

const rel = (t: number) => {
  const d = t - Date.now();
  if (d <= 0) return 'nå';
  const days = Math.ceil(d / 86_400_000);
  return days === 1 ? 'i morgen' : `om ${days} dager`;
};

export function ErrorBook() {
  const all = loadErrors();
  const active = all.filter((e) => !e.mastered).sort((a, b) => a.due - b.due);
  const mastered = all.filter((e) => e.mastered);
  const due = dueErrors();
  const row = (e: ErrEntry) => (
    <li key={e.tpl}>
      <div>
        <strong>{getTemplate(e.tpl)?.name ?? e.tpl}</strong>
        <small>{SHORT_NAMES[e.topic]} · feil {e.wrongCount}× · nivå {Math.min(e.box, INTERVALS.length)}/{INTERVALS.length}</small>
      </div>
      <span className={e.due <= Date.now() ? 'due' : 'later'}>{e.mastered ? 'mestret' : rel(e.due)}</span>
    </li>
  );
  return (
    <div className="page">
      <h1>Feilbok</h1>
      <p className="muted">
        Hver oppgave du svarer feil på havner her. Du får en <strong>ny variant av samme mal</strong>. Riktig svar flytter den opp et nivå (repetisjon etter {INTERVALS.join(', ')} dager). Feil sender den tilbake til start. Etter {INTERVALS.length} riktige på rad er den mestret.
      </p>
      <div className="actions">
        <a className={`btn primary ${due.length ? '' : 'disabled'}`} href={due.length ? '#/feilbok/ove' : undefined}>Øv forfalte ({due.length})</a>
        <a className={`btn ${active.length ? '' : 'disabled'}`} href={active.length ? '#/feilbok/ove/alle' : undefined}>Øv alle aktive ({active.length})</a>
      </div>
      {active.length === 0 && <p className="card">Ingen feil ennå. Bra! (Eller: tid for å øve.)</p>}
      {active.length > 0 && (
        <section className="card">
          <h3>Aktive ({active.length})</h3>
          <ul className="errlist">{active.map(row)}</ul>
        </section>
      )}
      {mastered.length > 0 && (
        <section className="card">
          <h3>Mestret ({mastered.length})</h3>
          <ul className="errlist">{mastered.map(row)}</ul>
        </section>
      )}
    </div>
  );
}

export function ErrorReview({ all }: { all: boolean }) {
  const [nonce, setNonce] = useState(0);
  const refs = useMemo(() => {
    const list = all ? loadErrors().filter((e) => !e.mastered).sort((a, b) => a.due - b.due) : dueErrors();
    return list.slice(0, 10).map((e) => { const l = lessonOfTemplate(e.tpl); return { tpl: e.tpl, seed: randomSeed(), level: l ? levelFor(l) : 2 } as const; });
  }, [all, nonce]);
  if (!refs.length)
    return (
      <div className="page">
        <h1>Feilbok</h1>
        <p>Ingen oppgaver å repetere akkurat nå.</p>
        <a className="btn" href="#/feilbok">Tilbake</a>
      </div>
    );
  return <PracticeSession key={nonce} refs={refs} title="Feilbok" mode="review" onAgain={() => setNonce((n) => n + 1)} />;
}
