import { useEffect, useMemo, useState } from 'react';
import { QuestionCard } from '../components/QuestionCard';
import { Rich } from '../components/Rich';
import { generateQuestion } from '../engine/registry';
import { LESSONS, LESSON_META, PASS_MARK, getLesson, levelFor, loadProgress, masteryOf, recordCheck, type Mastery } from '../learn';
import type { Concept, Formula, Lesson } from '../learn/types';
import { formulaExample } from '../learn/formulaExamples';
import { randomSeed } from '../lib/rng';
import { PracticeSession } from './Practice';

export function MasteryBadge({ level }: { level: Mastery }) {
  return <span className={`mastery m-${level.replace(' ', '-')}`}>{level}</span>;
}

export function FormulaItem({ f, lid, compact = false }: { f: Formula; lid: string; compact?: boolean }) {
  const ex = formulaExample(lid, f.c, f.no);
  return (
    <li className="formula">
      <div className="fname">{f.no} <span className="en">(<Rich text={f.en} />)</span></div>
      <div className="ftex"><Rich text={`$\\displaystyle ${f.tex}$`} /></div>
      {!compact && (
        <dl className="fmeta">
          <dt>Bokstavene</dt><dd><Rich text={f.vars} /></dd>
          <dt>Brukes når</dt><dd><Rich text={f.when} /></dd>
          {ex && <><dt>Eksempel</dt><dd className="fex"><Rich text={ex} /></dd></>}
        </dl>
      )}
    </li>
  );
}

