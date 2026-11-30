import { SHORT_NAMES } from '../engine/registry';
import { fmtPts } from '../lib/scoring';
import { daysLeft, weakest } from '../lib/stats';
import { dueErrors, loadSimNow, loadSims } from '../lib/storage';

export function Home() {
  const sims = loadSims();
  const last = sims[sims.length - 1];
  const best = sims.length ? Math.max(...sims.map((s) => s.score)) : null;
  const due = dueErrors().length;
  const weak = weakest();
  const running = loadSimNow();
  return (
    <div className="page">
      <section className="hero">
        <h1>Bocconi Online Test</h1>
        <p className="muted">50 spørsmål · 75 minutter · mål: <strong>30+ poeng</strong></p>
        <div className="countdown"><strong>{daysLeft()}</strong> dager til midten av januar</div>
      </section>

      {running && running.endsAt > Date.now() && (
        <a className="banner" href="#/sim/pagaende">⏱ Du har en simulering i gang — fortsett</a>
      )}

      <section className="tiles">
        <a className="tile" href="#/ove">
          <h2>Temaøving</h2>
          <p>10 oppgaver, 1,5 min per oppgave, forklaring etter hvert svar.</p>
        </a>
        <a className="tile accent" href="#/sim">
          <h2>Full simulering</h2>
          <p>50 spørsmål på 75 min, tre og tre, uten å gå tilbake. Bocconi-poeng.</p>
        </a>
        <a className="tile" href="#/feilbok">
          <h2>Feilbok {due > 0 && <span className="badge">{due}</span>}</h2>
          <p>{due > 0 ? `${due} oppgave${due > 1 ? 'r' : ''} klar${due > 1 ? 'e' : ''} for repetisjon.` : 'Nye varianter av oppgaver du har bommet på.'}</p>
        </a>
        <a className="tile" href="#/statistikk">
          <h2>Statistikk</h2>
          <p>{last ? `Siste simulering: ${fmtPts(last.score)} · beste: ${fmtPts(best!)}` : 'Treffprosent, tid og utvikling.'}</p>
        </a>
      </section>

      {weak.length > 0 && (
        <section className="card">
          <h3>Dine svakeste temaer</h3>
          <div className="chips">
            {weak.map((w) => (
              <a key={w.topic} className="chip" href={`#/ove/${w.topic}`}>
                {SHORT_NAMES[w.topic]} · {Math.round(w.recentAcc * 100)} %
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
