import { Frac } from '../../lib/frac';
import { num, radTex, signed, sqrtTex } from '../../lib/fmt';
import { E, F, L, N, S, X, st, w } from '../opt';
import { approx } from '../mathutil';
import { piOpt } from './geometry';
import type { Opt, Template } from '../types';

const D2R = Math.PI / 180;
const BASE = [0, 0.5, Math.SQRT2 / 2, Math.sqrt(3) / 2, 1];
const VEC: [number, number, number][] = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1], [2, 0, 0]];
/** exact value of sin/cos at multiples of 30/45 degrees as [n0, n2, n3] over 2 */
function exact(fn: 'sin' | 'cos', d: number): [number, number, number] {
  const v = fn === 'sin' ? Math.sin(d * D2R) : Math.cos(d * D2R);
  const i = BASE.findIndex((b) => Math.abs(Math.abs(v) - b) < 1e-9);
  const s = v < 0 ? -1 : 1;
  return VEC[i].map((x) => x * s) as [number, number, number];
}
const vval = (v: number[]) => (v[0] + v[1] * Math.SQRT2 + v[2] * Math.sqrt(3)) / 2;
function vtex(v: number[]): string {
  let [a, b, c] = v;
  let den = 2;
  if (a % 2 === 0 && b % 2 === 0 && c % 2 === 0) {
    [a, b, c] = [a / 2, b / 2, c / 2];
    den = 1;
  }
  const terms: [number, string][] = [];
  if (a) terms.push([a, '']);
  if (b) terms.push([b, '\\sqrt{2}']);
  if (c) terms.push([c, '\\sqrt{3}']);
  if (!terms.length) return '0';
  const t = (k: number, s: string) => (s === '' ? String(Math.abs(k)) : (Math.abs(k) === 1 ? '' : Math.abs(k)) + s);
  const join = () => terms.map(([k, s], i) => (i === 0 ? (k < 0 ? '-' : '') : k < 0 ? ' - ' : ' + ') + t(k, s)).join('');
  if (den === 1) return join();
  if (terms.length === 1) return (terms[0][0] < 0 ? '-' : '') + `\\frac{${t(terms[0][0], terms[0][1])}}{2}`;
  return `\\frac{${join()}}{2}`;
}
const vopt = (v: number[]): Opt => X(vtex(v), vval(v));
const add = (p: number[], q: number[], s = 1) => p.map((x, i) => x + s * q[i]);
const ANGLES = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
const angTex = (d: number, deg: boolean) => (deg ? `${d}^\\circ` : radTex(d));
const UNIT = 'Enhetssirkelen: $\\cos$ er $x$-koordinaten og $\\sin$ er $y$-koordinaten til punktet på sirkelen. Fortegnet følger kvadranten.';

