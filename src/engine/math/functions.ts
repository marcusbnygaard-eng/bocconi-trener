import { Frac } from '../../lib/frac';
import { lin, num, par, poly, signed, xMinus } from '../../lib/fmt';
import { E, F, I, N, st, w } from '../opt';
import { approx } from '../mathutil';
import { gridAgrees } from './equations';
import type { Opt, Template } from '../types';

const fr = (n: string, m: string) => `\\dfrac{${n}}{${m}}`;

/* elementary functions for graph-property questions */
interface EF { tex: string; f: (x: number) => number }
const EFS: EF[] = [
  { tex: 'f(x) = 2^x', f: (x) => 2 ** x },
  { tex: 'f(x) = \\left(\\tfrac12\\right)^x', f: (x) => 0.5 ** x },
  { tex: 'f(x) = \\log_2 x', f: (x) => (x > 0 ? Math.log2(x) : NaN) },
  { tex: 'f(x) = x^2', f: (x) => x * x },
  { tex: 'f(x) = |x|', f: (x) => Math.abs(x) },
  { tex: 'f(x) = x^3', f: (x) => x ** 3 },
  { tex: 'f(x) = \\sqrt{x}', f: (x) => (x >= 0 ? Math.sqrt(x) : NaN) },
  { tex: 'f(x) = \\dfrac{1}{x}', f: (x) => (x !== 0 ? 1 / x : NaN) },
  { tex: 'f(x) = -x', f: (x) => -x },
  { tex: 'f(x) = x^2 + 1', f: (x) => x * x + 1 },
];
const XS = [-3, -2, -1.5, -1, -0.5, -0.25, 0, 0.25, 0.5, 1, 1.5, 2, 3];
const def = (g: EF, x: number) => Number.isFinite(g.f(x));
const PROPS: { tex: string; lvl: number; has: (g: EF) => boolean; why: (g: EF) => string }[] = [
  { tex: 'passes through the origin $(0, 0)$', lvl: 1, has: (g) => def(g, 0) && g.f(0) === 0, why: (g) => (def(g, 0) ? `$f(0) = ${num(g.f(0))} \\neq 0$, så grafen går ikke gjennom origo.` : `$f(0)$ er ikke definert, så grafen kan ikke gå gjennom origo.`) },
  { tex: 'passes through the point $(0, 1)$', lvl: 1, has: (g) => def(g, 0) && g.f(0) === 1, why: (g) => (def(g, 0) ? `$f(0) = ${num(g.f(0))}$, ikke $1$.` : `$f(0)$ er ikke definert.`) },
  { tex: 'is symmetric about the $y$-axis (even function)', lvl: 2, has: (g) => XS.every((x) => def(g, x) && def(g, -x) && approx(g.f(x), g.f(-x))), why: (g) => { const x = XS.find((x) => x > 0 && !(def(g, x) && def(g, -x) && approx(g.f(x), g.f(-x))))!; return def(g, -x) && def(g, x) ? `$f(${x}) = ${num(g.f(x))}$, men $f(${-x}) = ${num(g.f(-x))}$. En jevn funksjon må gi samme verdi for $x$ og $-x$.` : `Funksjonen er ikke definert for både $x$ og $-x$, så den kan ikke være symmetrisk om $y$-aksen.`; } },
  { tex: 'is decreasing on its whole domain', lvl: 2, has: (g) => { const d = XS.filter((x) => def(g, x)); return d.every((x, i) => i === 0 || g.f(d[i - 1]) > g.f(x)); }, why: (g) => { const d = XS.filter((x) => def(g, x)); const i = d.findIndex((x, k) => k > 0 && g.f(d[k - 1]) <= g.f(x)); return `$f(${d[i - 1]}) = ${num(g.f(d[i - 1]))}$ og $f(${d[i]}) = ${num(g.f(d[i]))}$: verdien synker ikke når $x$ øker.`; } },
  { tex: 'takes only positive values (all $y > 0$)', lvl: 2, has: (g) => XS.filter((x) => def(g, x)).every((x) => g.f(x) > 0), why: (g) => { const x = XS.find((x) => def(g, x) && g.f(x) <= 0)!; return `$f(${x}) = ${num(g.f(x))}$, som ikke er positivt.`; } },
  { tex: 'is defined only for $x > 0$', lvl: 3, has: (g) => !def(g, 0) && !def(g, -1) && def(g, 1), why: (g) => (def(g, 0) ? `$f(0) = ${num(g.f(0))}$ er definert, så definisjonsmengden er ikke bare $x > 0$.` : `$f(-1) = ${num(g.f(-1))}$ er definert.`) },
  { tex: 'is symmetric about the origin (odd function)', lvl: 3, has: (g) => XS.every((x) => def(g, x) === def(g, -x) && (!def(g, x) || approx(g.f(-x), -g.f(x)))), why: (g) => { const x = XS.find((x) => x > 0 && !(def(g, x) === def(g, -x) && (!def(g, x) || approx(g.f(-x), -g.f(x)))))!; return def(g, x) && def(g, -x) ? `$f(${-x}) = ${num(g.f(-x))}$, men $-f(${x}) = ${num(-g.f(x))}$. En odde funksjon må oppfylle $f(-x) = -f(x)$.` : `Definisjonsmengden er ikke symmetrisk om $0$.`; } },
];

