import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { go } from '../lib/nav';
import { QuestionCard } from '../components/QuestionCard';
import { composeSimulation, samePassage, SIM_LAYOUT, SIM_MINUTES } from '../engine/compose';
import { SHORT_NAMES, generateQuestion } from '../engine/registry';
import type { Question, Section } from '../engine/types';
import { evGuess, fmtPts, fmtTime, pointsFor, resOf, strategy } from '../lib/scoring';
import { addAttempts, loadSimNow, loadSims, saveSim, saveSimNow, updateErrorBook, type SimInProgress, type SimRecord, type SectionScore } from '../lib/storage';
import { useNow } from '../lib/useNow';

const PAGE = 3;
export const SECTION_NAMES: Record<Section, string> = { math: 'Mathematics', reading: 'Reading comprehension', numerical: 'Numerical reasoning', critical: 'Critical thinking' };
const SECTIONS: Section[] = ['math', 'reading', 'numerical', 'critical'];

export function SimIntro() {
  const running = loadSimNow();
  const start = () => {
    const now = Date.now();
    const st: SimInProgress = {
      id: String(now),
      startedAt: now,
      endsAt: now + SIM_MINUTES * 60_000,
      items: composeSimulation().map((r) => ({ ...r, answer: null, eliminated: [], ms: 0 })),
      page: 0,
      pageStartedAt: now,
    };
    saveSimNow(st);
    go('/sim/pagaende');
  };
  return (
    <div className="page">
      <h1>Full simulering</h1>
      <div className="card rules">
        <ul>
          <li><strong>50 spørsmål, 75 minutter</strong>, blandet etter tema og vanskelighetsgrad slik Bocconi beskriver testen: Mathematics {SIM_LAYOUT.math}, Reading {SIM_LAYOUT.reading}, Numerical reasoning {SIM_LAYOUT.numerical}, Critical thinking {SIM_LAYOUT.critical}.</li>
          <li>Spørsmålene kommer <strong>tre og tre</strong>. Etter «Neste» kan du <strong>ikke gå tilbake</strong>.</li>
          <li>Poeng: <strong>+1</strong> riktig, <strong>0</strong> blankt, <strong>−0,2</strong> feil. Critical thinking med 3 alternativer: <strong>−0,33</strong> feil.</li>
          <li>Trykk på et valgt svar for å fjerne det (blankt). Bruk <strong>✕</strong> for å utelukke alternativer — det brukes i strategianalysen etterpå.</li>
          <li>Ingen kalkulator eller formelark på den ekte testen. Øv uten.</li>
          <li>Simuleringen lagres underveis; lukker du appen, fortsetter klokka å gå.</li>
        </ul>
      </div>
      {running && running.endsAt > Date.now() ? (
        <div className="actions">
          <a className="btn primary" href="#/sim/pagaende">Fortsett pågående ({fmtTime(running.endsAt - Date.now())} igjen)</a>
        </div>
      ) : (
        <div className="actions">
          <button className="btn primary big" onClick={start}>Start simulering</button>
        </div>
      )}
      <SimHistory />
    </div>
  );
}