export const trig: Template[] = [
  {
    id: 'trig-right-triangle',
    topic: 'trig',
    name: 'Rettvinklet trekant (sin, cos, tan)',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const [a, b, c] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
        const fn = r.pick(['sin', 'cos', 'tan'] as const);
        const ans = fn === 'sin' ? new Frac(a, c) : fn === 'cos' ? new Frac(b, c) : new Frac(a, b);
        return {
          prompt: `In a right triangle, the side opposite angle $v$ is $${a}$, the side adjacent to $v$ is $${b}$, and the hypotenuse is $${c}$. What is $\\${fn} v$?`,
          correct: F(ans),
          distractors: [
            w(F(fn === 'sin' ? new Frac(b, c) : fn === 'cos' ? new Frac(a, c) : new Frac(b, a)), fn === 'tan' ? 'Brøken er snudd: $\\tan$ er **motstående over hosliggende**.' : `Du byttet $\\sin$ og $\\cos$. $\\sin$ bruker **motstående** katet, $\\cos$ bruker **hosliggende**.`),
            w(F(fn === 'sin' ? new Frac(c, a) : fn === 'cos' ? new Frac(c, b) : new Frac(a, c)), fn === 'tan' ? 'Det er $\\sin v$. $\\tan$ deler på hosliggende katet, ikke hypotenusen.' : 'Brøken er snudd. Hypotenusen står alltid i **nevneren** for sin og cos.'),
            w(F(fn === 'tan' ? new Frac(b, c) : new Frac(a, b)), fn === 'tan' ? 'Dette er $\\cos v$.' : 'Dette er $\\tan v$.'),
            w(F(new Frac(a + b, c)), 'Bruk bare to sider: motstående/hosliggende/hypotenus etter funksjonen.'),
          ],
          fallback: (i) => w(F(ans.add(new Frac(i + 1, c))), 'Husk SOH-CAH-TOA.'),
          explanation: [st(fn === 'sin' ? `$\\sin v = \\dfrac{\\text{motstående}}{\\text{hypotenus}} = \\dfrac{${a}}{${c}}$.` : fn === 'cos' ? `$\\cos v = \\dfrac{\\text{hosliggende}}{\\text{hypotenus}} = \\dfrac{${b}}{${c}}$.` : `$\\tan v = \\dfrac{\\text{motstående}}{\\text{hosliggende}} = \\dfrac{${a}}{${b}}$.`, 'Huskeregel: SOH-CAH-TOA (Sin = Opposite/Hypotenuse, Cos = Adjacent/Hypotenuse, Tan = Opposite/Adjacent).')],
          check: () => approx(Math.hypot(a, b), c) && approx(fn === 'sin' ? Math.sin(Math.atan2(a, b)) : fn === 'cos' ? Math.cos(Math.atan2(a, b)) : Math.tan(Math.atan2(a, b)), ans.value),
        };
      }
      if (level === 2) {
        const ang = r.pick([30, 45, 60]), d = r.int(2, 12) * (ang === 45 ? 1 : 3);
        const hTex = ang === 45 ? String(d) : ang === 30 ? sqrtTex(3, new Frac(d, 3)) : sqrtTex(3, d);
        const hVal = d * Math.tan(ang * D2R);
        return {
          prompt: `From a point ${d} m from the base of a tower, the angle of elevation to the top is $${ang}^\\circ$. How tall is the tower?`,
          correct: X(hTex, hVal),
          distractors: [
            w(X(ang === 45 ? `${d}\\sqrt{2}` : ang === 30 ? sqrtTex(3, d) : sqrtTex(3, new Frac(d, 3)), ang === 45 ? d * Math.SQRT2 : ang === 30 ? d * Math.sqrt(3) : d / Math.sqrt(3)), ang === 45 ? 'Dette er avstanden langs **siktelinja** (hypotenusen), ikke høyden.' : `Du har byttet $\\tan ${ang}^\\circ$ med $\\tan ${90 - ang}^\\circ$, eller delt i stedet for å gange.`),
            w(N(d * (ang === 30 ? 0.5 : ang === 60 ? Math.sqrt(3) / 2 : Math.SQRT2 / 2), 2), 'Du brukte $\\sin$. Med hosliggende katet (avstanden) og motstående (høyden) skal du bruke $\\tan$.'),
            w(N(d / 2), 'Bruk $\\tan v = \\frac{h}{\\text{avstand}}$.'),
            w(N(d), ang === 45 ? 'Ved $45^\\circ$ er høyden lik avstanden. Sjekk: er dette riktig? Les oppgaven igjen.' : `Det stemmer bare ved $45^\\circ$, der $\\tan = 1$.`),
          ].filter((o) => o.key !== X(hTex, hVal).key),
          fallback: (i) => w(N(Math.round(hVal + i + 1)), 'Bruk $\\tan$.'),
          explanation: [st(`$\\tan ${ang}^\\circ = \\dfrac{h}{${d}}$.`, 'Høyden er motstående katet og avstanden hosliggende. Funksjonen som kobler dem, er tangens.'), st(`$h = ${d}\\cdot\\tan ${ang}^\\circ = ${d}\\cdot ${ang === 45 ? '1' : ang === 30 ? '\\tfrac{\\sqrt3}{3}' : '\\sqrt3'} = ${hTex}$ m.`, `Eksakt verdi: $\\tan 30^\\circ = \\frac{\\sqrt 3}{3}$, $\\tan 45^\\circ = 1$, $\\tan 60^\\circ = \\sqrt3$.`)],
          check: () => approx(hVal, d * ({ 30: Math.sqrt(3) / 3, 45: 1, 60: Math.sqrt(3) } as Record<number, number>)[ang]) && Math.abs(Number(X(hTex, hVal).key.slice(2)) - hVal) < 1e-5,
        };
      }
      const [opp, hyp, ang] = r.pick([[1, 2, 30], [3, 6, 30], [5, 10, 30], [4, 8, 30]] as const);
      const askCos = r.bool();
      return {
        prompt: askCos ? `In a right triangle, the side adjacent to angle $v$ is $${opp}$ and the hypotenuse is $${hyp}$. What is $v$?` : `In a right triangle, the side opposite angle $v$ is $${opp}$ and the hypotenuse is $${hyp}$. What is $v$?`,
        correct: N(askCos ? 60 : ang, 0, '^\\circ'),
        distractors: [w(N(askCos ? 30 : 60, 0, '^\\circ'), askCos ? '$\\cos v = \\frac12$ gir $60^\\circ$. Det er $\\sin$ som er $\\frac12$ ved $30^\\circ$.' : '$\\sin v = \\frac12$ gir $30^\\circ$. Det er $\\cos$ som er $\\frac12$ ved $60^\\circ$.'), w(N(45, 0, '^\\circ'), 'Ved $45^\\circ$ er forholdet $\\frac{\\sqrt2}{2}$, ikke $\\frac12$.'), w(N(90, 0, '^\\circ'), 'En spiss vinkel i en rettvinklet trekant er under $90^\\circ$.'), w(N(Math.round((opp / hyp) * 100), 0, '^\\circ'), 'Forholdet er ikke vinkelen. Bruk $\\sin^{-1}$ eller $\\cos^{-1}$.')],
        explanation: [st(`$\\${askCos ? 'cos' : 'sin'} v = \\dfrac{${opp}}{${hyp}} = \\dfrac12$.`, askCos ? '$\\cos$ = hosliggende / hypotenus.' : '$\\sin$ = motstående / hypotenus.'), st(`$v = ${askCos ? '\\cos' : '\\sin'}^{-1}\\left(\\tfrac12\\right) = ${askCos ? 60 : 30}^\\circ$.`, 'Den inverse funksjonen går fra forhold tilbake til vinkel. Kunn at $\\sin 30^\\circ = \\cos 60^\\circ = \\frac12$.')],
        check: () => approx(askCos ? Math.acos(opp / hyp) / D2R : Math.asin(opp / hyp) / D2R, askCos ? 60 : ang),
      };
    },
  },
  {
    id: 'trig-exact',
    topic: 'trig',
    name: 'Eksakte verdier',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const d = r.pick([30, 45, 60]), fn = r.pick(['sin', 'cos'] as const);
        const v = exact(fn, d), o = exact(fn === 'sin' ? 'cos' : 'sin', d);
        return {
          prompt: `What is the exact value of $\\${fn} ${d}^\\circ$?`,
          correct: vopt(v),
          distractors: [...(d !== 45 ? [w(vopt(o), `Du byttet $\\sin$ og $\\cos$. $\\${fn} ${d}^\\circ = \\${fn === 'sin' ? 'cos' : 'sin'} ${90 - d}^\\circ$.`)] : []), w(vopt([0, 0, 0]).key === vopt(v).key ? vopt([2, 0, 0]) : vopt([2, 0, 0]), '$1$ er verdien ved $0^\\circ$ eller $90^\\circ$.'), w(X('\\frac{\\sqrt{3}}{3}', Math.sqrt(3) / 3), 'Dette er $\\tan 30^\\circ$.'), w(vopt([0, 0, 0]), '$0$ er $\\sin 0^\\circ$ eller $\\cos 90^\\circ$.'), w(vopt(v.map((x) => -x)), `I første kvadrant er både sin og cos positive.`), w(X('\\sqrt{3}', Math.sqrt(3)), '$\\sqrt3 > 1$, men sin og cos er alltid mellom $-1$ og $1$.')],
          explanation: [st(`$\\${fn} ${d}^\\circ = ${vtex(v)}$.`, 'Huskeregel: $\\sin 30^\\circ, 45^\\circ, 60^\\circ = \\frac{\\sqrt1}{2}, \\frac{\\sqrt2}{2}, \\frac{\\sqrt3}{2}$. For $\\cos$ er det samme rekkefølge baklengs.')],
          check: () => approx(fn === 'sin' ? Math.sin(d * D2R) : Math.cos(d * D2R), vval(v)),
        };
      }
      const pool = level === 2 ? [0, 30, 45, 60, 90, 120, 135, 150, 180] : ANGLES;
      const d1 = r.pick(pool), d2 = r.pick(pool);
      const deg = level === 2 ? r.bool(0.6) : r.bool(0.2);
      const s = r.sign();
      const sv1 = exact('sin', d1), cv2 = exact('cos', d2);
      const ans = add(sv1, cv2, s);
      const absv = (v: number[]) => v.map(Math.abs);
      return {
        prompt: `Compute $\\sin\\left(${angTex(d1, deg)}\\right) ${s > 0 ? '+' : '-'} \\cos\\left(${angTex(d2, deg)}\\right)$.`,
        correct: vopt(ans),
        distractors: [
          w(vopt(add(exact('cos', d1), exact('sin', d2), s)), 'Du byttet $\\sin$ og $\\cos$.'),
          w(vopt(add(absv(sv1), absv(cv2), s)), 'Fortegnet avhenger av kvadranten. Du brukte bare referanseverdiene.'),
          w(vopt(ans.map((x) => -x)), 'Fortegnsfeil i svaret.'),
          w(vopt(add(sv1, cv2, -s)), `Det står ${s > 0 ? 'pluss' : 'minus'} mellom leddene.`),
          w(vopt(add(sv1, exact('sin', d2), s)), 'Det andre leddet er $\\cos$, ikke $\\sin$.'),
        ],
        fallback: (i) => w(vopt(add(ans, [i + 1, 0, 0])), 'Sjekk hver verdi på enhetssirkelen.'),
        explanation: [
          st(`$\\sin\\left(${angTex(d1, deg)}\\right) = ${vtex(sv1)}$.`, UNIT),
          st(`$\\cos\\left(${angTex(d2, deg)}\\right) = ${vtex(cv2)}$.`, 'Finn referansevinkelen (avstanden til $x$-aksen) og sett fortegn etter kvadranten.'),
          st(`Resultat: $${vtex(ans)}$.`, 'Regn ut summen eller differansen.'),
        ],
        check: () => approx(Math.sin(d1 * D2R) + s * Math.cos(d2 * D2R), vval(ans), 1e-9),
      };
    },
  },
  {
    id: 'trig-quadrant',
    topic: 'trig',
    name: 'Fra én verdi til de andre',
    levels: [2, 3],
    gen(r, level) {
      const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      const [o, a] = r.bool() ? [p, q] : [q, p];
      const Q = r.int(2, 4);
      const ss = Q === 2 ? 1 : -1, cs = Q === 4 ? 1 : -1;
      const sinv = new Frac(ss * o, h), cosv = new Frac(cs * a, h), tanv = sinv.div(cosv);
      const giveSin = r.bool();
      const askTan = level === 3;
      const ask = askTan ? tanv : giveSin ? cosv : sinv;
      const qTex = ['', '', '\\frac{\\pi}{2} < x < \\pi', '\\pi < x < \\frac{3\\pi}{2}', '\\frac{3\\pi}{2} < x < 2\\pi'][Q];
      const swapped = askTan ? cosv.div(sinv) : giveSin ? new Frac(cs * o, h) : new Frac(ss * a, h);
      return {
        prompt: `If $${giveSin ? `\\sin x = ${sinv.tex()}` : `\\cos x = ${cosv.tex()}`}$ and $${qTex}$, what is $${askTan ? '\\tan x' : giveSin ? '\\cos x' : '\\sin x'}$?`,
        correct: F(ask),
        distractors: [
          w(F(ask.neg()), `Fortegnsfeil. I kvadrant ${Q} er $\\sin x ${ss > 0 ? '> 0' : '< 0'}$ og $\\cos x ${cs > 0 ? '> 0' : '< 0'}$.`),
          w(F(new Frac(1).div(ask)), 'Brøken er snudd.'),
          w(F(swapped), askTan ? 'Dette er $\\frac{\\cos x}{\\sin x}$, altså cotangens.' : `Du brukte samme katet som i den gitte verdien. Den andre verdien har den **andre** kateten i telleren.`),
          w(F(swapped.neg()), 'Både feil katet og feil fortegn.'),
          w(F(ask.abs().add(new Frac(1, h))), 'Bruk $\\sin^2 x + \\cos^2 x = 1$.'),
        ],
        explanation: [
          st(`$\\sin^2 x + \\cos^2 x = 1$ gir den manglende verdien med absoluttverdi $${giveSin ? new Frac(a, h).tex() : new Frac(o, h).tex()}$.`, 'Det er Pytagoras på enhetssirkelen.'),
          st(`I kvadrant ${Q}: $\\sin x = ${sinv.tex()}$, $\\cos x = ${cosv.tex()}$.`, 'Fortegnet bestemmes av hvor på sirkelen vinkelen ligger.'),
          ...(askTan ? [st(`$\\tan x = \\dfrac{\\sin x}{\\cos x} = ${tanv.tex()}$.`, 'Definisjonen av tangens.')] : []),
        ],
        check: () => {
          const x = Math.atan2(sinv.value, cosv.value);
          const xx = x < 0 ? x + 2 * Math.PI : x;
          const real = askTan ? Math.tan(xx) : giveSin ? Math.cos(xx) : Math.sin(xx);
          return xx > ((Q - 1) * Math.PI) / 2 && xx < (Q * Math.PI) / 2 && approx(real, ask.value, 1e-9);
        },
      };
    },
  },
  {
    id: 'trig-inverse',
    topic: 'trig',
    name: 'Inverse trigonometriske funksjoner',
    levels: [2, 3],
    gen(r, level) {
      if (level === 3) {
        const [p, q, h] = r.pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]] as const);
        const inner = r.pick(['sin', 'cos'] as const);
        const outer = r.pick(inner === 'sin' ? (['cos', 'tan'] as const) : (['sin', 'tan'] as const));
        const ans = outer === 'tan' ? (inner === 'sin' ? new Frac(p, q) : new Frac(q, p)) : new Frac(q, h);
        return {
          prompt: `Compute $\\${outer}\\left(\\arc${inner}\\dfrac{${p}}{${h}}\\right)$.`,
          correct: F(ans),
          distractors: [w(F(new Frac(p, h)), `$\\${outer}(\\arc${inner} y) \\neq y$. Bare $\\${inner}(\\arc${inner} y) = y$.`), w(F(new Frac(1).div(ans)), 'Brøken er snudd.'), w(F(ans.neg()), `$\\arc${inner}$ av et positivt tall gir en vinkel i første kvadrant, der alle funksjonene er positive.`), w(F(new Frac(h, q)), 'Hypotenusen står i nevneren for sin og cos.')],
          fallback: (i) => w(F(ans.add(new Frac(i + 1, h))), 'Tegn trekanten.'),
          explanation: [st(`La $v = \\arc${inner}\\frac{${p}}{${h}}$. Da er $\\${inner} v = \\frac{${p}}{${h}}$: tegn en rettvinklet trekant med ${inner === 'sin' ? 'motstående' : 'hosliggende'} katet $${p}$ og hypotenus $${h}$.`, 'En invers trig-funksjon gir en vinkel. Trekanten gjør vinkelen konkret.'), st(`Den tredje siden: $\\sqrt{${h}^2 - ${p}^2} = ${q}$.`, 'Pytagoras.'), st(`$\\${outer} v = ${ans.tex()}$.`, 'Les av forholdet fra trekanten.')],
          check: () => approx((outer === 'sin' ? Math.sin : outer === 'cos' ? Math.cos : Math.tan)((inner === 'sin' ? Math.asin : Math.acos)(p / h)), ans.value),
        };
      }
      const items = [
        { tex: '\\arcsin\\tfrac12', deg: 30 }, { tex: '\\arcsin\\left(-\\tfrac12\\right)', deg: -30 }, { tex: '\\arccos\\tfrac12', deg: 60 }, { tex: '\\arccos\\left(-\\tfrac12\\right)', deg: 120 },
        { tex: '\\arctan 1', deg: 45 }, { tex: '\\arctan(-1)', deg: -45 }, { tex: '\\arctan\\sqrt3', deg: 60 }, { tex: '\\arccos 0', deg: 90 }, { tex: '\\arcsin 1', deg: 90 }, { tex: '\\arccos\\left(-\\tfrac{\\sqrt2}{2}\\right)', deg: 135 },
      ];
      const it = r.pick(items);
      const ro = (d: number) => X(radTex(d), d * D2R);
      const isCos = it.tex.startsWith('\\arccos');
      return {
        prompt: `Compute $${it.tex}$.`,
        correct: ro(it.deg),
        distractors: [
          w(ro(isCos ? -it.deg : 180 - it.deg), isCos ? '$\\arccos$ gir alltid en vinkel mellom $0$ og $\\pi$, aldri negativ.' : `Den inverse gir bare **én** vinkel: for $\\arcsin$ og $\\arctan$ mellom $-\\frac{\\pi}{2}$ og $\\frac{\\pi}{2}$.`),
          w(ro(90 - it.deg), 'Du byttet $\\sin$ og $\\cos$.'),
          w(ro(-it.deg), 'Fortegnsfeil.'),
          w(ro(it.deg + 180), 'Den inverse funksjonen gir hovedverdien, ikke en vilkårlig vinkel med samme verdi.'),
          w(ro(it.deg + 360), 'Den inverse funksjonen gir hovedverdien i et bestemt intervall.'),
        ],
        fallback: (i) => w(ro(it.deg + 15 * (i + 1)), 'Sjekk hovedverdi-intervallet.'),
        explanation: [st(`Vi leter etter vinkelen $v$ ${isCos ? 'i $[0, \\pi]$' : 'i $\\left[-\\frac{\\pi}{2}, \\frac{\\pi}{2}\\right]$'} der funksjonen har den gitte verdien.`, `En invers funksjon må gi ett entydig svar, så den er begrenset til ett intervall (hovedverdien).`), st(`$v = ${radTex(it.deg)}$ ($${it.deg}^\\circ$).`, 'Bruk de eksakte verdiene for $30^\\circ$, $45^\\circ$ og $60^\\circ$ og fortegnsreglene.')],
        check: () => approx((it.tex.includes('arcsin') ? Math.asin : it.tex.includes('arccos') ? Math.acos : Math.atan)(it.tex.includes('sqrt3') ? Math.sqrt(3) : it.tex.includes('sqrt2') ? -Math.SQRT2 / 2 : it.tex.includes('-\\tfrac12') ? -0.5 : it.tex.includes('\\tfrac12') ? 0.5 : it.tex.includes('(-1)') ? -1 : it.tex.includes(' 1') ? 1 : 0), it.deg * D2R),
      };
    },
  },
  {
    id: 'trig-equation',
    topic: 'trig',
    name: 'Trigonometriske likninger',
    levels: [2, 3],
    gen(r, level) {
      const fn = level === 2 ? r.pick(['sin', 'cos'] as const) : r.pick(['sin', 'cos', 'tan'] as const);
      const opts =
        fn === 'tan'
          ? [[1, '1'], [-1, '-1'], [Math.sqrt(3), '\\sqrt{3}'], [-Math.sqrt(3), '-\\sqrt{3}'], [Math.sqrt(3) / 3, '\\frac{\\sqrt{3}}{3}'], [-Math.sqrt(3) / 3, '-\\frac{\\sqrt{3}}{3}']]
          : level === 2
            ? [[0.5, '\\frac{1}{2}'], [Math.SQRT2 / 2, '\\frac{\\sqrt{2}}{2}'], [Math.sqrt(3) / 2, '\\frac{\\sqrt{3}}{2}']]
            : [[-0.5, '-\\frac{1}{2}'], [-Math.SQRT2 / 2, '-\\frac{\\sqrt{2}}{2}'], [-Math.sqrt(3) / 2, '-\\frac{\\sqrt{3}}{2}']];
      const [v, vt] = r.pick(opts) as [number, string];
      const f = (g: string, d: number) => (g === 'sin' ? Math.sin(d * D2R) : g === 'cos' ? Math.cos(d * D2R) : Math.tan(d * D2R));
      const norm = (d: number) => Math.round(((d % 360) + 360) % 360);
      const solve = (g: string, val: number): number[] => {
        if (g === 'sin') { const x0 = Math.round(Math.asin(val) / D2R); return [norm(x0), norm(180 - x0)]; }
        if (g === 'cos') { const x0 = Math.round(Math.acos(val) / D2R); return [norm(x0), norm(360 - x0)]; }
        const x0 = Math.round(Math.atan(val) / D2R);
        return [norm(x0), norm(x0 + 180)];
      };
      const sol = solve(fn, v);
      const so = (ds: number[]) => {
        const u = [...new Set(ds.map(norm))].sort((a, b) => a - b);
        return S(`\\left\\{${u.map((d) => radTex(d)).join(',\\ ')}\\right\\}`, u.map((d) => d * D2R));
      };
      const x0 = sol[0];
      const wrongPair = fn === 'sin' ? [x0, x0 + 180] : fn === 'cos' ? [x0, 180 - x0] : [x0, 360 - x0];
      const other = fn === 'sin' ? solve('cos', v) : fn === 'cos' ? solve('sin', v) : solve('tan', 1 / v);
      return {
        prompt: `Find all solutions of $\\${fn} x = ${vt}$ with $0 \\le x < 2\\pi$.`,
        correct: so(sol),
        distractors: [
          w(so([x0]), `Du fant bare én løsning. ${fn === 'tan' ? '$\\tan$ har periode $\\pi$' : fn === 'sin' ? '$\\sin x = \\sin(\\pi - x)$' : '$\\cos x = \\cos(2\\pi - x)$'}, så det er to løsninger i $[0, 2\\pi)$.`),
          w(so(solve(fn, -v)), 'Fortegnsfeil: dette løser likningen med motsatt fortegn på høyresiden.'),
          w(so(wrongPair), fn === 'sin' ? 'Feil symmetri: for sinus er den andre løsningen $\\pi - x_0$, ikke $\\pi + x_0$.' : fn === 'cos' ? 'Feil symmetri: for cosinus er den andre løsningen $2\\pi - x_0$, ikke $\\pi - x_0$.' : 'Feil symmetri: tangens gjentar seg etter $\\pi$, ikke $2\\pi - x$.'),
          w(so(other), fn === 'tan' ? 'Du løste for $\\cot x$ (snudd brøk).' : `Du løste for $\\${fn === 'sin' ? 'cos' : 'sin'} x$ i stedet.`),
          w(so([sol[1]]), 'Du fant bare den ene løsningen.'),
        ],
        fallback: (i) => w(so([...sol, norm(x0 + 30 * (i + 1))]), 'Sjekk hver løsning ved innsetting.'),
        explanation: [
          st(`Hovedløsning: $x_0 = ${radTex(x0)}$.`, 'Start med den løsningen du kjenner fra tabellen over eksakte verdier.'),
          st(fn === 'tan' ? `$\\tan$ har periode $\\pi$: $x_0 + \\pi$.` : fn === 'sin' ? '$\\sin x = \\sin(\\pi - x)$: den andre løsningen er $\\pi - x_0$.' : '$\\cos x = \\cos(2\\pi - x)$: den andre løsningen er $2\\pi - x_0$.', fn === 'sin' ? 'Sinus er $y$-koordinaten, og to punkter på sirkelen har samme $y$ (speilet om $y$-aksen).' : fn === 'cos' ? 'Cosinus er $x$-koordinaten, og to punkter har samme $x$ (speilet om $x$-aksen).' : 'Motsatte punkter på sirkelen gir samme forhold $y/x$.'),
          st(`Løsninger: $${so(sol).text.slice(1, -1)}$ (justert til $[0, 2\\pi)$).`, 'Sjekk at de ligger i det oppgitte intervallet.'),
        ],
        check: () => {
          const brute: number[] = [];
          for (let d = 0; d < 360; d += 15) if (!(fn === 'tan' && d % 180 === 90) && Math.abs(f(fn, d) - v) < 1e-9) brute.push(d);
          const mine = [...new Set(sol)].sort((a, b) => a - b);
          return brute.length === mine.length && brute.every((d, i) => d === mine[i]);
        },
      };
    },
  },
  {
    id: 'trig-period-max',
    topic: 'trig',
    name: 'Graf: periode, maks og min',
    levels: [1, 2, 3],
    gen(r, level) {
      const A = level === 1 ? r.int(1, 5) : r.intNZ(-5, 5), c = r.int(-4, 4);
      const k = level === 3 ? r.pick([new Frac(1, 2), new Frac(3), new Frac(4), new Frac(2, 3)]) : r.pick([new Frac(1), new Frac(2), new Frac(3)]);
      const fn = r.pick(['sin', 'cos']);
      const ask = level === 1 ? r.int(1, 2) : level === 2 ? r.int(0, 2) : 0;
      const kTex = k.d === 1 ? (k.n === 1 ? '' : String(k.n)) : `\\tfrac{${k.n}}{${k.d}}`;
      const expr = `y = ${A === 1 ? '' : A === -1 ? '-' : A}\\${fn}(${kTex}x)${signed(c)}`;
      const g = (x: number) => A * (fn === 'sin' ? Math.sin(k.value * x) : Math.cos(k.value * x)) + c;
      const aa = Math.abs(A);
      if (ask === 0) {
        const per = new Frac(2).div(k);
        return {
          prompt: `What is the period of $${expr}$?`,
          correct: piOpt(per),
          distractors: [w(piOpt(new Frac(1).div(k)), 'Grunnperioden til sin og cos er $2\\pi$, ikke $\\pi$.'), w(piOpt(k.mul(2)), `Du ganget med $k$. Større $k$ betyr **raskere** svingninger og kortere periode: del på $k$.`), w(piOpt(new Frac(2, aa)), 'Amplituden $A$ påvirker høyden, ikke perioden.'), w(piOpt(per.mul(2)), 'Sjekk: periode $= \\frac{2\\pi}{k}$.'), w(piOpt(k), 'Periode $= \\frac{2\\pi}{k}$.')],
          fallback: (i) => w(piOpt(per.add(i + 1)), 'Periode $= 2\\pi/k$.'),
          explanation: [st(`Perioden til $\\${fn}(kx)$ er $\\dfrac{2\\pi}{|k|}$.`, `Grafen gjentar seg når $kx$ har økt med $2\\pi$, altså når $x$ har økt med $\\frac{2\\pi}{k}$.`), st(`$\\dfrac{2\\pi}{${k.tex()}} = ${piOpt(per).text.slice(1, -1)}$.`, '$A$ og konstanten påvirker ikke perioden.')],
          check: () => {
            const Pp = per.value * Math.PI;
            return [0.3, 1.1, 2.7].every((x) => approx(g(x + Pp), g(x), 1e-9)) && ![0.3, 1.1, 2.7].every((x) => approx(g(x + Pp / 2), g(x), 1e-9));
          },
        };
      }
      const isMax = ask === 1;
      const ans = isMax ? aa + c : c - aa;
      return {
        prompt: `What is the ${isMax ? 'maximum' : 'minimum'} value of $${expr}$?`,
        correct: N(ans),
        distractors: isMax
          ? [w(N(A + c), A < 0 ? 'Med negativ $A$ er maksimum $|A| + c$, fordi $\\sin$ kan være $-1$.' : 'Sjekk regningen.'), w(N(aa - c), 'Konstanten legges til, ikke trekkes fra.'), w(N(c), 'Dette er midtlinja, ikke maksimum.'), w(N(2 * aa + c), 'Amplituden er $|A|$, ikke $2|A|$.'), w(N(aa), `Du glemte konstanten $${c}$.`)]
          : [w(N(-aa), `Du glemte konstanten $${c}$.`), w(N(c + aa), 'Dette er maksimum.'), w(N(A + c), 'Minimum er $c - |A|$.'), w(N(-c - aa), 'Fortegnsfeil på konstanten.'), w(N(c - 2 * aa), 'Amplituden er $|A|$.')],
        fallback: (i) => w(N(ans + i + 1), 'Bruk at sin og cos ligger mellom −1 og 1.'),
        explanation: [st(`$\\${fn}$ tar verdier i $[-1, 1]$, så $${A}\\${fn}(\\ldots)$ ligger i $[-${aa}, ${aa}]$.`, 'Amplituden $|A|$ strekker grafen vertikalt.'), st(`Legg til $${c}$: ${isMax ? 'maksimum' : 'minimum'} $= ${ans}$.`, 'Konstanten flytter hele grafen opp eller ned.')],
        check: () => {
          let best = isMax ? -Infinity : Infinity;
          for (let x = 0; x < 13; x += 0.0005) best = isMax ? Math.max(best, g(x)) : Math.min(best, g(x));
          return approx(best, ans, 1e-5);
        },
      };
    },
  },
  {
    id: 'trig-law-cosines',
    topic: 'trig',
    name: 'Cosinussetningen',
    levels: [2, 3],
    gen(r, level) {
      const a = r.int(2, 9);
      let b;
      do b = r.int(2, 9);
      while (b === a);
      const C = level === 2 ? r.pick([60, 90]) : 120;
      const cosC = C === 60 ? 1 : C === 120 ? -1 : 0;
      const c2 = a * a + b * b - cosC * a * b;
      const sqo = (n: number) => X(sqrtTex(n), Math.sqrt(n));
      return {
        prompt: `In triangle $ABC$, $BC = ${a}$, $CA = ${b}$ and $\\angle C = ${C}^\\circ$. Find $AB$.`,
        correct: sqo(c2),
        distractors: [
          w(sqo(a * a + b * b + cosC * a * b), C === 90 ? 'Sjekk fortegnet i formelen.' : `Fortegnsfeil: $\\cos ${C}^\\circ = ${C === 60 ? '\\frac12' : '-\\frac12'}$, så leddet $-2ab\\cos C$ blir $${C === 60 ? '-' : '+'}ab$.`),
          w(sqo(a * a + b * b + (cosC === 0 ? a * b : 0)), C === 90 ? 'Ved $90^\\circ$ er $\\cos C = 0$. Da blir det vanlig Pytagoras.' : 'Pytagoras gjelder bare når $C = 90^\\circ$.'),
          w(N(c2), 'Du glemte kvadratroten.'),
          w(sqo((a - b) ** 2 + 1), 'Bruk formelen nøyaktig.'),
          w(N(a + b - 1), 'Sidene kan ikke bare legges sammen.'),
        ],
        fallback: (i) => w(sqo(c2 + i + 2), 'Bruk cosinussetningen.'),
        explanation: [st(`$AB^2 = a^2 + b^2 - 2ab\\cos C$, der $\\cos ${C}^\\circ = ${C === 60 ? '\\tfrac12' : C === 120 ? '-\\tfrac12' : '0'}$.`, 'Cosinussetningen er Pytagoras med et korreksjonsledd for vinkler som ikke er rette.'), st(`$AB^2 = ${a * a} + ${b * b} ${cosC > 0 ? '-' : '+'} ${cosC === 0 ? 0 : a * b} = ${c2}$, så $AB = ${sqrtTex(c2)}$.`, 'Sett inn og ta roten.')],
        check: () => {
          const Pp = [a, 0], Q = [b * Math.cos(C * D2R), b * Math.sin(C * D2R)];
          return approx(Math.hypot(Pp[0] - Q[0], Pp[1] - Q[1]), Math.sqrt(c2), 1e-9);
        },
      };
    },
  },
  {
    id: 'trig-identity',
    topic: 'trig',
    name: 'Trigonometriske identiteter',
    levels: [2, 3],
    gen(r, level) {
      const sin = Math.sin, cos = Math.cos, tan = Math.tan;
      const L1: { q: string; f: (x: number) => number; c: [string, (x: number) => number]; d: [string, (x: number) => number, string][]; why: string }[] = [
        { q: '\\tan x \\cdot \\cos x', f: (x) => tan(x) * cos(x), c: ['\\sin x', sin], d: [['\\cos x', cos, '$\\tan x = \\frac{\\sin x}{\\cos x}$, så $\\cos x$ forkortes bort.'], ['1', () => 1, 'Bare $\\cos x$ forkortes. $\\sin x$ blir stående.'], ['\\tan^2 x', (x) => tan(x) ** 2, 'Det er ganging med $\\cos x$, ikke med $\\tan x$.'], ['\\cot x', (x) => 1 / tan(x), 'Ganging med $\\cos x$ gir ikke den omvendte brøken.']], why: '$\\tan x = \\dfrac{\\sin x}{\\cos x}$.' },
        { q: '\\dfrac{1}{\\cos^2 x} - 1', f: (x) => 1 / cos(x) ** 2 - 1, c: ['\\tan^2 x', (x) => tan(x) ** 2], d: [['\\sin^2 x', (x) => sin(x) ** 2, 'Det blir $\\frac{1 - \\cos^2 x}{\\cos^2 x} = \\frac{\\sin^2 x}{\\cos^2 x}$, og nevneren forsvinner ikke.'], ['\\cot^2 x', (x) => 1 / tan(x) ** 2, 'Brøken er snudd.'], ['\\cos^2 x', (x) => cos(x) ** 2, 'Skriv på felles brøkstrek: $\\frac{1 - \\cos^2 x}{\\cos^2 x}$.'], ['1', () => 1, 'Bruk $\\sin^2 + \\cos^2 = 1$ i telleren.']], why: '$\\dfrac{1 - \\cos^2 x}{\\cos^2 x} = \\dfrac{\\sin^2 x}{\\cos^2 x}$, fordi $\\sin^2 x + \\cos^2 x = 1$.' },
        { q: '\\sin(\\pi - x) + \\cos\\left(\\tfrac{\\pi}{2} + x\\right)', f: (x) => sin(Math.PI - x) + cos(Math.PI / 2 + x), c: ['0', () => 0], d: [['2\\sin x', (x) => 2 * sin(x), '$\\cos(\\frac{\\pi}{2} + x) = -\\sin x$, ikke $+\\sin x$.'], ['2\\cos x', (x) => 2 * cos(x), 'Begge leddene blir uttrykt med $\\sin x$.'], ['\\sin x - \\cos x', (x) => sin(x) - cos(x), 'Bruk komplementvinkelformlene.'], ['\\sin x + \\cos x', (x) => sin(x) + cos(x), 'Bruk komplementvinkelformlene.']], why: '$\\sin(\\pi - x) = \\sin x$ og $\\cos(\\frac{\\pi}{2} + x) = -\\sin x$.' },
        { q: '\\dfrac{\\sin 2x}{2\\sin x}', f: (x) => sin(2 * x) / (2 * sin(x)), c: ['\\cos x', cos], d: [['\\sin x', sin, '$\\sin 2x = 2\\sin x\\cos x$, og det er $\\sin x$ som forkortes bort.'], ['1', () => 1, '$\\sin 2x \\neq 2\\sin x$.'], ['\\cos 2x', (x) => cos(2 * x), 'Bruk dobbel-vinkel-formelen for sinus.'], ['2\\cos x', (x) => 2 * cos(x), '$2$-tallet forkortes også bort.']], why: '$\\sin 2x = 2\\sin x\\cos x$.' },
      ];
      const L2: typeof L1 = [
        { q: '\\dfrac{1 - \\cos^2 x}{\\sin x\\cos x}', f: (x) => (1 - cos(x) ** 2) / (sin(x) * cos(x)), c: ['\\tan x', tan], d: [['\\cot x', (x) => 1 / tan(x), 'Brøken er snudd: $\\frac{\\sin^2 x}{\\sin x\\cos x} = \\frac{\\sin x}{\\cos x}$.'], ['\\sin x', sin, 'Du glemte $\\cos x$ i nevneren.'], ['\\cos x', cos, 'Telleren er $\\sin^2 x$, ikke $\\cos^2 x$.'], ['1', () => 1, '$1 - \\cos^2 x$ er ikke det samme som nevneren.']], why: '$1 - \\cos^2 x = \\sin^2 x$. Forkort så én $\\sin x$.' },
        { q: '\\dfrac{\\sin^2 x}{1 - \\cos x}', f: (x) => sin(x) ** 2 / (1 - cos(x)), c: ['1 + \\cos x', (x) => 1 + cos(x)], d: [['1 - \\cos x', (x) => 1 - cos(x), 'Faktoren $(1 - \\cos x)$ forkortes bort, og da står $(1 + \\cos x)$ igjen.'], ['\\sin x', sin, 'Skriv $\\sin^2 x = 1 - \\cos^2 x$ og faktoriser.'], ['1 + \\sin x', (x) => 1 + sin(x), 'Det er $\\cos$ som står igjen.'], ['\\cos x', cos, 'Husk konstantleddet $1$.']], why: '$\\sin^2 x = 1 - \\cos^2 x = (1 - \\cos x)(1 + \\cos x)$.' },
        { q: '(\\sin x + \\cos x)^2 - 1', f: (x) => (sin(x) + cos(x)) ** 2 - 1, c: ['\\sin 2x', (x) => sin(2 * x)], d: [['0', () => 0, 'Kvadratet har et midtledd $2\\sin x\\cos x$. Det forsvinner ikke.'], ['\\cos 2x', (x) => cos(2 * x), '$2\\sin x\\cos x$ er $\\sin 2x$, ikke $\\cos 2x$.'], ['2', () => 2, 'Gang ut kvadratet.'], ['-\\sin 2x', (x) => -sin(2 * x), 'Fortegnsfeil.']], why: 'Gang ut: $\\sin^2 x + 2\\sin x\\cos x + \\cos^2 x - 1 = 2\\sin x\\cos x = \\sin 2x$.' },
        { q: '\\cos^4 x - \\sin^4 x', f: (x) => cos(x) ** 4 - sin(x) ** 4, c: ['\\cos 2x', (x) => cos(2 * x)], d: [['1', () => 1, 'Konjugatsetningen gir $(\\cos^2 - \\sin^2)(\\cos^2 + \\sin^2)$, ikke $1$.'], ['\\sin 2x', (x) => sin(2 * x), '$\\cos^2 x - \\sin^2 x = \\cos 2x$.'], ['\\cos^2 x', (x) => cos(x) ** 2, 'Faktoriser med konjugatsetningen.'], ['-\\cos 2x', (x) => -cos(2 * x), 'Fortegnsfeil.']], why: '$(\\cos^2 x - \\sin^2 x)(\\cos^2 x + \\sin^2 x) = \\cos 2x\\cdot 1$.' },
      ];
      const it = r.pick(level === 2 ? L1 : L2);
      return {
        prompt: `Wherever it is defined, $${it.q}$ equals`,
        correct: E(it.c[0], it.c[1]),
        distractors: it.d.map(([t, f, wy]) => w(E(t, f), wy)),
        explanation: [st(it.why, 'Identiteter er omforminger som gjelder for **alle** $x$ der uttrykket er definert.'), st(`Uttrykket er altså lik $${it.c[0]}$.`, 'Hurtigsjekk: sett inn for eksempel $x = \\frac{\\pi}{4}$ i oppgaven og i alternativene.')],
        check: () => [0.3, 0.7, 1.1, 2.0, -0.4].every((x) => approx(it.f(x), it.c[1](x), 1e-9)),
      };
    },
  },
];

export { L, num };