export const functions: Template[] = [
  {
    id: 'fn-composition',
    topic: 'functions',
    name: 'Sammensatte funksjoner',
    levels: [1, 2, 3],
    gen(r, level) {
      const a = r.intNZ(-4, 4), b = r.intNZ(-5, 5), c = r.int(-5, 5), k = r.intNZ(-3, 3);
      if (level === 1) {
        const p = r.intNZ(-3, 3), q = r.int(-5, 5);
        const f = (x: number) => a * x + b, g = (x: number) => p * x + q;
        const val = f(g(k));
        return {
          prompt: `Let $f(x) = ${lin(a, b)}$ and $g(x) = ${lin(p, q)}$. What is $f(g(${k}))$?`,
          correct: N(val),
          distractors: [
            w(N(g(f(k))), `Dette er $g(f(${k}))$. Rekkefølgen betyr noe: i $f(g(${k}))$ regner du ut $g$ **først**, fordi den står innerst.`),
            w(N(f(k) * g(k)), `$f(g(x))$ betyr ikke $f(x)\\cdot g(x)$. Svaret fra $g$ skal settes **inn** i $f$.`),
            w(N(f(k) + g(k)), `Sammensetning er ikke å legge sammen. Svaret fra $g$ skal settes inn i $f$.`),
            w(N(f(g(-k))), `Fortegnsfeil når $${k}$ settes inn.`),
          ],
          fallback: (i) => w(N(val + i + 1), `Regn ut $g(${k})$ først, og sett resultatet inn i $f$.`),
          explanation: [
            st(`Regn ut det innerste først: $g(${k}) = ${p}\\cdot${par(k)}${signed(q)} = ${g(k)}$.`, `$f(g(${k}))$ leses innenfra og ut, som parenteser i vanlig regning.`),
            st(`Sett inn i $f$: $f(${g(k)}) = ${a}\\cdot${par(g(k))}${signed(b)} = ${val}$.`, `Resultatet fra $g$ blir input til $f$.`),
          ],
          check: () => a * (p * k + q) + b === val,
        };
      }
      const f = (x: number) => a * x + b, g = (x: number) => x * x + c;
      if (level === 3) {
        const fog = r.bool();
        const target = fog ? (x: number) => f(g(x)) : (x: number) => g(f(x));
        const ctex = fog ? poly([a, 0, a * c + b]) : poly([a * a, 2 * a * b, b * b + c]);
        return {
          prompt: `Let $f(x) = ${lin(a, b)}$ and $g(x) = ${poly([1, 0, c])}$. Which expression is $${fog ? 'f(g(x))' : 'g(f(x))'}$?`,
          correct: E(ctex, target),
          distractors: [
            w(E(fog ? poly([a * a, 2 * a * b, b * b + c]) : poly([a, 0, a * c + b]), fog ? (x) => g(f(x)) : (x) => f(g(x))), `Dette er den andre rekkefølgen. Den funksjonen som står **innerst**, brukes først.`),
            w(E(poly([a, b + (fog ? 0 : 0), 0]).replace(/x$/, 'x') === '' ? '0' : `(${lin(a, b)})(${poly([1, 0, c])})`, (x) => f(x) * g(x)), `$f(g(x))$ er ikke produktet $f(x)\\cdot g(x)$.`),
            w(E(fog ? poly([a, 0, c + b]) : poly([a * a, 0, b * b + c]), fog ? (x) => a * x * x + c + b : (x) => a * a * x * x + b * b + c), fog ? `Du glemte å gange konstantleddet $${c}$ i $g$ med $${a}$. Hele $g(x)$ skal ganges med $${a}$.` : `Du glemte midtleddet når du kvadrerte $(${lin(a, b)})$. $(p + q)^2 = p^2 + 2pq + q^2$.`),
            w(E(fog ? poly([a, 0, a * c - b]) : poly([a * a, -2 * a * b, b * b + c]), fog ? (x) => a * x * x + a * c - b : (x) => (a * x - b) ** 2 + c), `Fortegnsfeil i et av leddene.`),
          ],
          fallback: (i) => w(E(poly([a, 0, a * c + b + i + 1]), (x) => a * x * x + a * c + b + i + 1), `Sett hele det indre uttrykket inn for $x$ i den ytre funksjonen.`),
          explanation: fog
            ? [st(`$f(g(x)) = ${a}\\cdot g(x) ${signed(b)} = ${a}(${poly([1, 0, c])}) ${signed(b)}$.`, `Overalt der det står $x$ i $f$, setter vi inn hele uttrykket $g(x)$.`), st(`$= ${ctex}$.`, `Gang ut og samle ledd.`)]
            : [st(`$g(f(x)) = (f(x))^2 ${signed(c)} = (${lin(a, b)})^2 ${signed(c)}$.`, `$x$ i $g$ erstattes med hele $f(x)$.`), st(`$= ${ctex}$.`, `Bruk kvadratsetningen $(p + q)^2 = p^2 + 2pq + q^2$.`)],
          check: () => [0.3, 1.7, -2.2].every((x) => approx(target(x), fog ? a * x * x + a * c + b : (a * x + b) ** 2 + c)),
        };
      }
      const fog = r.bool();
      const val = fog ? f(g(k)) : g(f(k));
      const other = fog ? g(f(k)) : f(g(k));
      return {
        prompt: `Let $f(x) = ${lin(a, b)}$ and $g(x) = ${poly([1, 0, c])}$. What is $${fog ? 'f(g(' + k + '))' : 'g(f(' + k + '))'}$?`,
        correct: N(val),
        distractors: [
          w(N(other), `Dette er $${fog ? 'g(f(' + k + '))' : 'f(g(' + k + '))'}$. Den innerste funksjonen regnes ut først.`),
          w(N(f(k) * g(k)), `Sammensetning er ikke det samme som produkt.`),
          w(N(f(k) + g(k)), `Sammensetning er ikke det samme som sum.`),
          w(N(fog ? a * g(k) : f(k) ** 2), fog ? `Du glemte $${signed(b).trim()}$ i $f$.` : `Du glemte $${signed(c).trim() || '+0'}$ i $g$.`),
          w(N(fog ? f(k * k) : g(k) + b), `Du satte inn feil verdi i den ytre funksjonen.`),
        ],
        explanation: fog
          ? [st(`Innerst først: $g(${k}) = ${par(k)}^2${signed(c)} = ${g(k)}$.`, `I $f(g(${k}))$ er $g$ innerst, så den regnes ut først.`), st(`$f(${g(k)}) = ${a}\\cdot${par(g(k))}${signed(b)} = ${val}$.`, `Svaret fra $g$ blir input til $f$.`)]
          : [st(`Innerst først: $f(${k}) = ${a}\\cdot${par(k)}${signed(b)} = ${f(k)}$.`, `I $g(f(${k}))$ er $f$ innerst.`), st(`$g(${f(k)}) = ${par(f(k))}^2${signed(c)} = ${val}$.`, `Svaret fra $f$ blir input til $g$.`)],
        check: () => {
          const coeffs = fog ? [a, 0, a * c + b] : [a * a, 2 * a * b, b * b + c];
          return coeffs[0] * k * k + coeffs[1] * k + coeffs[2] === val;
        },
      };
    },
  },
  {
    id: 'fn-inverse-value',
    topic: 'functions',
    name: 'Omvendt funksjon (verdi)',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const root = r.intNZ(-4, 4), b = r.int(-9, 9);
        const k = root ** 3 + b;
        return {
          prompt: `Let $f(x) = x^3 ${signed(b)}$. What is $f^{-1}(${k})$?`,
          correct: N(root),
          distractors: [
            w(N(k ** 3 + b), `Dette er $f(${k})$. $f^{-1}(${k})$ spør etter den $x$ som gir $f(x) = ${k}$.`),
            w(N(-root), `Kubikkroten bevarer fortegnet: $\\sqrt[3]{${root ** 3}} = ${root}$.`),
            w(F(new Frac(k - b, 3)), `Å fjerne en tredjepotens krever **kubikkrot**, ikke deling på $3$.`),
            w(N(k - b), `Du glemte å ta kubikkroten.`),
          ],
          fallback: (i) => w(N(root + i + 1), `Sjekk: $f(${root + i + 1}) \\neq ${k}$.`),
          explanation: [
            st(`Løs $x^3 ${signed(b)} = ${k}$.`, `$f^{-1}(${k})$ er tallet som $f$ sender til $${k}$.`),
            st(`$x^3 = ${k - b} \\Rightarrow x = \\sqrt[3]{${k - b}} = ${root}$.`, `Kubikkrot opphever tredjepotens, og fungerer også for negative tall.`),
          ],
          check: () => root ** 3 + b === k,
        };
      }
      const a = level === 1 ? 1 : r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = r.intNZ(-9, 9), k = r.int(-10, 12);
      const ans = new Frac(k - b, a);
      const recip = a * k + b !== 0 ? F(new Frac(1, a * k + b)) : N(k);
      return {
        prompt: `Let $f(x) = ${lin(a, b)}$. What is $f^{-1}(${k})$?`,
        correct: F(ans),
        distractors: [
          w(F(new Frac(k + b, a)), `Fortegnsfeil: for å fjerne $${signed(b).trim()}$ må du ${b > 0 ? 'trekke fra' : 'legge til'} $${Math.abs(b)}$.`),
          w(N(a * k + b), `Dette er $f(${k})$. $f^{-1}(${k})$ betyr «hvilken $x$ gir $f(x) = ${k}$».`),
          w(recip, `$f^{-1}$ er **ikke** $\\frac{1}{f}$. Den omvendte funksjonen reverserer det $f$ gjør.`),
          ...(a !== 1 ? [w(N((k - b) * a), `Du ganget med $${a}$ i stedet for å dele.`)] : []),
          w(F(new Frac(b - k, a)), `Fortegnsfeil: det er $${k} ${signed(-b)}$, ikke omvendt.`),
        ],
        fallback: (i) => w(F(ans.add(i + 1)), `Løs $f(x) = ${k}$ for $x$.`),
        explanation: [
          st(`$f^{-1}(${k})$ er den $x$ som gir $f(x) = ${k}$.`, `Den omvendte funksjonen går «baklengs»: fra output tilbake til input.`),
          st(`$${lin(a, b)} = ${k} \\Rightarrow ${a === 1 ? '' : a}x = ${k - b} \\Rightarrow x = ${ans.tex()}$.`, `Vi løser en vanlig likning.`),
          st(`Sjekk: $f(${ans.tex()}) = ${k}$ ✓.`, `Svaret skal gi $${k}$ når det settes inn i $f$.`),
        ],
        check: () => ans.mul(a).add(b).eq(k),
      };
    },
  },
  {
    id: 'fn-inverse-rational',
    topic: 'functions',
    name: 'Omvendt funksjon (uttrykk)',
    levels: [2, 3],
    gen(r, level) {
      if (level === 2) {
        const a = r.pick([-5, -4, -3, -2, 2, 3, 4, 5]), b = r.intNZ(-9, 9);
        const inv = (x: number) => (x - b) / a;
        return {
          prompt: `Let $f(x) = ${lin(a, b)}$. Which expression is $f^{-1}(x)$?`,
          correct: E(fr(xMinus(b), String(a)), inv),
          distractors: [
            w(E(fr(xMinus(-b), String(a)), (x) => (x + b) / a), `Fortegnsfeil: $${signed(b).trim()}$ fjernes ved å ${b > 0 ? 'trekke fra' : 'legge til'}, så det blir $x ${signed(-b)}$.`),
            w(E(lin(1 / 1, 0) === 'x' ? fr('1', lin(a, b)) : '', (x) => 1 / (a * x + b)), `$f^{-1}(x)$ er ikke $\\frac{1}{f(x)}$.`),
            w(E(lin(-a, -b), (x) => -a * x - b), `Å snu fortegnet gir ikke den omvendte funksjonen. Den må **oppheve** det $f$ gjør.`),
            w(E(`${a}x ${signed(-b)}`.replace('1x', 'x'), (x) => a * x - b), `Du byttet bare fortegn på konstanten. Du må også **dele** på $${a}$.`),
          ],
          explanation: [
            st(`Skriv $y = ${lin(a, b)}$ og løs for $x$: $x = \\dfrac{y ${signed(-b)}}{${a}}$.`, `Den omvendte funksjonen tar $y$ tilbake til $x$.`),
            st(`Bytt navn: $f^{-1}(x) = \\dfrac{x ${signed(-b)}}{${a}}$.`, `Vi bruker vanligvis $x$ som variabel i det endelige svaret.`),
            st(`Sjekk: $f(f^{-1}(x)) = x$.`, `$f$ og $f^{-1}$ opphever hverandre.`),
          ],
          check: () => [0.4, 1.7, -2.3].every((x) => approx(a * inv(x) + b, x)),
        };
      }
      let a, b, c, d;
      do [a, b, c, d] = [r.int(-5, 5), r.int(-5, 5), r.intNZ(-4, 4), r.int(-5, 5)];
      while (a * d - b * c === 0);
      const f = (x: number) => (a * x + b) / (c * x + d);
      const inv = (x: number) => (d * x - b) / (-c * x + a);
      return {
        prompt: `Let $f(x) = ${fr(lin(a, b), lin(c, d))}$. Which expression is $f^{-1}(x)$?`,
        correct: E(fr(lin(d, -b), lin(-c, a)), inv),
        distractors: [
          w(E(fr(lin(c, d), lin(a, b)), (x) => (c * x + d) / (a * x + b)), `Dette er $\\frac{1}{f(x)}$, ikke den omvendte funksjonen.`),
          w(E(fr(lin(d, -b), lin(c, -a)), (x) => (d * x - b) / (c * x - a)), `Fortegnsfeil i nevneren. Når $x$-leddene samles, blir det $x(cy - a)$, og fortegnet må følges nøye.`),
          w(E(fr(lin(a, b), lin(c, d)), f), `Dette er $f$ selv.`),
          w(E(fr(lin(a, -b), lin(-c, d)), (x) => (a * x - b) / (-c * x + d)), `Du har byttet om $a$ og $d$ på feil måte.`),
          w(E(fr(lin(d, b), lin(c, a)), (x) => (d * x + b) / (c * x + a)), `Flere fortegnsfeil. Løs $y = f(x)$ for $x$ steg for steg.`),
        ],
        fallback: (i) => w(E(fr(lin(d + i + 1, -b), lin(-c, a)), (x) => ((d + i + 1) * x - b) / (-c * x + a)), `Løs $y = f(x)$ for $x$.`),
        explanation: [
          st(`Skriv $y = ${fr(lin(a, b), lin(c, d))}$ og gang med nevneren: $y(${lin(c, d)}) = ${lin(a, b)}$.`, `Vi vil få $x$ ut av brøken.`),
          st(`Samle $x$-leddene: $x(${lin(c, -a, 'y')}) = ${lin(-d, b, 'y')}$.`, `Alle ledd med $x$ på én side, så kan vi faktorisere ut $x$.`),
          st(`$x = ${fr(lin(d, -b, 'y'), lin(-c, a, 'y'))}$. Bytt $y \\to x$.`, `Del på parentesen, og gi variabelen det vanlige navnet $x$.`),
        ],
        check: () => [0.4, 1.7, -2.3].every((x) => !Number.isFinite(f(x)) || !Number.isFinite(inv(f(x))) || approx(inv(f(x)), x, 1e-7)),
      };
    },
  },
  {
    id: 'fn-domain',
    topic: 'functions',
    name: 'Definisjonsmengde',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const a = r.int(-8, 8);
        const sq = r.bool();
        const correct = sq ? I(`x \\ge ${a}`, (x) => x >= a) : I(`x \\neq ${a}`, (x) => x !== a);
        return {
          prompt: sq ? `What is the domain of $f(x) = \\sqrt{${xMinus(a)}}$?` : `What is the domain of $f(x) = \\dfrac{1}{${xMinus(a)}}$?`,
          correct,
          distractors: sq
            ? [w(I(`x > ${a}`, (x) => x > a), `$x = ${a}$ gir $\\sqrt{0} = 0$, som er lov. Endepunktet skal med.`), w(I(`x \\ge ${-a}`, (x) => x >= -a), `Fortegnsfeil: $x ${signed(-a)} \\ge 0$ gir $x \\ge ${a}$.`), w(I('x \\in \\mathbb{R}', () => true), `Kvadratroten av et negativt tall er ikke definert.`), w(I(`x \\le ${a}`, (x) => x <= a), `Feil retning: radikanden må være **større** enn eller lik $0$.`)]
            : [w(I(`x \\neq ${-a}`, (x) => x !== -a), `Fortegnsfeil: nevneren $x ${signed(-a)}$ er $0$ når $x = ${a}$.`), w(I('x \\in \\mathbb{R}', () => true), `Du kan aldri dele på $0$.`), w(I(`x > ${a}`, (x) => x > a), `Bare **ett** tall er forbudt. Brøken er definert på begge sider av det.`), w(I(`x \\neq 0`, (x) => x !== 0), `Det er nevneren som ikke kan være $0$, ikke $x$.`)],
          fallback: (i) => w(I(`x \\neq ${a + i + 1}`, (x) => x !== a + i + 1), 'Finn hvilken $x$ som gjør uttrykket udefinert.'),
          explanation: [st(sq ? `Radikanden må være $\\ge 0$: $x ${signed(-a)} \\ge 0 \\iff x \\ge ${a}$.` : `Nevneren kan ikke være $0$: $x ${signed(-a)} \\neq 0 \\iff x \\neq ${a}$.`, sq ? 'Det finnes ikke noe reelt tall som ganget med seg selv gir et negativt tall.' : 'Deling på $0$ er ikke definert.')],
          check: () => gridAgrees(correct, (x) => (sq ? x - a >= 0 : x - a !== 0)),
        };
      }
      if (level === 3) {
        const k = r.int(1, 6);
        const lnv = r.bool();
        const correct = lnv ? I(`-${k} < x < ${k}`, (x) => x > -k && x < k) : I(`x \\le -${k} \\text{ or } x \\ge ${k}`, (x) => x <= -k || x >= k);
        return {
          prompt: lnv ? `What is the domain of $f(x) = \\ln(${k * k} - x^2)$?` : `What is the domain of $f(x) = \\sqrt{x^2 - ${k * k}}$?`,
          correct,
          distractors: lnv
            ? [w(I(`-${k} \\le x \\le ${k}`, (x) => x >= -k && x <= k), `$\\ln 0$ er ikke definert, så endepunktene skal ikke med.`), w(I(`x < -${k} \\text{ or } x > ${k}`, (x) => x < -k || x > k), `Feil område: $${k * k} - x^2 > 0$ betyr $x^2 < ${k * k}$, altså mellom.`), w(I(`x < ${k}`, (x) => x < k), `Du glemte den nedre grensen.`), w(I(`-${k * k} < x < ${k * k}`, (x) => x > -k * k && x < k * k), `Du glemte kvadratroten: $x^2 < ${k * k}$ gir $|x| < ${k}$.`)]
            : [w(I(`x \\ge ${k}`, (x) => x >= k), `Du glemte de negative $x$-ene: $(-${k + 1})^2 - ${k * k} > 0$ også.`), w(I(`-${k} \\le x \\le ${k}`, (x) => x >= -k && x <= k), `Feil område: der er $x^2 - ${k * k} \\le 0$.`), w(I('x \\in \\mathbb{R}', () => true), `For $x = 0$ blir radikanden $-${k * k} < 0$.`), w(I(`x < -${k} \\text{ or } x > ${k}`, (x) => x < -k || x > k), `$\\sqrt{0}$ er lov, så $x = \\pm${k}$ skal med.`)],
          fallback: (i) => w(I(`x \\ge ${k + i + 1}`, (x) => x >= k + i + 1), 'Sett opp kravet til argumentet og løs ulikheten.'),
          explanation: lnv
            ? [st(`Logaritmen krever positivt argument: $${k * k} - x^2 > 0$.`, `$\\ln$ er bare definert for tall større enn $0$.`), st(`$x^2 < ${k * k} \\iff -${k} < x < ${k}$.`, `Tallene nærmere $0$ enn $${k}$ har kvadrat mindre enn $${k * k}$.`)]
            : [st(`Radikanden må være $\\ge 0$: $x^2 - ${k * k} \\ge 0$.`, `Kvadratroten krever et ikke-negativt tall.`), st(`$x^2 \\ge ${k * k} \\iff |x| \\ge ${k}$: $x \\le -${k}$ eller $x \\ge ${k}$.`, `Store negative tall har også store kvadrater. Det er lett å glemme.`)],
          check: () => gridAgrees(correct, (x) => (lnv ? k * k - x * x > 0 : x * x - k * k >= 0)),
        };
      }
      const a = r.int(-5, 4), b = a + r.int(1, 5);
      const isLog = r.bool();
      const inner = isLog ? `\\ln(${xMinus(a)})` : `\\sqrt{${xMinus(a)}}`;
      const correct = isLog ? I(`x > ${a},\\ x \\neq ${b}`, (x) => x > a && x !== b) : I(`x \\ge ${a},\\ x \\neq ${b}`, (x) => x >= a && x !== b);
      return {
        prompt: `What is the domain of $f(x) = \\dfrac{${inner}}{${xMinus(b)}}$?`,
        correct,
        distractors: [
          isLog ? w(I(`x \\ge ${a},\\ x \\neq ${b}`, (x) => x >= a && x !== b), `$\\ln 0$ er ikke definert. Logaritmen krever **strengt** positivt argument.`) : w(I(`x > ${a},\\ x \\neq ${b}`, (x) => x > a && x !== b), `$\\sqrt 0 = 0$ er lov. Endepunktet $x = ${a}$ skal med.`),
          isLog ? w(I(`x > ${a}`, (x) => x > a), `Du glemte at nevneren ikke kan være $0$ ($x \\neq ${b}$).`) : w(I(`x \\ge ${a}`, (x) => x >= a), `Du glemte at nevneren ikke kan være $0$ ($x \\neq ${b}$).`),
          w(I(`x \\neq ${b}`, (x) => x !== b), `Du glemte kravet fra ${isLog ? 'logaritmen' : 'kvadratroten'}.`),
          w(I(`x > ${b}`, (x) => x > b), `Grensen kommer fra ${isLog ? 'logaritmen' : 'roten'} ($x = ${a}$), ikke fra nevneren.`),
          w(I(`x \\neq ${a},\\ x \\neq ${b}`, (x) => x !== a && x !== b), `${isLog ? 'Logaritmen' : 'Roten'} krever en hel **ulikhet**, ikke bare at ett punkt utelates.`),
        ],
        explanation: [
          st(isLog ? `Logaritmen: $x ${signed(-a)} > 0 \\iff x > ${a}$.` : `Kvadratroten: $x ${signed(-a)} \\ge 0 \\iff x \\ge ${a}$.`, isLog ? '$\\ln$ er bare definert for positive tall.' : 'Roten av et negativt tall er ikke reell.'),
          st(`Nevneren: $x \\neq ${b}$.`, `Vi kan ikke dele på $0$.`),
          st(`Begge kravene må gjelde samtidig: $${correct.text.slice(1, -1)}$.`, `Definisjonsmengden er alle $x$ der **hele** uttrykket gir mening.`),
        ],
        check: () => gridAgrees(correct, (x) => (isLog ? x - a > 0 : x - a >= 0) && x - b !== 0),
      };
    },
  },
  {
    id: 'fn-range',
    topic: 'functions',
    name: 'Verdimengde',
    levels: [1, 2, 3],
    gen(r, level) {
      const ge = (v: number) => I(`y \\ge ${v}`, (y) => y >= v);
      const le = (v: number) => I(`y \\le ${v}`, (y) => y <= v);
      const gt = (v: number) => I(`y > ${v}`, (y) => y > v);
      const lt = (v: number) => I(`y < ${v}`, (y) => y < v);
      if (level === 1) {
        const c = r.int(-9, 9), neg = r.bool(0.3);
        const correct = neg ? le(c) : ge(c);
        return {
          prompt: `What is the range of $f(x) = ${neg ? '-' : ''}x^2 ${signed(c)}$?`,
          correct,
          distractors: [
            w(neg ? ge(c) : le(c), neg ? `Minus foran $x^2$ snur parabelen, så den har et **toppunkt**, ikke et bunnpunkt.` : `$x^2 \\ge 0$, så $f(x) \\ge ${c}$. Parabelen har et bunnpunkt.`),
            w(I('y \\in \\mathbb{R}', () => true), `En parabel når aldri alle $y$-verdier. Den har et topp- eller bunnpunkt.`),
            w(neg ? le(-c) : ge(-c), `Fortegnsfeil i konstanten.`),
            w(neg ? lt(c) : gt(c), `Verdien $${c}$ nås (for $x = 0$), så den skal med.`),
          ],
          fallback: (i) => w(neg ? le(c + i + 1) : ge(c - i - 1), 'Finn den minste/største verdien funksjonen kan få.'),
          explanation: [st(`$x^2 \\ge 0$ for alle $x$, så $${neg ? '-' : ''}x^2 ${neg ? '\\le' : '\\ge'} 0$.`, 'Et kvadrat er aldri negativt.'), st(`Legg til $${c}$: $y ${neg ? '\\le' : '\\ge'} ${c}$, og verdien nås ved $x = 0$.`, 'Konstanten flytter hele grafen opp eller ned.')],
          check: () => gridAgrees(correct, (y) => (neg ? y <= c : y >= c)),
        };
      }
      if (level === 3) {
        const c = r.int(-6, 6), k = r.pick([2, 3]), neg = r.bool();
        const correct = neg ? lt(c) : gt(c);
        return {
          prompt: `What is the range of $f(x) = ${neg ? '-' : ''}${k}^x ${signed(c)}$?`,
          correct,
          distractors: [
            w(neg ? le(c) : ge(c), `$${k}^x$ blir aldri **lik** $0$, bare vilkårlig nær. Derfor nås ikke $y = ${c}$.`),
            w(neg ? gt(c) : lt(c), neg ? `Minus snur grafen: verdiene ligger **under** $${c}$.` : `$${k}^x > 0$, så $f(x) > ${c}$.`),
            w(I('y \\in \\mathbb{R}', () => true), `En eksponentialfunksjon kan ikke krysse sin horisontale asymptote.`),
            w(neg ? lt(-c) : gt(-c), `Fortegnsfeil: asymptoten er $y = ${c}$.`),
          ],
          fallback: (i) => w(neg ? lt(c - i - 1) : gt(c + i + 1), 'Asymptoten bestemmes av konstanten.'),
          explanation: [st(`$${k}^x > 0$ for alle $x$, og den kommer vilkårlig nær $0$ når $x \\to -\\infty$.`, 'Et positivt tall i en hvilken som helst potens er positivt.'), st(`$${neg ? '-' : ''}${k}^x ${signed(c)} ${neg ? '<' : '>'} ${c}$. Asymptoten $y = ${c}$ nås aldri.`, 'Derfor er det strengt tegn.')],
          check: () => gridAgrees(correct, (y) => (neg ? y < c : y > c)),
        };
      }
      const a = r.pick([-3, -2, -1, 1, 2, 3]), h = r.int(-5, 5), k = r.int(-9, 9);
      const B = -2 * a * h, Cc = a * h * h + k;
      const up = a > 0;
      return {
        prompt: `What is the range of $f(x) = ${poly([a, B, Cc])}$?`,
        correct: up ? ge(k) : le(k),
        distractors: [
          w(up ? le(k) : ge(k), up ? `$a = ${a} > 0$: parabelen åpner opp og har bunnpunkt.` : `$a = ${a} < 0$: parabelen åpner ned og har toppunkt.`),
          w(up ? ge(h) : le(h), `$${h}$ er $x$-koordinaten til toppunktet. Verdimengden handler om $y$-verdiene.`),
          w(up ? ge(Cc) : le(Cc), `$${Cc}$ er $f(0)$, ikke ekstremverdien.`),
          w(I('y \\in \\mathbb{R}', () => true), `En parabel har alltid en største eller minste verdi.`),
          w(up ? ge(-k) : le(-k), `Fortegnsfeil i $y$-koordinaten.`),
        ],
        fallback: (i) => w(up ? ge(k + i + 1) : le(k - i - 1), 'Finn $y$-koordinaten til topp-/bunnpunktet.'),
        explanation: [
          st(`Toppunktets $x$: $x = -\\dfrac{b}{2a} = -\\dfrac{${B}}{${2 * a}} = ${h}$.`, 'Parabelen er symmetrisk om denne linja, så ekstremverdien ligger der.'),
          st(`$f(${h}) = ${k}$.`, 'Sett inn for å finne $y$-verdien.'),
          st(`$a ${up ? '> 0' : '< 0'}$, så ${up ? 'minste' : 'største'} verdi er $${k}$: $y ${up ? '\\ge' : '\\le'} ${k}$.`, up ? 'Positiv $a$ gir en «smilende» parabel.' : 'Negativ $a$ gir en «sur» parabel.'),
        ],
        check: () => {
          const xv = -B / (2 * a);
          return xv === h && a * xv * xv + B * xv + Cc === k;
        },
      };
    },
  },
  {
    id: 'fn-transform',
    topic: 'functions',
    name: 'Flytte og speile grafer',
    levels: [1, 2, 3],
    gen(r, level) {
      const kind = r.int(0, 2);
      const h = level === 1 ? 0 : r.intNZ(-5, 5), k = r.intNZ(-6, 6);
      const refl = level === 3;
      const btex = ['x^2', '|x|', '\\sqrt{x}'][kind];
      const wrap = (hh: number) => [`(${xMinus(hh)})^2`, `|${xMinus(hh)}|`, `\\sqrt{${xMinus(hh)}}`][kind];
      const opt = (hh: number, kk: number, neg = refl): Opt => ({ text: `$y = ${neg ? '-' : ''}${hh === 0 ? btex : wrap(hh)}${signed(kk)}$`, key: `tr:${neg ? -1 : 1},${hh},${kk}` });
      const base = [(x: number) => x * x, (x: number) => Math.abs(x), (x: number) => Math.sqrt(x)][kind];
      const g = (x: number) => (refl ? -1 : 1) * base(x - h) + k;
      const desc = `${refl ? `reflected in the $x$-axis, then ` : ''}${h !== 0 ? `shifted ${Math.abs(h)} unit${Math.abs(h) > 1 ? 's' : ''} to the ${h > 0 ? 'right' : 'left'} and ` : 'shifted '}${Math.abs(k)} unit${Math.abs(k) > 1 ? 's' : ''} ${k > 0 ? 'up' : 'down'}`;
      return {
        prompt: `The graph of $y = ${btex}$ is ${desc}. What is the equation of the new graph?`,
        correct: opt(h, k),
        distractors: [
          ...(h !== 0 ? [w(opt(-h, k), `${h > 0 ? 'Høyre' : 'Venstre'}forskyvning gir $x ${h > 0 ? '-' : '+'} ${Math.abs(h)}$ inni funksjonen. Fortegnet virker «motsatt» av det man venter.`), w(opt(k, h), `Du byttet om den horisontale og den vertikale forskyvningen.`)] : [w(opt(-k, 0), `Fortegnsfeil: «${k > 0 ? 'up' : 'down'}» betyr $${k > 0 ? '+' : '-'}${Math.abs(k)}$ utenfor.`), w(opt(-k, 0, !refl), 'Feil fortegn på konstanten.')]),
          w(opt(h, -k), `Vertikal forskyvning: «${k > 0 ? 'up' : 'down'}» gir $${k > 0 ? '+' : '-'}${Math.abs(k)}$, altså samme fortegn som retningen.`),
          w(h !== 0 ? opt(-h, -k) : opt(k, 0), h !== 0 ? 'Begge forskyvningene har feil fortegn.' : 'En vertikal forskyvning legges til **utenfor** funksjonen, ikke inni.'),
          ...(refl ? [w(opt(h, k, false), 'Du glemte speilingen. Speiling i $x$-aksen gir minus foran funksjonen.'), w(opt(h, -k, false), 'Speilingen ble brukt på konstanten i stedet for på funksjonen.')] : []),
        ],
        fallback: (i) => w(opt(h + i + 1, k), 'Sjekk forskyvningen.'),
        explanation: [
          ...(refl ? [st(`Speiling i $x$-aksen: $y = -${btex}$.`, 'Alle $y$-verdier skifter fortegn, så grafen «vendes opp ned».')] : []),
          ...(h !== 0 ? [st(`${h > 0 ? 'Høyre' : 'Venstre'} $${Math.abs(h)}$: bytt $x$ med $x ${signed(-h)}$.`, `Punktet som før lå ved $x = 0$, ligger nå ved $x = ${h}$. For at uttrykket inni skal bli $0$ der, må vi trekke fra $${h}$.`)] : []),
          st(`${k > 0 ? 'Opp' : 'Ned'} $${Math.abs(k)}$: legg til $${k}$ utenfor.`, 'Alle $y$-verdier flyttes like mye.'),
          st(`Resultat: $${opt(h, k).text.slice(1, -1)}$.`, 'Sjekk ved å se hvor topp- eller startpunktet havner.'),
        ],
        check: () => [0.5, 2, 4.5].every((t) => approx((refl ? -1 : 1) * (g(h + t) - k), base(t))),
      };
    },
  },
  {
    id: 'fn-graph-props',
    topic: 'functions',
    name: 'Grafer til elementære funksjoner',
    levels: [1, 2, 3],
    gen(r, level) {
      const props = PROPS.filter((p) => p.lvl <= level && (level === 1 || p.lvl >= level - 1));
      for (;;) {
        const p = r.pick(props);
        const yes = EFS.filter(p.has), no = EFS.filter((g) => !p.has(g));
        if (!yes.length || no.length < 4) continue;
        const c = r.pick(yes);
        const ds = r.shuffle([...no]).slice(0, 4);
        return {
          prompt: `Which of the following functions ${p.tex}?`,
          correct: { text: `$${c.tex}$`, key: 'l:' + c.tex },
          distractors: ds.map((g) => w({ text: `$${g.tex}$`, key: 'l:' + g.tex }, p.why(g))),
          explanation: [
            st(`Test egenskapen på hvert alternativ med noen få $x$-verdier, for eksempel $x = -1, 0, 1, 2$.`, 'Det er raskere enn å tegne alle grafene, og et moteksempel er nok til å utelukke et alternativ.'),
            st(`$${c.tex}$ har egenskapen.`, `Det kan sjekkes direkte: ${c.f(0) === 0 ? `$f(0) = 0$` : Number.isFinite(c.f(0)) ? `$f(0) = ${num(c.f(0))}$` : '$f(0)$ er udefinert'}, $f(1) = ${num(c.f(1))}$, $f(-1) = ${Number.isFinite(c.f(-1)) ? num(c.f(-1)) : '\\text{udefinert}'}$.`),
          ],
          check: () => p.has(c) && ds.every((g) => !p.has(g)),
        };
      }
    },
  },
];

export { Frac, F };