/* ---------------- Lesson list ---------------- */
export function LearnHome() {
  const progress = loadProgress();
  return (
    <div className="page">
      <h1>Lær</h1>
      <p className="muted">Fra 1T-nivå og opp. Hver leksjon: forklaring, formelkort, 3 gjennomgåtte eksempler, feller, hurtigmetoder og en sjekk (4 av 5 riktige for å fullføre).</p>
      <a className="banner start" href="#/grunnkurs">🧱 <strong>Start her: Grunnkurs.</strong> Negative tall, brøk, bokstaver, formler og likninger forklart helt fra bunnen.</a>
      <div className="actions"><a className="btn" href="#/formler">📄 Formelark</a></div>
      <ol className="path">
        {LESSON_META.map((m) => {
          const built = !!getLesson(m.id);
          const s = masteryOf(m.id, undefined, progress);
          return (
            <li key={m.id} className={built ? '' : 'soon'}>
              <a href={built ? `#/laer/${m.id}` : undefined}>
                <span className="pn">{m.n}</span>
                <span className="pt">{m.title}{!built && <small> · kommer</small>}</span>
                <MasteryBadge level={s.level} />
              </a>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------- Lesson page ---------------- */
function ConceptBlock({ c, open }: { c: Concept; open: boolean }) {
  const [simple, setSimple] = useState(false);
  return (
    <details className="concept" id={`c-${c.id}`} open={open}>
      <summary>
        <strong>{c.title}</strong>
        <span><Rich text={c.gist} /></span>
      </summary>
      {c.body.map((b, i) => <p key={i}><Rich text={b} /></p>)}
      {simple ? (
        <div className="simpler">{c.everyday.map((p, i) => <p key={i}><Rich text={p} /></p>)}</div>
      ) : (
        <button className="btn small" onClick={() => setSimple(true)}>💡 Forklar enklere</button>
      )}
    </details>
  );
}

function ExampleCard({ tpl, level, lvl, method, seed, n }: { tpl: string; level: string; lvl: 1 | 2 | 3; method: string; seed: number; n: number }) {
  const q = useMemo(() => generateQuestion(tpl, seed, lvl), [tpl, seed, lvl]);
  const [sel, setSel] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => { setSel(null); setShown(false); }, [seed]);
  return (
    <div className="example">
      <div className="exhead"><span className={`lvl lvl-${level}`}>{level}</span> <span className="muted">Eksempel {n}</span></div>
      <p className="method"><strong>Metode:</strong> <Rich text={method} /></p>
      <QuestionCard q={q} number={n} selected={sel} onSelect={shown ? undefined : (i) => setSel(sel === i ? null : i)} reveal={shown} example noLearn />
      {!shown && <button className="btn" onClick={() => setShown(true)}>Vis løsning steg for steg</button>}
    </div>
  );
}

export function LessonPage({ id, focus }: { id: string; focus?: string }) {
  const lesson = getLesson(id);
  const [seed, setSeed] = useState(() => randomSeed());
  useEffect(() => {
    if (focus) setTimeout(() => document.getElementById(`c-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }, [focus]);
  if (!lesson) {
    const meta = LESSON_META.find((m) => m.id === id);
    return (
      <div className="page">
        <h1>{meta ? `Leksjon ${meta.n}: ${meta.title}` : 'Fant ikke leksjonen'}</h1>
        <p>Denne leksjonen er ikke laget ennå. Du kan fortsatt øve på temaet.</p>
        {meta && <a className="btn primary" href={`#/ove/${meta.topics[0]}`}>Øv på temaet</a>}
      </div>
    );
  }
  const s = masteryOf(id);
  const p = loadProgress()[id];
  const idx = LESSONS.indexOf(lesson);
  const next = LESSONS[idx + 1] ?? LESSON_META[idx + 1];
  const jump = (h: string) => document.getElementById(h)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <div className="page lesson">
      <div className="lessonhead">
        <span className="muted">Leksjon {lesson.n} av 13</span>
        <MasteryBadge level={s.level} />
      </div>
      <h1>{lesson.title}</h1>
      <nav className="toc">
        {[['s-forklaring', 'Forklaring'], ['s-formler', 'Formler'], ['s-eksempler', 'Eksempler'], ['s-feller', 'Feller'], ['s-hurtig', 'Hurtigmetoder'], ['s-sjekk', 'Sjekk deg selv']].map(([h, t]) => (
          <button key={h} className="chip" onClick={() => jump(h)}>{t}</button>
        ))}
      </nav>

      {lesson.n <= 4 && <p className="hint">Føles dette vanskelig? Ta <a href="#/grunnkurs">grunnkurset</a> først. Det forklarer bokstaver, brøk og formler fra bunnen.</p>}
      <section id="s-forklaring">
        <p className="intro"><Rich text={lesson.intro} /></p>
        {lesson.concepts.map((c) => <ConceptBlock key={c.id} c={c} open={c.id === focus} />)}
      </section>

      <section id="s-formler" className="card">
        <h2>Formelkort</h2>
        <ul className="formulas">{lesson.formulas.map((f, i) => <FormulaItem key={i} f={f} lid={lesson.id} />)}</ul>
      </section>

      <section id="s-eksempler">
        <div className="sechead"><h2>Gjennomgåtte eksempler</h2><button className="btn small" onClick={() => setSeed(randomSeed())}>🎲 Nye tall</button></div>
        {lesson.examples.map((e, i) => <ExampleCard key={i} n={i + 1} tpl={e.tpl} level={e.level} lvl={e.lvl} method={e.method} seed={seed + i} />)}
      </section>

      <section id="s-feller" className="card">
        <h2>Typiske feller</h2>
        <ul className="tips trap">{lesson.traps.map((t, i) => <li key={i}><strong><Rich text={t.title} /></strong> <Rich text={t.text} /></li>)}</ul>
      </section>

      <section id="s-hurtig" className="card">
        <h2>Hurtigmetoder under tidspress</h2>
        <ul className="tips fast">{lesson.speed.map((t, i) => <li key={i}><strong><Rich text={t.title} /></strong> <Rich text={t.text} /></li>)}</ul>
      </section>

      <section id="s-sjekk" className="card checkcard">
        <h2>Sjekk deg selv</h2>
        <p>5 korte oppgaver. Med <strong>{PASS_MARK} av 5</strong> riktige er leksjonen fullført.{p ? ` Beste så langt: ${p.best}/5${p.passed ? ' ✓' : ''}.` : ''}</p>
        <div className="actions">
          <a className="btn primary" href={`#/laer/${id}/sjekk`}>{p?.passed ? 'Ta sjekken igjen' : 'Start sjekken'}</a>
          <a className="btn" href={`#/ove/${id}`}>Øv 10 oppgaver på dette</a>
        </div>
        {next && <p className="muted">Neste: <a href={`#/laer/${next.id}`}>Leksjon {next.n}: {next.title}</a></p>}
      </section>
    </div>
  );
}

/* ---------------- Self-check ---------------- */
export function LessonCheck({ id }: { id: string }) {
  const lesson = getLesson(id)!;
  const [nonce, setNonce] = useState(0);
  const refs = useMemo(() => lesson.check.map((tpl) => ({ tpl, seed: randomSeed(), level: levelFor(id) })), [lesson, nonce]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <PracticeSession
      key={nonce}
      refs={refs}
      title={`Sjekk: leksjon ${lesson.n}`}
      mode="lesson"
      onAgain={() => setNonce((n) => n + 1)}
      onComplete={(c) => recordCheck(id, c)}
      banner={(c) =>
        c >= PASS_MARK ? (
          <div className="passbox ok">🎉 {c}/5: leksjon {lesson.n} er fullført! <a href={LESSONS[LESSONS.indexOf(lesson) + 1] ? `#/laer/${LESSONS[LESSONS.indexOf(lesson) + 1].id}` : '#/laer'}>Neste leksjon →</a></div>
        ) : (
          <div className="passbox">{c}/5. Du trenger {PASS_MARK}. Les forklaringene til det du bommet på (trykk «Lær dette»), og prøv igjen. <a href={`#/laer/${id}`}>Tilbake til leksjonen</a></div>
        )
      }
    />
  );
}

/* ---------------- Formula sheet ---------------- */
export function FormulaSheet() {
  const [compact, setCompact] = useState(false);
  return (
    <div className="page">
      <h1>Formelark</h1>
      <p className="muted">Alle formlene, samlet per tema. På testen får du ikke ha formelark, så de må sitte i hodet.</p>
      <div className="actions"><button className="btn small" onClick={() => setCompact(!compact)}>{compact ? 'Vis forklaringer' : 'Bare formler (repetisjon)'}</button></div>
      <nav className="toc">
        {LESSONS.map((l) => <button key={l.id} className="chip" onClick={() => document.getElementById(`f-${l.id}`)?.scrollIntoView({ behavior: 'smooth' })}>{l.n}</button>)}
      </nav>
      {LESSONS.map((l: Lesson) => (
        <section key={l.id} id={`f-${l.id}`} className="card">
          <h2><a href={`#/laer/${l.id}`}>{l.n}. {l.title}</a></h2>
          <ul className="formulas">{l.formulas.map((f, i) => <FormulaItem key={i} f={f} lid={l.id} compact={compact} />)}</ul>
        </section>
      ))}
    </div>
  );
}
