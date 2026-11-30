import { Frac } from '../../lib/frac';
import { par, poly, setTex, signed, sqrtTex } from '../../lib/fmt';
import { F, L, N, S, T, X, st, w } from '../opt';
import { approx } from '../mathutil';
import type { Opt, Template } from '../types';

const lineOpt = (mm: Frac, q: Frac): Opt => ({ text: `$y = ${poly([mm, q])}$`, key: `ln:${mm.value.toFixed(6)},${q.value.toFixed(6)}` });
const pt = (a: number | Frac, b: number | Frac) => L(`(${typeof a === 'number' ? a : a.tex()},\\ ${typeof b === 'number' ? b : b.tex()})`);
const sq = (n: number) => X(sqrtTex(n), Math.sqrt(n));
const term = (c: number, v: string) => (c === 0 ? '' : ` ${c < 0 ? '-' : '+'} ${Math.abs(c) === 1 ? '' : Math.abs(c)}${v}`);
const COUNT = ['No points in common', 'Exactly one point (tangent)', 'Exactly two points', 'Exactly three points', 'Infinitely many points'];

export const analytic: Template[] = [
  {
    id: 'ag-line-two-points',
    topic: 'analytic',
    name: 'Linje gjennom to punkter',
    levels: [1, 2, 3],
    gen(r, level) {
      let x1, y1, x2, y2;
      do [x1, y1, x2, y2] = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)];
      while (x1 === x2 || y1 === y2);
      const mm = new Frac(y2 - y1, x2 - x1);
      const q = mm.mul(-x1).add(y1);
      const slopeStep = st(`Stigningstall: $m = \\dfrac{y_2 - y_1}{x_2 - x_1} = \\dfrac{${y2} - ${par(y1)}}{${x2} - ${par(x1)}} = ${mm.tex()}$.`, 'Stigningstallet er hvor mye $y$ endrer seg når $x$ øker med $1$: «opp delt på bort».');
      if (level === 1)
        return {
          prompt: `What is the slope of the line through $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$?`,
          correct: F(mm),
          distractors: [
            w(F(new Frac(x2 - x1, y2 - y1)), 'Brøken er snudd. Det er endring i $y$ **over** endring i $x$.'),
            w(F(mm.neg()), 'Fortegnsfeil. Trekk fra i samme rekkefølge oppe og nede (B minus A, eller A minus B).'),
            w(F(new Frac(y2 + y1, x2 + x1 === 0 ? 1 : x2 + x1)), 'Du la sammen koordinatene. Stigningstallet bruker **differanser**.'),
            w(F(new Frac(y2 - y1, x1 - x2)), 'Du trakk fra i ulik rekkefølge oppe og nede.'),
          ],
          fallback: (i) => w(F(mm.add(i + 1)), 'Regn ut $\\Delta y / \\Delta x$.'),
          explanation: [slopeStep],
          check: () => mm.mul(x2 - x1).eq(y2 - y1),
        };
      if (level === 3) {
        const xi = q.div(mm).neg();
        return {
          prompt: `The line through $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$ crosses the $x$-axis at $x =$`,
          correct: F(xi),
          distractors: [
            w(F(q), `$${q.tex()}$ er der linja krysser $y$-aksen. På $x$-aksen er $y = 0$.`),
            w(F(xi.neg()), 'Fortegnsfeil når du løser $0 = mx + q$.'),
            w(F(q.mul(mm).neg()), 'Du ganget med stigningstallet i stedet for å dele.'),
            w(F(mm), 'Dette er stigningstallet.'),
          ],
          fallback: (i) => w(F(xi.add(i + 1)), 'Sett $y = 0$ og løs.'),
          explanation: [slopeStep, st(`Konstantledd: $q = y_1 - mx_1 = ${q.tex()}$, så $y = ${poly([mm, q])}$.`, 'Sett inn ett av punktene for å finne $q$.'), st(`$x$-aksen: $y = 0 \\Rightarrow x = -\\dfrac{q}{m} = ${xi.tex()}$.`, 'Alle punkter på $x$-aksen har $y$-koordinat $0$.')],
          check: () => mm.mul(xi).add(q).eq(0),
        };
      }
      const inv = new Frac(x2 - x1, y2 - y1);
      return {
        prompt: `Which is the equation of the line through $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$?`,
        correct: lineOpt(mm, q),
        distractors: [
          w(lineOpt(inv, inv.mul(-x1).add(y1)), 'Stigningstallet er snudd ($\\Delta x/\\Delta y$). Det skal være $\\Delta y/\\Delta x$.'),
          w(lineOpt(mm.neg(), mm.mul(x1).add(y1)), 'Fortegnsfeil i stigningstallet.'),
          w(lineOpt(mm, q.neg()), 'Fortegnsfeil i konstantleddet. Sett inn et av punktene og sjekk.'),
          w(lineOpt(mm, new Frac(y1)), `$q$ er ikke $y_1$. $q$ er $y$-verdien der $x = 0$, ikke der $x = ${x1}$.`),
          w(lineOpt(mm, mm.mul(x1).add(y1)), 'Fortegnsfeil: $q = y_1 - mx_1$, ikke $y_1 + mx_1$.'),
        ],
        fallback: (i) => w(lineOpt(mm, q.add(i + 1)), 'Sett inn punktene for å sjekke.'),
        explanation: [slopeStep, st(`Konstantledd: $q = y_1 - mx_1 = ${y1} - \\left(${mm.tex()}\\right)\\cdot${par(x1)} = ${q.tex()}$.`, 'Punktet $A$ ligger på linja, så $y_1 = mx_1 + q$.'), st(`$y = ${poly([mm, q])}$. Sjekk med $B$.`, 'Setter du inn det andre punktet, avslører du regnefeil.')],
        check: () => mm.mul(x1).add(q).eq(y1) && mm.mul(x2).add(q).eq(y2),
      };
    },
  },
  {
    id: 'ag-perpendicular',
    topic: 'analytic',
    name: 'Parallelle og normale linjer',
    levels: [1, 2, 3],
    gen(r, level) {
      const mm = new Frac(r.intNZ(-4, 4), r.int(1, 3));
      const mp = new Frac(-1).div(mm);
      if (level === 1) {
        const par2 = r.bool(0.4);
        const ans = par2 ? mm : mp;
        return {
          prompt: `A line has slope $${mm.tex()}$. What is the slope of a line ${par2 ? 'parallel' : 'perpendicular'} to it?`,
          correct: F(ans),
          distractors: par2
            ? [w(F(mp), 'Dette er stigningstallet til en **normal** (vinkelrett) linje. Parallelle linjer har samme stigning.'), w(F(mm.neg()), 'Parallelle linjer har **samme** stigningstall, også samme fortegn.'), w(F(new Frac(1).div(mm)), 'Parallelle linjer har samme stigningstall.'), w(N(0), 'Parallelle linjer har samme stigningstall.')]
            : [w(F(mm), 'Dette gir en **parallell** linje.'), w(F(new Frac(1).div(mm)), 'Du må både snu brøken **og** skifte fortegn: $m_1m_2 = -1$.'), w(F(mm.neg()), 'Du må både snu brøken og skifte fortegn.'), w(N(0), '$0$ er stigningen til en vannrett linje.')],
          fallback: (i) => w(F(ans.add(i + 1)), 'Bruk regelen for parallelle eller normale linjer.'),
          explanation: par2 ? [st(`Parallelle linjer har samme stigningstall: $${mm.tex()}$.`, 'Samme helning betyr at linjene aldri krysser.')] : [st(`Normale linjer: $m_1\\cdot m_2 = -1$, så $m_2 = -\\dfrac{1}{${mm.tex()}} = ${mp.tex()}$.`, 'Snu brøken og bytt fortegn. Å dreie en linje $90^\\circ$ bytter om «opp» og «bort» og snur retningen.')],
          check: () => (par2 ? true : mm.mul(mp).eq(-1)),
        };
      }
      const x0 = r.intNZ(-5, 5), y0 = r.int(-6, 6);
      const through = (s: Frac) => lineOpt(s, s.mul(-x0).add(y0));
      let given: string;
      if (level === 3) {
        // given as a x + b y = c with slope mm = -a/b
        const a = -mm.n, b = mm.d, c = r.int(-9, 9);
        given = `${a === 1 ? '' : a === -1 ? '-' : a}x${term(b, 'y')} = ${c}`;
      } else given = `y = ${poly([mm, r.int(-6, 6)])}`;
      return {
        prompt: `Which line is perpendicular to $${given}$ and passes through $P(${x0}, ${y0})$?`,
        correct: through(mp),
        distractors: [
          w(through(mm), 'Denne linja er **parallell** med den gitte linja.'),
          w(through(new Frac(1).div(mm)), 'Du snudde brøken, men glemte å skifte fortegn.'),
          w(through(mm.neg()), 'Du skiftet fortegn, men glemte å snu brøken.'),
          w(lineOpt(mp, mp.mul(x0).add(y0)), `Riktig stigningstall, men linja går ikke gjennom $P$. Sjekk: $q = y_0 - mx_0$.`),
          ...(level === 3 ? [w(through(new Frac(-mm.d, mm.n === 0 ? 1 : mm.n).neg()), 'Du leste av stigningstallet feil fra formen $ax + by = c$. Løs for $y$: $m = -\\frac{a}{b}$.')] : []),
        ],
        fallback: (i) => w(lineOpt(mp, mp.mul(-x0).add(y0 + i + 1)), 'Sjekk at linja går gjennom $P$.'),
        explanation: [
          ...(level === 3 ? [st(`Løs for $y$: den gitte linja har stigningstall $${mm.tex()}$.`, 'Stigningstallet leses lettest av når linja står på formen $y = mx + q$.')] : []),
          st(`Normal: $m_2 = -\\dfrac{1}{${mm.tex()}} = ${mp.tex()}$.`, 'Vinkelrette linjer har $m_1 m_2 = -1$.'),
          st(`Gjennom $P$: $y - ${par(y0)} = ${mp.tex()}(x - ${par(x0)})$, altså $y = ${poly([mp, mp.mul(-x0).add(y0)])}$.`, 'Ettpunktsformelen gir linja direkte når vi kjenner et punkt og stigningstallet.'),
        ],
        check: () => mm.mul(mp).eq(-1) && mp.mul(x0).add(mp.mul(-x0).add(y0)).eq(y0),
      };
    },
  },
  {
    id: 'ag-distance',
    topic: 'analytic',
    name: 'Avstand og midtpunkt',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const [dx0, dy0] = r.pick([[3, 4], [6, 8], [5, 12], [8, 6], [4, 3]] as const);
        const x1 = r.int(-6, 6), y1 = r.int(-6, 6), x2 = x1 + dx0 * r.sign(), y2 = y1 + dy0 * r.sign();
        const d = Math.hypot(dx0, dy0);
        return {
          prompt: `What is the distance between $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$?`,
          correct: N(d),
          distractors: [w(N(dx0 + dy0), 'Du la sammen avstanden bortover og oppover. Den rette avstanden er hypotenusen, som er kortere.'), w(N(d * d), 'Du glemte kvadratroten.'), w(sq(Math.abs(dx0 * dx0 - dy0 * dy0)), 'Det skal være **pluss** under rota: $(\\Delta x)^2 + (\\Delta y)^2$.'), w(N(Math.max(dx0, dy0)), 'Avstanden er lengre enn begge kateter.')],
          fallback: (i) => w(N(d + i + 1), 'Bruk Pytagoras.'),
          explanation: [st(`$\\Delta x = ${dx0}$, $\\Delta y = ${dy0}$ (i absoluttverdi).`, 'Avstanden mellom punktene er hypotenusen i en rettvinklet trekant med disse katetene.'), st(`$d = \\sqrt{${dx0}^2 + ${dy0}^2} = \\sqrt{${d * d}} = ${d}$.`, 'Pytagoras: $a^2 + b^2 = c^2$.')],
          check: () => approx(Math.hypot(x2 - x1, y2 - y1), d),
        };
      }
      if (level === 3) {
        const [dx, dy] = r.pick([[3, 4], [4, 3], [6, 8], [5, 12], [8, 6]] as const);
        const x1 = r.int(-4, 4), y2 = r.int(-5, 5), x2 = x1 + dx;
        const d = Math.hypot(dx, dy);
        return {
          prompt: `The distance between $A(${x1}, k)$ and $B(${x2}, ${y2})$ is $${d}$. What are the possible values of $k$?`,
          correct: S(setTex([y2 - dy, y2 + dy]), [y2 - dy, y2 + dy]),
          distractors: [
            w(S(setTex([y2 + dy]), [y2 + dy]), `Du glemte den andre løsningen: $(k - ${par(y2)})^2 = ${dy * dy}$ gir **to** verdier.`),
            w(S(setTex([y2 - d, y2 + d]), [y2 - d, y2 + d]), `Du brukte hele avstanden $${d}$ som vertikal avstand. Den vertikale delen er bare $\\sqrt{${d * d} - ${dx * dx}} = ${dy}$.`),
            w(S(setTex([-y2 - dy, -y2 + dy]), [-y2 - dy, -y2 + dy]), 'Fortegnsfeil i $y$-koordinaten.'),
            w(T('No such k exists'), 'Den horisontale avstanden er mindre enn den totale, så det finnes løsninger.'),
          ],
          fallback: (i) => w(S(setTex([y2 - dy - i - 1, y2 + dy + i + 1]), [y2 - dy - i - 1, y2 + dy + i + 1]), 'Sett opp avstandsformelen og løs for $k$.'),
          explanation: [
            st(`$(${x2} - ${par(x1)})^2 + (k - ${par(y2)})^2 = ${d}^2$.`, 'Avstandsformelen i kvadrert form.'),
            st(`$${dx * dx} + (k - ${par(y2)})^2 = ${d * d} \\Rightarrow (k - ${par(y2)})^2 = ${dy * dy}$.`, 'Trekk fra det kjente leddet.'),
            st(`$k - ${par(y2)} = \\pm ${dy}$, så $k = ${y2 - dy}$ eller $k = ${y2 + dy}$.`, 'Punktet kan ligge over eller under $B$. Det gir to svar.'),
          ],
          check: () => [y2 - dy, y2 + dy].every((k) => approx(Math.hypot(x2 - x1, y2 - k), d)),
        };
      }
      let x1, y1, x2, y2;
      do [x1, y1, x2, y2] = [r.int(-8, 8), r.int(-8, 8), r.int(-8, 8), r.int(-8, 8)];
      while (x1 === x2 || y1 === y2);
      const dx = x2 - x1, dy = y2 - y1;
      if (r.bool(0.35)) {
        const mx = new Frac(x1 + x2, 2), my = new Frac(y1 + y2, 2);
        return {
          prompt: `What is the midpoint of the segment from $A(${x1}, ${y1})$ to $B(${x2}, ${y2})$?`,
          correct: pt(mx, my),
          distractors: [w(pt(new Frac(dx, 2), new Frac(dy, 2)), 'Du tok halve **differansen**. Midtpunktet er gjennomsnittet: $\\frac{x_1 + x_2}{2}$.'), w(pt(x1 + x2, y1 + y2), 'Du glemte å dele på $2$.'), w(pt(my, mx), 'Koordinatene er byttet om.'), w(pt(mx.neg(), my), 'Fortegnsfeil i $x$-koordinaten.')],
          fallback: (i) => w(pt(mx.add(i + 1), my), 'Midtpunkt er gjennomsnittet av koordinatene.'),
          explanation: [st(`Midtpunkt $= \\left(\\dfrac{${x1} + ${par(x2)}}{2}, \\dfrac{${y1} + ${par(y2)}}{2}\\right) = \\left(${mx.tex()}, ${my.tex()}\\right)$.`, 'Midtpunktet ligger «halvveis», så hver koordinat er gjennomsnittet.')],
          check: () => mx.mul(2).eq(x1 + x2) && my.mul(2).eq(y1 + y2),
        };
      }
      const d2 = dx * dx + dy * dy;
      const sx = (x1 + x2) ** 2 + (y1 + y2) ** 2;
      const diff = Math.abs(dx * dx - dy * dy);
      return {
        prompt: `What is the distance between $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$?`,
        correct: sq(d2),
        distractors: [
          w(N(Math.abs(dx) + Math.abs(dy)), 'Du la sammen avstanden bortover og oppover. Den rette avstanden er hypotenusen.'),
          w(N(d2), 'Du glemte kvadratroten.'),
          ...(diff > 0 ? [w(sq(diff), 'Det skal være **pluss** mellom kvadratene.')] : []),
          ...(sx > 0 ? [w(sq(sx), 'Du la sammen koordinatene i stedet for å trekke dem fra.')] : []),
          w(sq(d2 + 2), 'Regn kvadratene på nytt.'),
        ],
        fallback: (i) => w(sq(d2 + 3 + i), 'Bruk avstandsformelen.'),
        explanation: [st(`$\\Delta x = ${dx}$, $\\Delta y = ${dy}$.`, 'Avstanden er hypotenusen i trekanten med disse katetene.'), st(`$d = \\sqrt{${par(dx)}^2 + ${par(dy)}^2} = \\sqrt{${d2}} = ${sqrtTex(d2)}$.`, 'Pytagoras. Forenkle rota ved å trekke ut kvadrattall.')],
        check: () => approx(Math.hypot(x2 - x1, y2 - y1), Math.sqrt(d2)),
      };
    },
  },
  {
    id: 'ag-circle',
    topic: 'analytic',
    name: 'Sirkelens likning',
    levels: [1, 2, 3],
    gen(r, level) {
      const o = (a: number | Frac, b: number | Frac, rt: string) => L(`C(${typeof a === 'number' ? a : a.tex()},\\ ${typeof b === 'number' ? b : b.tex()}),\\ r = ${rt}`);
      if (level === 3) {
        let x1, y1, x2, y2;
        do [x1, y1, x2, y2] = [r.int(-6, 6), r.int(-6, 6), r.int(-6, 6), r.int(-6, 6)];
        while ((x1 === x2 && y1 === y2) || (x1 + x2) % 2 !== 0 || (y1 + y2) % 2 !== 0);
        const h = (x1 + x2) / 2, k = (y1 + y2) / 2;
        const r2 = (x2 - h) ** 2 + (y2 - k) ** 2, d2 = (x2 - x1) ** 2 + (y2 - y1) ** 2;
        return {
          prompt: `A circle has diameter $AB$ with $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$. Find its centre and radius.`,
          correct: o(h, k, sqrtTex(r2)),
          distractors: [w(o(h, k, sqrtTex(d2)), 'Du brukte hele diameteren som radius. Radius er halvparten.'), w(o((x2 - x1) / 2, (y2 - y1) / 2, sqrtTex(r2)), 'Sentrum er midtpunktet, altså **gjennomsnittet** av koordinatene, ikke halve differansen.'), w(o(h, k, String(r2)), 'Du glemte kvadratroten.'), w(o(-h, -k, sqrtTex(r2)), 'Fortegnsfeil i sentrum.')],
          fallback: (i) => w(o(h + i + 1, k, sqrtTex(r2)), 'Sentrum er midtpunktet av diameteren.'),
          explanation: [st(`Sentrum er midtpunktet av $AB$: $(${h}, ${k})$.`, 'En diameter går gjennom sentrum, og sentrum ligger midt på den.'), st(`Radius $= |CB| = \\sqrt{${par(x2 - h)}^2 + ${par(y2 - k)}^2} = ${sqrtTex(r2)}$.`, 'Radius er avstanden fra sentrum til et punkt på sirkelen.')],
          check: () => approx(Math.hypot(x1 - h, y1 - k), Math.sqrt(r2)) && approx(Math.hypot(x2 - h, y2 - k), Math.sqrt(r2)),
        };
      }
      const h = r.int(-6, 6), k = r.int(-6, 6);
      const r2 = r.bool(0.6) ? r.int(1, 7) ** 2 : r.pick([2, 3, 5, 8, 10, 12, 13, 18, 20]);
      const rt = sqrtTex(r2);
      if (level === 1) {
        const sh = (v: number, s: string) => (v === 0 ? `${s}^2` : `(${s} ${v > 0 ? '-' : '+'} ${Math.abs(v)})^2`);
        return {
          prompt: `The circle $${sh(h, 'x')} + ${sh(k, 'y')} = ${r2}$ has`,
          correct: o(h, k, rt),
          distractors: [w(o(-h, -k, rt), 'Fortegnsfeil: $(x - a)^2$ gir sentrum i $x = a$. Et minus i parentesen betyr positiv koordinat.'), w(o(h, k, String(r2)), `Høyresiden er $r^2$, så $r = \\sqrt{${r2}}$.`), w(o(-h, -k, String(r2)), 'Både sentrum og radius er feil.'), w(o(k, h, rt), 'Koordinatene er byttet om.')],
          fallback: (i) => w(o(h + i + 1, k, rt), 'Les av sentrum og radius fra standardformen.'),
          explanation: [st(`Standardform $(x - a)^2 + (y - b)^2 = r^2$ gir sentrum $(a, b) = (${h}, ${k})$.`, 'Formen kommer fra Pytagoras: alle punkter med avstand $r$ fra $(a, b)$.'), st(`$r^2 = ${r2}$, så $r = ${rt}$.`, 'Tallet på høyre side er radius i andre.')],
          check: () => r2 > 0,
        };
      }
      const D = -2 * h, E = -2 * k, Fc = h * h + k * k - r2;
      const eq = `x^2 + y^2${term(D, 'x')}${term(E, 'y')}${signed(Fc)} = 0`;
      return {
        prompt: `The circle $${eq}$ has`,
        correct: o(h, k, rt),
        distractors: [
          w(o(-h, -k, rt), `Fortegnsfeil: $${D}x$ kommer fra $(x - a)^2 = x^2 - 2ax + \\ldots$, så $a = \\frac{${D}}{-2} = ${h}$.`),
          w(o(h, k, String(r2)), 'Du glemte kvadratroten av $r^2$.'),
          w(o(-h, -k, String(r2)), 'Både sentrum og radius er feil.'),
          w(o(D, E, rt), 'Sentrum er **halvparten** av koeffisientene, med motsatt fortegn.'),
          ...(-Fc > 0 && -Fc !== r2 ? [w(o(h, k, sqrtTex(-Fc)), `Du brukte $-F$ som $r^2$, men må legge til $a^2 + b^2$ når du fullfører kvadratene.`)] : []),
        ],
        fallback: (i) => w(o(h + i + 1, k, rt), 'Fullfør kvadratene.'),
        explanation: [
          st(`Fullfør kvadratene: $(x ${h <= 0 ? '+' : '-'} ${Math.abs(h)})^2 + (y ${k <= 0 ? '+' : '-'} ${Math.abs(k)})^2 = ${h * h} + ${k * k} ${signed(-Fc)} = ${r2}$.`, 'Vi vil skrive likningen på standardformen $(x - a)^2 + (y - b)^2 = r^2$. Tallene vi legger til på venstre side, må også legges til på høyre.'),
          st(`Sentrum $(${h}, ${k})$, radius $\\sqrt{${r2}} = ${rt}$.`, 'Les av fra standardformen.'),
        ],
        check: () => D === -2 * h && E === -2 * k && Fc === h * h + k * k - r2 && r2 > 0,
      };
    },
  },
  {
    id: 'ag-parabola-vertex',
    topic: 'analytic',
    name: 'Parabelens toppunkt',
    levels: [1, 2, 3],
    gen(r, level) {
      const a = r.pick([-3, -2, -1, 1, 2, 3]), h = r.intNZ(-5, 5), k = r.int(-9, 9);
      if (level === 3) {
        const b = 2 * r.intNZ(-5, 5);
        const c = (b * b) / 4;
        return {
          prompt: `For which value of $c$ does the parabola $y = x^2 ${signed(b)}x + c$ touch the $x$-axis at exactly one point?`,
          correct: N(c),
          distractors: [w(N(-c), 'Fortegnsfeil. $D = b^2 - 4c = 0$ gir $c = \\frac{b^2}{4} > 0$.'), w(N(b / 2), `Du glemte å kvadrere: $c = \\left(\\frac{${b}}{2}\\right)^2$.`), w(N(b * b), 'Du glemte å dele på $4$.'), w(N(0), '$c = 0$ gir to skjæringspunkter med $x$-aksen.')],
          fallback: (i) => w(N(c + i + 1), 'Sett $D = 0$.'),
          explanation: [st('Å «tangere» $x$-aksen betyr nøyaktig ett nullpunkt, altså $D = 0$.', 'Da ligger toppunktet akkurat på $x$-aksen.'), st(`$${par(b)}^2 - 4c = 0 \\Rightarrow c = ${c}$.`, 'Løs for $c$.')],
          check: () => b * b - 4 * c === 0,
        };
      }
      if (level === 1) {
        const yf = `y = ${a === 1 ? '' : a === -1 ? '-' : a}(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})^2 ${signed(k)}`;
        return {
          prompt: `What is the vertex of the parabola $${yf}$?`,
          correct: pt(h, k),
          distractors: [w(pt(-h, k), `Fortegnsfeil: $(x - ${par(h)})^2$ er $0$ når $x = ${h}$.`), w(pt(h, -k), 'Fortegnsfeil i $y$-koordinaten.'), w(pt(k, h), 'Koordinatene er byttet om.'), w(pt(-h, -k), 'Begge fortegnene er feil.')],
          fallback: (i) => w(pt(h, k + i + 1), 'Les av fra toppunktformen.'),
          explanation: [st(`Toppunktform $y = a(x - p)^2 + q$ gir toppunkt $(p, q) = (${h}, ${k})$.`, 'Kvadratet er minst ($0$) når $x = p$, og da er $y = q$.')],
          check: () => a * (h - h) ** 2 + k === k,
        };
      }
      const B = -2 * a * h, Cc = a * h * h + k;
      const f = (x: number) => a * x * x + B * x + Cc;
      return {
        prompt: `What is the vertex of the parabola $y = ${poly([a, B, Cc])}$?`,
        correct: pt(h, k),
        distractors: [w(pt(-h, k), `Fortegnsfeil i $x_V = -\\frac{b}{2a}$. Husk minustegnet.`), w(pt(h, -k), 'Fortegnsfeil i $y$-verdien.'), w(pt(h, Cc), `$${Cc}$ er $y$-verdien der $x = 0$, ikke i toppunktet.`), w(pt(-h, f(-h)), `$x$-koordinaten har feil fortegn. $y$-verdien er regnet riktig for den feile $x$-en.`), w(pt(2 * h, f(2 * h)), `$x_V = -\\frac{b}{2a}$: husk å dele på $2a$, ikke bare $a$.`)],
        fallback: (i) => w(pt(h, k + i + 1), 'Regn ut $f(x_V)$.'),
        explanation: [st(`$x_V = -\\dfrac{b}{2a} = -\\dfrac{${B}}{${2 * a}} = ${h}$.`, 'Parabelen er symmetrisk om $x = -\\frac{b}{2a}$. Den formelen kommer fra midtpunktet mellom nullpunktene i abc-formelen.'), st(`$y_V = f(${h}) = ${k}$.`, 'Sett $x_V$ inn i funksjonen.')],
        check: () => 2 * a * h + B === 0 && f(h) === k,
      };
    },
  },
  {
    id: 'ag-point-line',
    topic: 'analytic',
    name: 'Avstand fra punkt til linje',
    levels: [2, 3],
    gen(r, level) {
      const [a0, b0] = r.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6]] as const);
      const a = a0 * r.sign(), b = b0 * r.sign();
      const den = Math.sqrt(a * a + b * b);
      const lineTex = (c: number) => `${a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}y${signed(c)} = 0`;
      if (level === 3) {
        let c1, c2;
        do [c1, c2] = [r.int(-20, 20), r.int(-20, 20)];
        while (c1 === c2);
        const ans = new Frac(Math.abs(c1 - c2), den);
        return {
          prompt: `What is the distance between the parallel lines $${lineTex(c1)}$ and $${lineTex(c2)}$?`,
          correct: F(ans),
          distractors: [w(N(Math.abs(c1 - c2)), `Du glemte å dele på $\\sqrt{a^2 + b^2} = ${den}$.`), w(F(new Frac(Math.abs(c1 + c2), den)), 'Det er differansen mellom konstantene som teller, ikke summen.'), w(F(new Frac(Math.abs(c1 - c2), a * a + b * b)), 'Nevneren er $\\sqrt{a^2 + b^2}$, ikke $a^2 + b^2$.'), w(F(new Frac(Math.abs(c1 - c2), Math.abs(a) + Math.abs(b))), 'Nevneren er $\\sqrt{a^2 + b^2}$, ikke $|a| + |b|$.')],
          fallback: (i) => w(F(ans.add(i + 1)), 'Bruk avstandsformelen.'),
          explanation: [st(`For parallelle linjer $ax + by + c_1 = 0$ og $ax + by + c_2 = 0$: $d = \\dfrac{|c_1 - c_2|}{\\sqrt{a^2 + b^2}}$.`, 'Velg et punkt på den ene linja og bruk avstanden fra punkt til linje. Da forenkles det til denne formelen.'), st(`$d = \\dfrac{${Math.abs(c1 - c2)}}{${den}} = ${ans.tex()}$.`, 'Sett inn.')],
          check: () => {
            // point on line 1: if b != 0, x = 0, y = -c1/b
            const y0 = -c1 / b;
            return approx(Math.abs(b * y0 + c2) / den, ans.value);
          },
        };
      }
      let c, x0, y0;
      do [c, x0, y0] = [r.int(-20, 20), r.int(-6, 6), r.int(-6, 6)];
      while (a * x0 + b * y0 + c === 0);
      const numr = Math.abs(a * x0 + b * y0 + c);
      return {
        prompt: `What is the distance from $P(${x0}, ${y0})$ to the line $${lineTex(c)}$?`,
        correct: F(new Frac(numr, den)),
        distractors: [w(F(new Frac(numr, a * a + b * b)), 'Nevneren er $\\sqrt{a^2 + b^2}$, ikke $a^2 + b^2$.'), w(F(new Frac(Math.abs(a * x0 + b * y0), den)), `Du glemte konstantleddet $${c}$ i telleren.`), w(F(new Frac(numr, Math.abs(a) + Math.abs(b))), 'Nevneren er $\\sqrt{a^2 + b^2}$.'), w(N(numr), `Du glemte å dele på $${den}$.`), w(F(new Frac(Math.abs(a * x0 + b * y0 - c), den)), 'Fortegnsfeil på konstantleddet.')],
        explanation: [st(`$d = \\dfrac{|ax_0 + by_0 + c|}{\\sqrt{a^2 + b^2}}$.`, 'Telleren måler hvor langt fra å oppfylle likningen punktet er, og nevneren normaliserer for linjas «lengde» $(a, b)$.'), st(`$= \\dfrac{|${a}\\cdot${par(x0)} + ${par(b)}\\cdot${par(y0)} ${signed(c)}|}{\\sqrt{${a * a} + ${b * b}}} = \\dfrac{${numr}}{${den}}$.`, 'Sett inn punktet og forenkle.')],
        check: () => {
          const t = -(a * x0 + b * y0 + c) / (a * a + b * b);
          const fx = x0 + a * t, fy = y0 + b * t;
          return approx(a * fx + b * fy + c, 0) && approx(Math.hypot(fx - x0, fy - y0), numr / den);
        },
      };
    },
  },
  {
    id: 'ag-line-intersection',
    topic: 'analytic',
    name: 'Skjæringspunkt mellom linjer',
    levels: [1, 2, 3],
    gen(r, level) {
      const x0 = r.int(-5, 5), y0 = r.int(-6, 6);
      let m1, m2;
      do [m1, m2] = [r.intNZ(-4, 4), r.int(-4, 4)];
      while (m1 === m2);
      const q1 = y0 - m1 * x0, q2 = level === 1 ? y0 : y0 - m2 * x0;
      if (level === 1) m2 = 0;
      const l2 = level === 1 ? `y = ${y0}` : level === 3 ? `${-m2 === 1 ? '' : -m2 === -1 ? '-' : -m2}x + y = ${q2}`.replace(/^0x \+ /, '') : `y = ${poly([m2, q2])}`;
      return {
        prompt: `Where do the lines $y = ${poly([m1, q1])}$ and $${l2}$ intersect?`,
        correct: pt(x0, y0),
        distractors: [w(pt(y0, x0), 'Koordinatene er byttet om. Skriv $(x, y)$.'), w(pt(-x0, y0), 'Fortegnsfeil i $x$.'), w(pt(x0, -y0), 'Fortegnsfeil i $y$.'), w(pt(-x0, -y0), 'Begge fortegnene er feil.'), w(pt(x0, m1 * x0 - q1), 'Du satte $x$ inn med feil fortegn på konstantleddet.')],
        fallback: (i) => w(pt(x0 + i + 1, y0), 'Sett inn punktet i begge linjene og sjekk.'),
        explanation: [
          st(`I skjæringspunktet har linjene samme $y$: $${poly([m1, q1])} = ${level === 1 ? y0 : poly([m2, q2])}$.`, 'Et skjæringspunkt ligger på begge linjene, så begge likningene må stemme samtidig.'),
          st(`Løs: $x = ${x0}$.`, 'Samle $x$ på én side.'),
          st(`$y = ${m1}\\cdot${par(x0)}${signed(q1)} = ${y0}$.`, 'Sett $x$ inn i en av likningene.'),
        ],
        check: () => m1 * x0 + q1 === y0 && m2 * x0 + q2 === y0,
      };
    },
  },
  {
    id: 'ag-line-circle',
    topic: 'analytic',
    name: 'Linje og sirkel/parabel',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const [m, unit, qUnit] = r.pick([[1, 2, 2], [-1, 2, 2], [2, 5, 5], [-2, 5, 5], [3, 10, 10]] as const);
        const s = r.int(1, 3);
        const r2 = unit * s * s, q = qUnit * s;
        return {
          prompt: `For which values of $q$ is the line $y = ${m === 1 ? '' : m === -1 ? '-' : m}x + q$ tangent to the circle $x^2 + y^2 = ${r2}$?`,
          correct: S(`q = \\pm ${q}`, [q, -q]),
          distractors: [w(S(`q = ${q}`, [q]), 'Det finnes to tangenter med samme stigning, én på hver side av sirkelen.'), w(S(`q = \\pm ${sqrtTex(r2)}`, [Math.sqrt(r2), -Math.sqrt(r2)]), `Dette ville stemt for en vannrett linje. Med stigning $${m}$ er avstanden fra sentrum $\\frac{|q|}{\\sqrt{1 + ${m * m}}}$.`), w(S(`q = \\pm ${r2}`, [r2, -r2]), 'Du brukte $r^2$ i stedet for $r$.'), w(S(`q = \\pm ${q * 2}`, [2 * q, -2 * q]), 'Sjekk avstandsformelen.')],
          fallback: (i) => w(S(`q = \\pm ${q + i + 1}`, [q + i + 1, -q - i - 1]), 'Sett avstanden fra sentrum lik radius.'),
          explanation: [st('Tangent $\\iff$ avstanden fra sentrum $(0, 0)$ til linja er lik radius.', 'En tangent berører sirkelen i nøyaktig ett punkt.'), st(`Linja: $${m}x - y + q = 0$. Avstand: $\\dfrac{|q|}{\\sqrt{${m * m} + 1}}$.`, 'Avstand fra punkt til linje.'), st(`$\\dfrac{|q|}{\\sqrt{${m * m + 1}}} = \\sqrt{${r2}} \\Rightarrow |q| = \\sqrt{${r2 * (m * m + 1)}} = ${q}$.`, 'Kvadrer begge sider for å bli kvitt røttene.')],
          check: () => approx(q / Math.sqrt(m * m + 1), Math.sqrt(r2)),
        };
      }
      if (level === 1) {
        const h = r.int(-5, 5), k = r.int(-5, 5), rad = r.int(2, 6);
        const target = r.int(0, 2);
        const off = target === 2 ? r.int(0, rad - 1) : target === 1 ? rad : rad + r.int(1, 3);
        const c = k + off * r.sign();
        const ans = Math.abs(c - k) < rad ? 2 : Math.abs(c - k) === rad ? 1 : 0;
        const sh = (v: number, s: string) => (v === 0 ? `${s}^2` : `(${s} ${v > 0 ? '-' : '+'} ${Math.abs(v)})^2`);
        return {
          prompt: `How many points do the line $y = ${c}$ and the circle $${sh(h, 'x')} + ${sh(k, 'y')} = ${rad * rad}$ have in common?`,
          correct: T(COUNT[[0, 1, 2][ans]]),
          distractors: COUNT.filter((_, i) => i !== ans).map((o, i0) => w(T(o), [`Det ville krevd at avstanden fra sentrum til linja var **større** enn radius. Her er den $${Math.abs(c - k)}$ og radius $${rad}$.`, `Én felles punkt krever at avstanden er **lik** radius. Her er den $${Math.abs(c - k)}$, radius $${rad}$.`, `To punkter krever at avstanden er **mindre** enn radius. Her er den $${Math.abs(c - k)}$, radius $${rad}$.`, 'En linje og en sirkel kan ha høyst to felles punkter.', 'En linje og en sirkel kan ha høyst to felles punkter.'][COUNT.indexOf(o)] + (i0 < 0 ? '' : ''))),
          explanation: [st(`Sentrum $(${h}, ${k})$, radius $${rad}$. Avstanden fra sentrum til linja $y = ${c}$ er $|${c} - ${par(k)}| = ${Math.abs(c - k)}$.`, 'Avstanden fra sentrum til en vannrett linje er bare differansen i $y$.'), st(`$${Math.abs(c - k)} ${ans === 2 ? '<' : ans === 1 ? '=' : '>'} ${rad}$: ${['ingen felles punkter', 'linja er tangent (ett punkt)', 'to skjæringspunkter'][ans]}.`, 'Sammenlign avstanden med radius.')],
          check: () => {
            // count solutions of (x-h)^2 = r^2 - (c-k)^2
            const rhs = rad * rad - (c - k) ** 2;
            return (rhs > 0 ? 2 : rhs === 0 ? 1 : 0) === ans;
          },
        };
      }
      // level 2: line with parabola y = x^2 + p x + s  vs  y = m x + q  -> substitute
      const target = r.int(0, 2);
      let p = 0, s = 0, m = 0, q = 0, D = 0;
      do {
        [p, s, m, q] = [r.int(-4, 4), r.int(-5, 5), r.int(-3, 3), r.int(-6, 6)];
        D = (p - m) ** 2 - 4 * (s - q);
      } while ((target === 0 && D >= 0) || (target === 1 && D !== 0) || (target === 2 && D <= 0));
      const ans = D > 0 ? 2 : D === 0 ? 1 : 0;
      return {
        prompt: `How many points do the parabola $y = ${poly([1, p, s])}$ and the line $y = ${poly([m, q])}$ have in common?`,
        correct: T(COUNT[ans]),
        distractors: COUNT.filter((_, i) => i !== ans).map((o) => w(T(o), [`Det krever $D < 0$, men $D = ${D}$.`, `Det krever $D = 0$, men $D = ${D}$.`, `Det krever $D > 0$, men $D = ${D}$.`, 'En linje og en parabel kan ha høyst to felles punkter, fordi det blir en andregradslikning.', 'En linje og en parabel kan ha høyst to felles punkter.'][COUNT.indexOf(o)])),
        explanation: [
          st(`Sett lik: $${poly([1, p, s])} = ${poly([m, q])} \\Rightarrow ${poly([1, p - m, s - q])} = 0$.`, 'Felles punkter har samme $y$ for samme $x$.'),
          st(`$D = ${par(p - m)}^2 - 4\\cdot ${par(s - q)} = ${D}$.`, 'Antall løsninger av andregradslikningen er antall skjæringspunkter.'),
          st(`$D ${D > 0 ? '> 0' : D === 0 ? '= 0' : '< 0'}$: ${['ingen', 'ett (tangent)', 'to'][ans]} felles punkt${ans === 1 ? '' : 'er'}.`, 'Diskriminanten avgjør.'),
        ],
        check: () => {
          const DD = (p - m) ** 2 - 4 * (s - q);
          return (DD > 0 ? 2 : DD === 0 ? 1 : 0) === ans;
        },
      };
    },
  },
];
