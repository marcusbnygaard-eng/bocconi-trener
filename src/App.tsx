import { useEffect, useState } from 'react';
import { Home } from './pages/Home';
import { PracticeSetup, PracticeRoute } from './pages/Practice';
import { SimIntro, SimSession, SimResult } from './pages/Simulation';
import { ErrorBook, ErrorReview } from './pages/ErrorBook';
import { Stats } from './pages/Stats';
import { FormulaSheet, LearnHome, LessonCheck, LessonPage } from './pages/Learn';
import { getLesson } from './learn';
import { BasicModuleView, BasicsHome } from './pages/Basics';


function useHash() {
  const [h, setH] = useState(() => window.location.hash.slice(1) || '/');
  useEffect(() => {
    const on = () => {
      setH(window.location.hash.slice(1) || '/');
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return h;
}

export function App() {
  const path = useHash();
  const seg = path.split('/').filter(Boolean);
  let page: JSX.Element;
  if (seg[0] === 'ove' && seg[1]) page = <PracticeRoute key={path} target={seg[1]} />;
  else if (seg[0] === 'ove') page = <PracticeSetup />;
  else if (seg[0] === 'sim' && seg[1] === 'pagaende') page = <SimSession />;
  else if (seg[0] === 'sim' && seg[1] === 'resultat') page = <SimResult id={seg[2]} />;
  else if (seg[0] === 'sim') page = <SimIntro />;
  else if (seg[0] === 'feilbok' && seg[1] === 'ove') page = <ErrorReview key={path} all={seg[2] === 'alle'} />;
  else if (seg[0] === 'feilbok') page = <ErrorBook />;
  else if (seg[0] === 'statistikk') page = <Stats />;
  else if (seg[0] === 'laer' && seg[1] && seg[2] === 'sjekk' && getLesson(seg[1])) page = <LessonCheck key={path} id={seg[1]} />;
  else if (seg[0] === 'laer' && seg[1]) page = <LessonPage key={seg[1]} id={seg[1]} focus={seg[2]} />;
  else if (seg[0] === 'laer') page = <LearnHome />;
  else if (seg[0] === 'formler') page = <FormulaSheet />;
  else if (seg[0] === 'grunnkurs' && seg[1]) page = <BasicModuleView key={seg[1]} id={seg[1]} />;
  else if (seg[0] === 'grunnkurs') page = <BasicsHome />;
  else page = <Home />;
  const inSim = seg[0] === 'sim' && seg[1] === 'pagaende';
  return (
    <div className="app">
      {!inSim && (
        <nav className="topnav">
          <a href="#/" className="brand">Bocconi<span>trener</span></a>
          <div className="links">
            <a href="#/laer" className={seg[0] === 'laer' || seg[0] === 'formler' || seg[0] === 'grunnkurs' ? 'on' : ''}>Lær</a>
            <a href="#/ove" className={seg[0] === 'ove' ? 'on' : ''}>Øv</a>
            <a href="#/sim" className={seg[0] === 'sim' ? 'on' : ''}>Simuler</a>
            <a href="#/feilbok" className={seg[0] === 'feilbok' ? 'on' : ''}>Feilbok</a>
            <a href="#/statistikk" className={seg[0] === 'statistikk' ? 'on' : ''}>Statistikk</a>
          </div>
        </nav>
      )}
      <main>{page}</main>
    </div>
  );
}
