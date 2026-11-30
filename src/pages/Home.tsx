import { LESSON_META, getLesson, loadProgress, masteryOf, suggestions } from '../learn';
import { fmtPts } from '../lib/scoring';
import { daysLeft } from '../lib/stats';
import { dueErrors, loadAttempts, loadSims } from '../lib/storage';
import { MasteryBadge } from './Learn';

const ICON = { sim: '⏱', lesson: '📘', errors: '🔁', practice: '✏️' } as const;

export function Home() {
  const sims = loadSims();
  const last = sims[sims.length - 1];
  const best = sims.length ? Math.max(...sims.map((s) => s.score)) : null;
  const due = dueErrors().length;
  const todo = suggestions();
  const attempts = loadAttempts();
  const progress = loadProgress();
  return (
    <div className="page">
      <section className="hero">
        <h1>Bocconi Online Test</h1>
        <p className="muted">50 spørsmål · 75 minutter · mål: <strong>30+ poeng</strong></p>
        <div className="countdown"><strong>{daysLeft()}</strong> dager til midten av januar</div>
      </section>

      <section className="card today">
        <h3>I dag</h3>
        <ol className="todo">
          {todo.map((s, i) => (
            <li key={i} className={i === 0 ? 'first' : ''}>
              <a href={s.href}>
                <span className="ticon">{ICON[s.kind]}</span>
                <span><strong>{s.title}</strong><small>{s.text}</small></span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      <section className="card">
        <div className="sechead"><h3>Læringssti</h3><a href="#/formler" className="small">Formelark →</a></div>
        <ol className="path compact">
          {LESSON_META.map((m) => {
            const s = masteryOf(m.id, attempts, progress);
            const built = !!getLesson(m.id);
            return (
              <li key={m.id}>
                <a href={`#/laer/${m.id}`}>
                  <span className="pn">{m.n}</span>
                  <span className="pt">{m.title.split(':')[0]}{!built && <small> · kommer</small>}</span>
                  <MasteryBadge level={s.level} />
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="tiles">
        <a className="tile" href="#/ove">
          <h2>Temaøving</h2>
          <p>10 oppgaver, 1,5 min per oppgave, forklaring etter hvert svar.</p>
        </a>
        <a className="tile accent" href="#/sim">
          <h2>Full simulering</h2>
          <p>50 spørsmål på 75 min, tre og tre, uten å gå tilbake.</p>
        </a>
        <a className="tile" href="#/feilbok">
          <h2>Feilbok {due > 0 && <span className="badge">{due}</span>}</h2>
          <p>Nye varianter av oppgaver du har bommet på.</p>
        </a>
        <a className="tile" href="#/statistikk">
          <h2>Statistikk</h2>
          <p>{last ? `Siste simulering: ${fmtPts(last.score)} · beste: ${fmtPts(best!)}` : 'Treffprosent, tid og utvikling.'}</p>
        </a>
      </section>
    </div>
  );
}
