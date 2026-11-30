import { useEffect } from 'react';
import { learnTarget } from '../learn';
import { formulaExample } from '../learn/formulaExamples';
import { Rich } from './Rich';

/** Bottom sheet with the concept behind a template, opened from "Lær dette". */
export function LearnSheet({ tpl, onClose }: { tpl: string; onClose: () => void }) {
  const t = learnTarget(tpl);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  if (!t) return null;
  const { lesson, concept } = t;
  const formulas = lesson.formulas.filter((f) => f.c === concept.id);
  const traps = lesson.traps.filter((x) => x.c === concept.id);
  return (
    <div className="sheetwrap" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={concept.title} onClick={(e) => e.stopPropagation()}>
        <div className="sheethead">
          <span className="muted">Leksjon {lesson.n}: {lesson.title}</span>
          <button className="x" onClick={onClose} aria-label="Lukk">✕</button>
        </div>
        <h2>{concept.title}</h2>
        <p className="gist"><Rich text={concept.gist} /></p>
        {concept.body.map((b, i) => <p key={i}><Rich text={b} /></p>)}
        <div className="simpler">
          <div className="stepshead">💡 Enklere forklart</div>
          {concept.everyday.map((p, i) => <p key={i}><Rich text={p} /></p>)}
        </div>
        {formulas.length > 0 && (
          <ul className="formulas">
            {formulas.map((f, i) => (
              <li key={i} className="formula">
                <div className="fname">{f.no} <span className="en">(<Rich text={f.en} />)</span></div>
                <div className="ftex"><Rich text={`$\\displaystyle ${f.tex}$`} /></div>
                <dl className="fmeta"><dt>Bokstavene</dt><dd><Rich text={f.vars} /></dd><dt>Brukes når</dt><dd><Rich text={f.when} /></dd>{formulaExample(lesson.id, f.c, f.no) && <><dt>Eksempel</dt><dd className="fex"><Rich text={formulaExample(lesson.id, f.c, f.no)!} /></dd></>}</dl>
              </li>
            ))}
          </ul>
        )}
        {traps.length > 0 && (
          <ul className="tips trap">
            {traps.map((x, i) => <li key={i}><strong><Rich text={x.title} /></strong> <Rich text={x.text} /></li>)}
          </ul>
        )}
        <div className="actions">
          <a className="btn" href={`#/laer/${lesson.id}/${concept.id}`} onClick={onClose}>Åpne hele leksjonen</a>
          <button className="btn primary" onClick={onClose}>Tilbake til oppgaven</button>
        </div>
      </div>
    </div>
  );
}
