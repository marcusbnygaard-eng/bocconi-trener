import { useState } from 'react';
import { MATH_TOPICS, SHORT_NAMES } from '../engine/registry';
import type { TopicId } from '../engine/types';
import { fmtPts, fmtTime } from '../lib/scoring';
import { topicStats, weakest } from '../lib/stats';
import { loadAttempts, loadSims, resetAll, type SimRecord } from '../lib/storage';

function SimChart({ sims }: { sims: SimRecord[] }) {
  const W = 360, H = 200, L = 30, R = 10, T = 12, B = 24;
  const n = sims.length;
  const x = (i: number) => (n === 1 ? (L + W - R) / 2 : L + ((W - L - R) * i) / (n - 1));
  const y = (v: number) => T + (H - T - B) * (1 - Math.max(-5, v) / 50);
  const pts = sims.map((s, i) => [x(i), y(s.score)] as const);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="simchart" role="img" aria-label="Simuleringspoeng over tid">
      {[0, 10, 20, 30, 40, 50].map((v) => (
        <g key={v}>
          <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className={v === 30 ? 'target' : 'grid'} />
          <text x={L - 5} y={y(v) + 3} className="axis" textAnchor="end">{v}</text>
        </g>
      ))}
      <text x={W - R} y={y(30) - 4} className="axis target-label" textAnchor="end">mål 30</text>
      {n > 1 && <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="var(--c1)" strokeWidth={2.5} />}
      {pts.map(([px, py], i) => (
        <g key={i}>
          <circle cx={px} cy={py} r={4} fill={sims[i].score >= 30 ? 'var(--good)' : 'var(--c1)'} />
          {(n <= 12 || i === n - 1) && <text x={px} y={py - 8} className="val" textAnchor="middle">{fmtPts(sims[i].score)}</text>}
        </g>
      ))}
      <text x={(L + W - R) / 2} y={H - 6} className="axis" textAnchor="middle">simulering nr. 1–{n}</text>
    </svg>
  );
}

export function Stats() {
  const [, force] = useState(0);
  const stats = topicStats();
  const weak = weakest(stats);
  const sims = loadSims();
  const atts = loadAttempts();
  const total = atts.length;
  const acc = total ? atts.filter((a) => a.res === 1).length / total : 0;
  const order: TopicId[] = [...MATH_TOPICS, 'reading', 'numerical', 'critical'];
  const byTopic = new Map(stats.map((s) => [s.topic, s]));
  return (
    <div className="page">
      <h1>Statistikk</h1>
      <div className="kpis card">
        <div><span>{total}</span><small>oppgaver besvart</small></div>
        <div><span>{Math.round(acc * 100)} %</span><small>treffprosent totalt</small></div>
        <div><span>{sims.length ? fmtPts(Math.max(...sims.map((s) => s.score))) : '–'}</span><small>beste simulering</small></div>
      </div>

      <section className="card">
        <h3>Dine 3 svakeste temaer</h3>
        {weak.length ? (
          <ol className="weak">
            {weak.map((w) => (
              <li key={w.topic}>
                <span>{SHORT_NAMES[w.topic]} — {Math.round(w.recentAcc * 100)} % riktig siste {Math.min(30, w.n)}, snitt {fmtTime(w.avgMs)}</span>
                <a className="btn small" href={`#/ove/${w.topic}`}>Øv</a>
              </li>
            ))}
          </ol>
        ) : (
          <p className="muted">Svar på minst 3 oppgaver i et tema for å få en vurdering.</p>
        )}
      </section>

      <section className="card">
        <h3>Simuleringspoeng over tid</h3>
        {sims.length ? <SimChart sims={sims} /> : <p className="muted">Ingen simuleringer ennå.</p>}
        {sims.length > 0 && (
          <ul className="simlist">
            {sims.slice().reverse().map((s) => (
              <li key={s.id}>
                <a href={`#/sim/resultat/${s.id}`}>
                  <span>{new Date(s.t).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short' })} · {s.correct}/{s.wrong}/{s.blank} (r/f/b)</span>
                  <strong className={s.score >= 30 ? 'good' : ''}>{fmtPts(s.score)}</strong>
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h3>Per tema</h3>
        <table className="stats topics-table">
          <thead><tr><th>Tema</th><th>Antall</th><th>Treff</th><th>Snittid</th></tr></thead>
          <tbody>
            {order.map((t) => {
              const s = byTopic.get(t)!;
              return (
                <tr key={t}>
                  <th><a href={`#/ove/${t}`}>{SHORT_NAMES[t]}</a></th>
                  <td>{s.n}</td>
                  <td>
                    {s.n ? (
                      <div className="accbar"><div style={{ width: `${s.acc * 100}%` }} className={s.acc >= 0.6 ? 'good' : s.acc >= 0.4 ? 'mid' : 'bad'} /><span>{Math.round(s.acc * 100)} %</span></div>
                    ) : '–'}
                  </td>
                  <td>{s.n ? fmtTime(s.avgMs) : '–'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <div className="actions">
        <button
          className="btn ghost danger"
          onClick={() => {
            if (confirm('Slette all statistikk, simuleringer og feilbok?')) {
              resetAll();
              force((x) => x + 1);
            }
          }}
        >
          Nullstill alle data
        </button>
      </div>
    </div>
  );
}