function SimHistory() {
  const sims = loadSims().slice().reverse();
  if (!sims.length) return null;
  return (
    <section className="card">
      <h3>Tidligere simuleringer</h3>
      <ul className="simlist">
        {sims.map((s) => (
          <li key={s.id}>
            <a href={`#/sim/resultat/${s.id}`}>
              <span>{new Date(s.t).toLocaleDateString('nb-NO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              <strong className={s.score >= 30 ? 'good' : ''}>{fmtPts(s.score)}</strong>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

function buildRecord(st: SimInProgress, qs: Question[], end: number): SimRecord {
  const bySection = Object.fromEntries(SECTIONS.map((s) => [s, { n: 0, correct: 0, wrong: 0, blank: 0, score: 0 } as SectionScore])) as Record<Section, SectionScore>;
  let correct = 0, wrong = 0, blank = 0, score = 0, lost = 0;
  qs.forEach((q, i) => {
    const a = st.items[i].answer;
    const b = bySection[q.section];
    const p = pointsFor(q, a);
    b.n++;
    b.score += p;
    score += p;
    if (a === null) { blank++; b.blank++; }
    else if (a === q.correct) { correct++; b.correct++; }
    else { wrong++; b.wrong++; lost += q.penalty; }
  });
  return { id: st.id, t: st.startedAt, durationMs: Math.min(end, st.endsAt) - st.startedAt, score, correct, wrong, blank, lost, bySection, items: st.items };
}

export function SimSession() {
  const [st, setSt] = useState<SimInProgress | null>(() => loadSimNow());
  const qs = useMemo(() => (st ? st.items.map((i) => generateQuestion(i.tpl, i.seed, i.level ?? 2)) : []), [st?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [confirm, setConfirm] = useState<'next' | 'finish' | null>(null);
  const finished = useRef(false);
  const now = useNow(500);

  const update = (fn: (s: SimInProgress) => void) =>
    setSt((prev) => {
      if (!prev) return prev;
      const nx: SimInProgress = JSON.parse(JSON.stringify(prev));
      fn(nx);
      saveSimNow(nx);
      return nx;
    });

  const finish = useCallback(
    (s: SimInProgress) => {
      if (finished.current) return;
      finished.current = true;
      const end = Date.now();
      const fin: SimInProgress = JSON.parse(JSON.stringify(s));
      const onPage = fin.items.slice(fin.page * PAGE, fin.page * PAGE + PAGE);
      const spent = Math.max(0, Math.min(end, fin.endsAt) - fin.pageStartedAt);
      onPage.forEach((it) => (it.ms += spent / onPage.length));
      const rec = buildRecord(fin, qs, end);
      saveSim(rec);
      addAttempts(qs.map((q, i) => ({ t: end, tpl: q.templateId, topic: q.topic, res: resOf(q, fin.items[i].answer), ms: fin.items[i].ms, mode: 'sim' as const, lvl: q.level })));
      updateErrorBook(qs.map((q, i) => ({ tpl: q.templateId, topic: q.topic, res: resOf(q, fin.items[i].answer) })), false);
      saveSimNow(null);
      go(`/sim/resultat/${rec.id}`);
    },
    [qs],
  );

  useEffect(() => {
    if (st && now >= st.endsAt) finish(st);
  }, [now, st, finish]);

  if (!st) {
    return (
      <div className="page">
        <p>Ingen simulering i gang.</p>
        <a className="btn primary" href="#/sim">Til simulering</a>
      </div>
    );
  }

  const pages = Math.ceil(qs.length / PAGE);
  const from = st.page * PAGE;
  const idxs = Array.from({ length: Math.min(PAGE, qs.length - from) }, (_, k) => from + k);
  const remaining = st.endsAt - now;
  const answered = st.items.filter((i) => i.answer !== null).length;
  const last = st.page >= pages - 1;
  const sections = [...new Set(idxs.map((i) => SECTION_NAMES[qs[i].section]))].join(' / ');

  const goNext = () => {
    setConfirm(null);
    if (last) return finish(st);
    update((s) => {
      const t = Date.now();
      const onPage = s.items.slice(s.page * PAGE, s.page * PAGE + PAGE);
      onPage.forEach((it) => (it.ms += (t - s.pageStartedAt) / onPage.length));
      s.page += 1;
      s.pageStartedAt = t;
    });
    window.scrollTo(0, 0);
  };

  return (
    <div className="page session sim">
      <div className="sessionbar simbar">
        <span>Side {st.page + 1}/{pages}</span>
        <span>Besvart {answered}/{qs.length}</span>
        <span className={`clock ${remaining < 5 * 60_000 ? 'over' : ''}`}>⏱ {fmtTime(remaining)}</span>
      </div>
      <div className="progress"><div style={{ width: `${(st.page / pages) * 100}%` }} /></div>
      <div className="sectionlabel">{sections}</div>
      {idxs.map((i, k) => (
        <QuestionCard
          key={qs[i].uid}
          q={qs[i]}
          number={i + 1}
          selected={st.items[i].answer}
          eliminated={st.items[i].eliminated}
          showPassage={k === 0 || !samePassage(qs[i - 1], qs[i])}
          onSelect={(o) => update((s) => { s.items[i].answer = s.items[i].answer === o ? null : o; })}
          onEliminate={(o) =>
            update((s) => {
              const it = s.items[i];
              it.eliminated = it.eliminated.includes(o) ? it.eliminated.filter((x) => x !== o) : [...it.eliminated, o];
              if (it.answer === o) it.answer = null;
            })
          }
        />
      ))}
      <div className="actions sticky">
        {confirm ? (
          <div className="confirm">
            <span>{confirm === 'finish' || last ? 'Levere prøven nå?' : 'Gå videre? Du kan ikke gå tilbake.'}</span>
            <button className="btn" onClick={() => setConfirm(null)}>Avbryt</button>
            <button className="btn primary" onClick={() => (confirm === 'finish' ? finish(st) : goNext())}>{confirm === 'finish' || last ? 'Lever' : 'Ja, neste'}</button>
          </div>
        ) : (
          <>
            {!last && <button className="btn ghost" onClick={() => setConfirm('finish')}>Lever nå</button>}
            <button className="btn primary" onClick={() => setConfirm('next')}>{last ? 'Lever prøven' : 'Neste →'}</button>
          </>
        )}
      </div>
    </div>
  );
}

export function SimResult({ id }: { id: string }) {
  const rec = loadSims().find((s) => s.id === id);
  const qs = useMemo(() => (rec ? rec.items.map((i) => generateQuestion(i.tpl, i.seed, i.level ?? 2)) : []), [rec?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const [filter, setFilter] = useState<'all' | 'wrong' | 'blank'>('all');
  if (!rec) return <div className="page"><p>Fant ikke simuleringen.</p></div>;
  const answers = rec.items.map((i) => i.answer);
  const s = strategy(qs, answers, rec.items.map((i) => i.eliminated));
  const answeredN = rec.correct + rec.wrong;
  const secTime = (sec: Section) => {
    const its = rec.items.filter((_, i) => qs[i].section === sec);
    return its.reduce((a, b) => a + b.ms, 0);
  };
  const shown = qs.map((q, i) => [q, i] as const).filter(([q, i]) => filter === 'all' || (filter === 'blank' ? answers[i] === null : answers[i] !== null && answers[i] !== q.correct));
  return (
    <div className="page">
      <h1>Resultat</h1>
      <div className={`scorebox ${rec.score >= 30 ? 'goal' : ''}`}>
        <div className="big">{fmtPts(rec.score)}<small> / 50</small></div>
        <div>{rec.correct} riktige · {rec.wrong} feil · {rec.blank} blanke · tid brukt {fmtTime(rec.durationMs)}</div>
        <div className="goalline">{rec.score >= 30 ? '🎯 Over målet på 30!' : `${fmtPts(30 - rec.score)} poeng under målet på 30`}</div>
      </div>

      <section className="card">
        <h3>Per del</h3>
        <table className="stats">
          <thead><tr><th>Del</th><th>Riktige</th><th>Feil</th><th>Blanke</th><th>Poeng</th><th>Tid</th></tr></thead>
          <tbody>
            {SECTIONS.map((sec) => {
              const b = rec.bySection[sec];
              return (
                <tr key={sec}>
                  <th>{SECTION_NAMES[sec]}</th><td>{b.correct}/{b.n}</td><td>{b.wrong}</td><td>{b.blank}</td><td>{fmtPts(b.score)}</td><td>{fmtTime(secTime(sec))}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section className="card strategy">
        <h3>Strategitrening</h3>
        <div className="kpis">
          <div><span className="neg">−{fmtPts(s.lostOnWrong)}</span><small>tapt på {s.wrongCount} feil svar</small></div>
          <div><span className={s.elimGain >= 0 ? 'pos' : 'neg'}>{s.elimGain >= 0 ? '+' : ''}{fmtPts(s.elimGain)}</span><small>forventet ved å gjette der du hadde utelukket ≥1 alternativ ({s.elimBlanks} blanke)</small></div>
          <div><span className="pos">+{fmtPts(s.blindGain)}</span><small>forventet ved blind gjetting på alle {s.blanks} blanke</small></div>
        </div>
        <ul>
          <li>Treffsikkerhet når du svarte: <strong>{answeredN ? Math.round((rec.correct / answeredN) * 100) : 0} %</strong>. Med −0,2 per feil lønner det seg å svare så lenge sjansen for riktig er over 1/6 (17 %).</li>
          {s.elimBlanks > 0 && (
            <li>
              På {s.elimBlanks} blanke spørsmål hadde du utelukket alternativer. Riktig svar var fortsatt blant de gjenværende i {s.elimCorrectKept} av dem. Å gjette der ville gitt <strong>{s.elimGain >= 0 ? '+' : ''}{fmtPts(s.elimGain)}</strong> poeng i forventning{s.elimGain < 0 ? ' — du utelukket for ofte riktig svar.' : '.'}
            </li>
          )}
          {s.elimBlanks === 0 && s.blanks > 0 && <li>Du utelukket ingen alternativer på de blanke spørsmålene. Neste gang: trykk ✕ på alternativer du kan avvise, så ser du om gjetting hadde lønnet seg.</li>}
          {rec.score + s.lostOnWrong >= 30 && rec.score < 30 && <li>Hadde du latt de feile svarene stå blanke, ville du hatt {fmtPts(rec.score + s.lostOnWrong)} — over målet. Se etter mønstre i feilene nedenfor.</li>}
        </ul>
        <table className="stats ev">
          <thead><tr><th>Forventet verdi av å gjette</th><th>5 alternativer (−0,2)</th><th>3 alternativer (−0,33)</th></tr></thead>
          <tbody>
            {[0, 1, 2, 3].map((k) => (
              <tr key={k}>
                <th>{k === 0 ? 'Blindt' : `${k} utelukket`}</th>
                <td>{fmtPts(evGuess(5 - k, 0.2))}</td>
                <td>{k < 2 ? fmtPts(evGuess(3 - k, 0.33)) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <h2 className="sub">Gjennomgang</h2>
      <div className="filters">
        {(['all', 'wrong', 'blank'] as const).map((f) => (
          <button key={f} className={`chip ${filter === f ? 'on' : ''}`} onClick={() => setFilter(f)}>{{ all: 'Alle', wrong: `Feil (${rec.wrong})`, blank: `Blanke (${rec.blank})` }[f]}</button>
        ))}
      </div>
      {shown.map(([q, i]) => (
        <details key={q.uid} className="review">
          <summary className={answers[i] === null ? 'blank' : answers[i] === q.correct ? 'right' : 'wrong'}>
            {i + 1}. {SHORT_NAMES[q.topic]} — {answers[i] === null ? 'blank' : answers[i] === q.correct ? 'riktig' : 'feil'}
          </summary>
          <QuestionCard q={q} number={i + 1} selected={answers[i]} eliminated={rec.items[i].eliminated} reveal />
        </details>
      ))}
    </div>
  );
}
