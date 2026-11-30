import { Frac } from '../../lib/frac';
import { lin, num, par, poly, setTex, signed, xMinus } from '../../lib/fmt';
import { F, I, N, S, T, gridPoints, st, w } from '../opt';
import type { Opt, Step, Template } from '../types';

const coefTex = (a: number) => (a === 1 ? '' : a === -1 ? '-' : String(a));
const fsetOpt = (fs: Frac[]) => {
  const sorted = [...fs].sort((a, b) => a.value - b.value).filter((f, i, arr) => i === 0 || !f.eq(arr[i - 1]));
  return S(setTex(sorted), sorted.map((f) => f.value));
};
const iset = (vals: number[]) => S(setTex([...new Set(vals)].sort((a, b) => a - b)), vals);
const opTex: Record<string, string> = { '<': '<', '>': '>', '<=': '\\le', '>=': '\\ge' };
const cmp = (v: number, op: string) => (op === '<' ? v < 0 : op === '>' ? v > 0 : op === '<=' ? v <= 0 : v >= 0);
const flip: Record<string, string> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };

function region(inside: boolean, lo: number, loIn: boolean, hi: number, hiIn: boolean): Opt {
  if (inside) return I(`${lo} ${loIn ? '\\le' : '<'} x ${hiIn ? '\\le' : '<'} ${hi}`, (x) => (loIn ? x >= lo : x > lo) && (hiIn ? x <= hi : x < hi));
  return I(`x ${loIn ? '\\le' : '<'} ${lo} \\text{ or } x ${hiIn ? '\\ge' : '>'} ${hi}`, (x) => (loIn ? x <= lo : x < lo) || (hiIn ? x >= hi : x > hi));
}
const half = (lt: boolean, v: number, incl: boolean) => I(`x ${lt ? (incl ? '\\le' : '<') : incl ? '\\ge' : '>'} ${v}`, (x) => (lt ? (incl ? x <= v : x < v) : incl ? x >= v : x > v));
export const gridAgrees = (opt: Opt, truth: (x: number) => boolean) => gridPoints.length > 0 && opt.key === I('', truth).key;

/** expression in several letters, compared by evaluating at fixed sample values */
const SAMPLE = [{ a: 2.3, b: 5.7, c: 1.9, s: 7.1, t: 3.3, v: 4.2, P: 1300, r: 0.07, A: 1650, C: 23, F: 73, f: 1.7, m: 2.9, h: 3.1, V: 12.5 }, { a: 4.1, b: 9.3, c: 2.6, s: 5.5, t: 1.4, v: 2.8, P: 800, r: 0.03, A: 950, C: -5, F: 23, f: 2.2, m: 1.3, h: 0.7, V: 4.4 }];
type Vars = (typeof SAMPLE)[0];
const M = (tex: string, fn: (v: Vars) => number): Opt => ({ text: `$${tex}$`, key: 'm:' + SAMPLE.map((v) => { const x = fn(v); return Number.isFinite(x) ? Math.round(x * 1e6) / 1e6 : 'inf'; }).join(',') });

export const equations: Template[] = [
  {
    id: 'eq-linear',
    topic: 'equations',
    name: 'Førstegradslikning',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const a = r.pick([2, 3, 4, 5, -2, -3]), x0 = r.int(-9, 9), b = r.intNZ(-12, 12);
        const c = a * x0 + b;
        return {
          prompt: `Solve for $x$: $${lin(a, b)} = ${c}$`,
          correct: N(x0),
          distractors: [
            w(F(new Frac(c + b, a)), `Du la til $${b}$ på høyre side i stedet for å trekke fra. Når $${signed(b).trim()}$ flyttes over, skifter det fortegn.`),
            w(N(c - b), `Du glemte å dele på $${a}$ til slutt.`),
            w(F(new Frac(c - b, -a)), `Du delte på $${-a}$ i stedet for $${a}$.`),
            w(N(c * a - b), `Du ganget med $${a}$ i stedet for å dele.`),
          ],
          fallback: (i) => w(N(x0 + i + 1), `Sett svaret inn i likningen for å sjekke.`),
          explanation: [
            st(`${b > 0 ? 'Trekk fra' : 'Legg til'} $${Math.abs(b)}$ på begge sider: $${a}x = ${c - b}$.`, `Vi vil ha $x$ alene. Det vi gjør på den ene siden, må vi gjøre på den andre, så likheten holder.`),
            st(`Del på $${a}$: $x = ${x0}$.`, `$${a}x$ betyr $${a}$ ganger $x$, og det motsatte av å gange er å dele.`),
            st(`Sjekk: $${a}\\cdot${par(x0)}${signed(b)} = ${c}$ ✓`, `Å sette inn svaret tar sekunder og fanger regnefeil.`),
          ],
          check: () => a * x0 + b === c,
        };
      }
      if (level === 3) {
        const p = r.pick([2, 3, 4, 5]), q = r.pick([2, 3, 4, 6].filter((z) => z !== p)), x0 = r.int(-6, 9);
        const a = r.int(-5, 5), b = r.int(-5, 5);
        const cF = new Frac(x0 + a, p).sub(new Frac(x0 - b, q));
        if (!cF.isInt()) return equations[0].gen(r, 2);
        const c = cF.n;
        const L = p * q / (p * q === 0 ? 1 : 1);
        return {
          prompt: `Solve for $x$: $\\dfrac{${xMinus(-a)}}{${p}} - \\dfrac{${xMinus(b)}}{${q}} = ${c}$`,
          correct: N(x0),
          distractors: [
            w(F(new Frac(c * L - q * a - p * b, q - p)), `Minus foran brøken gjelder hele telleren: $-(x ${signed(-b)}) = -x ${signed(b)}$. Her ble fortegnet på $${b}$ feil.`),
            w(F(new Frac(c - q * a + p * b, q - p)), `Du glemte å gange høyresiden med fellesnevneren $${L}$.`),
            w(N(-x0), `Fortegnsfeil når $x$-leddene samles.`),
            w(F(new Frac(c * L + q * a - p * b, q - p)), `Sjekk fortegnet når konstantene flyttes over.`),
          ],
          fallback: (i) => w(N(x0 + i + 1), `Gang alle ledd med fellesnevneren og løs på nytt.`),
          explanation: [
            st(`Gang alle ledd med fellesnevneren $${L}$: $${q}(${xMinus(-a)}) - ${p}(${xMinus(b)}) = ${c * L}$.`, `Da forsvinner brøkene, og likningen blir mye enklere å løse.`),
            st(`Gang ut: $${lin(q, q * a)} ${signed(-p)}x ${signed(p * b)} = ${c * L}$.`, `Minus foran parentesen snur fortegnet på **begge** leddene inni.`),
            st(`$${q - p}x = ${c * L - q * a - p * b} \\Rightarrow x = ${x0}$.`, `Samle $x$-ledd og tall hver for seg, og del på koeffisienten.`),
          ],
          check: () => new Frac(x0 + a, p).sub(new Frac(x0 - b, q)).eq(c),
        };
      }
      const a = r.intNZ(-5, 5), b = r.intNZ(-6, 6), c = r.int(-9, 9), x0 = r.int(-8, 8);
      let d;
      do d = r.intNZ(-5, 5);
      while (d === a);
      const e = a * (x0 + b) - c - d * x0;
      return {
        prompt: `Solve for $x$: $${coefTex(a)}(${xMinus(-b)})${signed(-c)} = ${lin(d, e)}$`,
        correct: N(x0),
        distractors: [
          w(F(new Frac(e - b + c, a - d)), `Du ganget bare $x$ med $${a}$, ikke $${b}$. Når en parentes ganges ut, skal **hvert** ledd inni ganges.`),
          a + d === 0 ? w(N(x0 + 1), `Sjekk fortegnet når $${d}x$ flyttes over.`) : w(F(new Frac(e + c - a * b, a + d)), `Da du flyttet $${d}x$ over, glemte du å skifte fortegn.`),
          w(N(-x0), `Riktig tall, men fortegnsfeil i siste steg.`),
          w(F(new Frac(e + c + a * b, a - d)), `Fortegnsfeil på $${a * b}$ da det ble flyttet over.`),
          w(F(new Frac(e - c - a * b, a - d)), `Fortegnsfeil på $${c}$ da det ble flyttet over.`),
        ],
        explanation: [
          st(`Gang ut parentesen: $${lin(a, a * b)}${signed(-c)} = ${lin(d, e)}$.`, `$${a}$ ganges med både $x$ og $${b}$.`),
          st(`Samle $x$-ledd til venstre og tall til høyre: $${coefTex(a - d)}x = ${e} ${signed(c)} ${signed(-a * b)} = ${e + c - a * b}$.`, `Et ledd som flyttes over likhetstegnet skifter fortegn. Det er det samme som å legge til eller trekke fra på begge sider.`),
          st(`Del på $${a - d}$: $x = ${x0}$.`, `Til slutt fjerner vi tallet foran $x$.`),
        ],
        check: () => a * (x0 + b) - c === d * x0 + e,
      };
    },
  },
  {
    id: 'eq-rearrange',
    topic: 'equations',
    name: 'Snu en formel',
    levels: [1, 2, 3],
    gen(r, level) {
      const items = {
        1: [
          { prompt: 'v = \\dfrac{s}{t}', ask: 't', c: M('t = \\dfrac{s}{v}', (x) => x.s / x.v), d: [w(M('t = sv', (x) => x.s * x.v), 'Du ganget med $v$ i stedet for å dele. Fra $v = \\frac st$: gang med $t$ ($vt = s$), del så på $v$.'), w(M('t = \\dfrac{v}{s}', (x) => x.v / x.s), 'Brøken er snudd. Sjekk med tall: $v = 10$, $s = 20$ gir $t = 2$.'), w(M('t = s - v', (x) => x.s - x.v), 'Formelen er en brøk, ikke en differanse.'), w(M('t = v - s', (x) => x.v - x.s), 'Formelen er en brøk, ikke en differanse.')], steps: [st('Gang begge sider med $t$: $vt = s$.', 'Vi vil få $t$ ut av nevneren.'), st('Del på $v$: $t = \\dfrac{s}{v}$.', 'Nå står $t$ alene.')] },
          { prompt: 'A = \\dfrac{bh}{2}', ask: 'h', c: M('h = \\dfrac{2A}{b}', (x) => (2 * x.A) / x.b), d: [w(M('h = \\dfrac{A}{2b}', (x) => x.A / (2 * x.b)), 'Du delte på $2$ i stedet for å gange. $2$ står i nevneren, så den må ganges over.'), w(M('h = 2Ab', (x) => 2 * x.A * x.b), '$b$ må deles, ikke ganges.'), w(M('h = \\dfrac{Ab}{2}', (x) => (x.A * x.b) / 2), 'Både $2$ og $b$ står på feil side.'), w(M('h = A - 2b', (x) => x.A - 2 * x.b), 'Formelen har ganging og deling, ikke minus.')], steps: [st('Gang med $2$: $2A = bh$.', 'Vi fjerner brøken først.'), st('Del på $b$: $h = \\dfrac{2A}{b}$.', '$h$ er ganget med $b$, så vi deler på $b$.')] },
        ],
        2: [
          { prompt: 'A = P(1 + rt)', ask: 't', c: M('t = \\dfrac{A - P}{Pr}', (x) => (x.A - x.P) / (x.P * x.r)), d: [w(M('t = \\dfrac{A}{Pr} - 1', (x) => x.A / (x.P * x.r) - 1), 'Etter at du deler på $P$, blir det $\\frac AP - 1 = rt$. Du må dele **hele** venstresiden på $r$, også $-1$.'), w(M('t = \\dfrac{A - P}{r}', (x) => (x.A - x.P) / x.r), 'Du glemte å dele på $P$.'), w(M('t = \\dfrac{A - 1}{Pr}', (x) => (x.A - 1) / (x.P * x.r)), 'Du trakk fra $1$ før du delte på $P$. Del først: $\\frac AP = 1 + rt$.'), w(M('t = \\dfrac{A}{P} - r', (x) => x.A / x.P - x.r), '$r$ og $t$ er ganget med hverandre, så du må dele på $r$.')], steps: [st('Del på $P$: $\\dfrac{A}{P} = 1 + rt$.', 'Parentesen er ganget med $P$, så den må fjernes først.'), st('Trekk fra $1$: $\\dfrac{A}{P} - 1 = rt$, altså $\\dfrac{A - P}{P} = rt$.', 'Nå står $rt$ alene på høyre side.'), st('Del på $r$: $t = \\dfrac{A - P}{Pr}$.', 'Til slutt isolerer vi $t$.')] },
          { prompt: 'F = \\tfrac{9}{5}C + 32', ask: 'C', c: M('C = \\tfrac{5}{9}(F - 32)', (x) => (5 / 9) * (x.F - 32)), d: [w(M('C = \\tfrac{5}{9}F - 32', (x) => (5 / 9) * x.F - 32), 'Du må trekke fra $32$ **før** du ganger med $\\frac59$. Ellers blir bare $F$ ganget.'), w(M('C = \\tfrac{9}{5}(F - 32)', (x) => (9 / 5) * (x.F - 32)), 'For å fjerne $\\frac95$ ganger du med den **omvendte** brøken $\\frac59$.'), w(M('C = \\tfrac{5}{9}(F + 32)', (x) => (5 / 9) * (x.F + 32)), '$+32$ flyttes over som $-32$.'), w(M('C = \\tfrac{5}{9}F + 32', (x) => (5 / 9) * x.F + 32), 'Fortegnsfeil, og i tillegg feil rekkefølge.')], steps: [st('Trekk fra $32$: $F - 32 = \\tfrac95 C$.', 'Vi fjerner leddet som er lagt til, før vi deler.'), st('Gang med $\\tfrac59$: $C = \\tfrac59(F - 32)$.', 'Å gange med den omvendte brøken opphever $\\frac95$.')] },
        ],
        3: [
          { prompt: '\\dfrac{1}{f} = \\dfrac{1}{a} + \\dfrac{1}{b}', ask: 'b', c: M('b = \\dfrac{af}{a - f}', (x) => (x.a * x.f) / (x.a - x.f)), d: [w(M('b = f - a', (x) => x.f - x.a), 'Du kan ikke snu hvert ledd for seg. $\\frac1b = \\frac1f - \\frac1a$, og så må høyresiden skrives som én brøk.'), w(M('b = \\dfrac{af}{f - a}', (x) => (x.a * x.f) / (x.f - x.a)), 'Fortegnsfeil i nevneren: $\\frac1f - \\frac1a = \\frac{a - f}{af}$.'), w(M('b = \\dfrac{a - f}{af}', (x) => (x.a - x.f) / (x.a * x.f)), 'Dette er $\\frac1b$. Du må snu brøken til slutt.'), w(M('b = \\dfrac{a + f}{af}', (x) => (x.a + x.f) / (x.a * x.f)), 'Fortegnsfeil, og brøken er ikke snudd.')], steps: [st('Isoler $\\frac1b$: $\\dfrac1b = \\dfrac1f - \\dfrac1a$.', 'Vi flytter det vi ikke skal finne over til den andre siden.'), st('Fellesnevner: $\\dfrac1b = \\dfrac{a - f}{af}$.', 'Brøker trekkes fra med fellesnevner $af$.'), st('Snu begge sider: $b = \\dfrac{af}{a - f}$.', 'Hvis to brøker er like, er de omvendte også like.')] },
          { prompt: 'V = \\dfrac{1}{3}\\pi r^2 h', ask: 'r', c: M('r = \\sqrt{\\dfrac{3V}{\\pi h}}', (x) => Math.sqrt((3 * x.V) / (Math.PI * x.h))), d: [w(M('r = \\dfrac{3V}{\\pi h}', (x) => (3 * x.V) / (Math.PI * x.h)), 'Dette er $r^2$. Du må ta kvadratroten til slutt.'), w(M('r = \\sqrt{\\dfrac{V}{3\\pi h}}', (x) => Math.sqrt(x.V / (3 * Math.PI * x.h))), '$\\frac13$ fjernes ved å **gange** med $3$, ikke dele.'), w(M('r = \\dfrac{\\sqrt{3V}}{\\pi h}', (x) => Math.sqrt(3 * x.V) / (Math.PI * x.h)), 'Roten skal tas av **hele** brøken.'), w(M('r = \\sqrt{3V\\pi h}', (x) => Math.sqrt(3 * x.V * Math.PI * x.h)), '$\\pi$ og $h$ må deles, ikke ganges.')], steps: [st('Gang med $3$: $3V = \\pi r^2 h$.', 'Fjern brøken først.'), st('Del på $\\pi h$: $r^2 = \\dfrac{3V}{\\pi h}$.', 'Nå står $r^2$ alene.'), st('Ta kvadratroten: $r = \\sqrt{\\dfrac{3V}{\\pi h}}$.', 'Kvadratroten opphever kvadratet. $r > 0$ fordi det er en lengde.')] },
        ],
      };
      const it: { prompt: string; ask: string; c: Opt; d: readonly Opt[]; steps: readonly Step[] } = r.pick(items[level] as readonly { prompt: string; ask: string; c: Opt; d: readonly Opt[]; steps: readonly Step[] }[]);
      return {
        prompt: `Given $${it.prompt}$ (all quantities positive), express $${it.ask}$ in terms of the other quantities.`,
        correct: it.c,
        distractors: [...it.d],
        explanation: [...it.steps, st('Sjekk med tall: velg enkle verdier, regn ut den kjente størrelsen, og se at formelen gir tilbake det du startet med.', 'Testing med tall avslører de fleste omformingsfeil på sekunder.')],
        check: () => {
          // plug the answer back into the original relation with the sample values
          return SAMPLE.every((v) => {
            const val = Number(it.c.key.slice(2).split(',')[SAMPLE.indexOf(v)]);
            if (it.ask === 't' && it.prompt.startsWith('v')) return Math.abs(v.s / val - v.v) < 1e-4;
            if (it.ask === 'h') return Math.abs((v.b * val) / 2 - v.A) < 1e-4;
            if (it.ask === 't') return Math.abs(v.P * (1 + v.r * val) - v.A) < 1e-3;
            if (it.ask === 'C') return Math.abs((9 / 5) * val + 32 - v.F) < 1e-4;
            if (it.ask === 'b') return Math.abs(1 / v.a + 1 / val - 1 / v.f) < 1e-5;
            return Math.abs((1 / 3) * Math.PI * val * val * v.h - v.V) < 1e-4;
          });
        },
      };
    },
  },
  {
    id: 'eq-quadratic',
    topic: 'equations',
    name: 'Andregradslikning',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const v = r.bool();
        const k = r.int(1, 9);
        if (v) {
          return {
            prompt: `Find all real solutions of $x^2 = ${k * k}$.`,
            correct: iset([-k, k]),
            distractors: [
              w(iset([k]), `Du glemte den negative løsningen: $(${-k})^2 = ${k * k}$ også.`),
              w(iset([-k * k, k * k]), `Du skal ta kvadratroten av $${k * k}$, ikke beholde tallet.`),
              w(iset([k * k / 2]), `Kvadratrot er ikke det samme som å halvere.`),
              w(T('No real solutions'), `Et positivt tall har alltid to kvadratrøtter.`),
            ],
            fallback: (i) => w(iset([-k - i - 1, k + i + 1]), `Sjekk ved å kvadrere: $(${k + i + 1})^2 \\neq ${k * k}$.`),
            explanation: [st(`$x = \\pm\\sqrt{${k * k}} = \\pm ${k}$.`, `Både $${k}$ og $${-k}$ gir $${k * k}$ når de kvadreres, fordi minus ganger minus er pluss.`)],
            check: () => k * k === (-k) ** 2,
          };
        }
        const b = r.intNZ(-9, 9);
        return {
          prompt: `Find all real solutions of $${poly([1, -b, 0])} = 0$.`,
          correct: iset([0, b]),
          distractors: [
            w(iset([b]), `Du delte på $x$ og mistet løsningen $x = 0$. Faktoriser i stedet: $x(x ${signed(-b)}) = 0$.`),
            w(iset([0, -b]), `Fortegnsfeil: $x ${signed(-b)} = 0$ gir $x = ${b}$.`),
            w(iset([-b]), `Både fortegnsfeil og manglende $x = 0$.`),
            w(T('No real solutions'), `Faktoriser: $x(x ${signed(-b)}) = 0$ har løsninger.`),
          ],
          explanation: [
            st(`Faktoriser ut $x$: $x(${xMinus(b)}) = 0$.`, `Begge leddene har $x$ som faktor.`),
            st(`Nullproduktregelen: $x = 0$ eller $x = ${b}$.`, `Et produkt er $0$ bare når minst én av faktorene er $0$.`),
          ],
          check: () => b * b - b * b === 0,
        };
      }
      if (level === 3) {
        const p = r.pick([2, 3, 5]), q = r.intNZ(-5, 5), rr = r.intNZ(-5, 5);
        if (q % p === 0) return equations.find((t) => t.id === 'eq-quadratic')!.gen(r, 2);
        // (p x - q)(x - rr) = p x^2 - (p rr + q) x + q rr
        const A = p, B = -(p * rr + q), C = q * rr;
        const x1 = new Frac(q, p);
        return {
          prompt: `Find all real solutions of $${poly([A, B, C])} = 0$.`,
          correct: fsetOpt([x1, new Frac(rr)]),
          distractors: [
            w(fsetOpt([x1.neg(), new Frac(-rr)]), `Begge fortegnene er feil. Røttene har motsatt fortegn av tallene i faktorene $(x - a)$.`),
            w(fsetOpt([new Frac(q), new Frac(rr)]), `Du glemte å dele på $${p}$: $${p}x - ${par(q)} = 0$ gir $x = \\frac{${q}}{${p}}$.`),
            w(fsetOpt([new Frac(p, q), new Frac(rr)]), `Brøken er snudd: $x = \\frac{${q}}{${p}}$.`),
            w(T('No real solutions'), `Diskriminanten er positiv, så det finnes to løsninger.`),
          ],
          fallback: (i) => w(fsetOpt([x1, new Frac(rr + i + 1)]), `Bruk abc-formelen og regn nøye.`),
          explanation: [
            st(`abc-formelen: $x = \\dfrac{${-B} \\pm \\sqrt{${B * B} - 4\\cdot${A}\\cdot${par(C)}}}{${2 * A}}$.`, `Med $a \\neq 1$ er det ofte tryggest å bruke abc-formelen.`),
            st(`$D = ${B * B - 4 * A * C}$, og $\\sqrt{D} = ${Math.sqrt(B * B - 4 * A * C)}$.`, `Er $D$ et kvadrattall, blir svarene rasjonale.`),
            st(`$x = ${x1.tex()}$ eller $x = ${rr}$.`, `Regn ut med $+$ og med $-$.`),
          ],
          check: () => [x1, new Frac(rr)].every((x) => x.mul(x).mul(A).add(x.mul(B)).add(C).eq(0)),
        };
      }
      const k = r.pick([1, 1, 2, 3, -1]);
      let r1, r2;
      do [r1, r2] = [r.int(-7, 7), r.int(-7, 7)];
      while (r1 === r2 || r1 === -r2);
      const B = -k * (r1 + r2), Cc = k * r1 * r2;
      return {
        prompt: `Find all real solutions of $${poly([k, B, Cc])} = 0$.`,
        correct: iset([r1, r2]),
        distractors: [
          w(iset([-r1, -r2]), `Fortegnsfeil: $(x - a) = 0$ gir $x = a$, ikke $-a$. Røttene har motsatt fortegn av tallene i parentesene $(x ${signed(-r1)})(x ${signed(-r2)})$.`),
          w(iset([r1, -r2]), `Fortegnsfeil på den ene roten. Sett den inn og sjekk.`),
          w(iset([-r1, r2]), `Fortegnsfeil på den ene roten. Sett den inn og sjekk.`),
          w(T('No real solutions'), `Diskriminanten er positiv: $${B * B - 4 * k * Cc} > 0$.`),
          w(iset([r1 + r2, r1 * r2]), `Summen og produktet hjelper deg å **finne** røttene, men de er ikke røttene.`),
        ],
        fallback: (i) => w(iset([r1 + i + 1, r2]), `Sett tallet inn i likningen og sjekk.`),
        explanation: [
          k !== 1 ? st(`Del på $${k}$: $${poly([1, -(r1 + r2), r1 * r2])} = 0$.`, `Det gjør faktoriseringen enklere og endrer ikke løsningene.`) : st(`Vi leter etter to tall med sum $${r1 + r2}$ og produkt $${r1 * r2}$.`, `$(x - a)(x - b) = x^2 - (a + b)x + ab$, så sum og produkt kan leses av koeffisientene.`),
          st(`Faktoriser: $(${xMinus(r1)})(${xMinus(r2)}) = 0$.`, `Tallene er $${r1}$ og $${r2}$.`),
          st(`$x = ${r1}$ eller $x = ${r2}$.`, `Nullproduktregelen: én av faktorene må være $0$.`),
        ],
        check: () => [r1, r2].every((x) => k * x * x + B * x + Cc === 0) && B * B - 4 * k * Cc > 0,
      };
    },
  },
  {
    id: 'eq-discriminant',
    topic: 'equations',
    name: 'Diskriminanten',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const target = r.int(0, 2);
        let b = 0, c = 0, D = 0;
        do {
          b = r.int(-8, 8);
          c = r.int(-9, 16);
          D = b * b - 4 * c;
        } while ((target === 0 && D >= 0) || (target === 1 && D !== 0) || (target === 2 && D <= 0));
        const opts = ['No real solutions', 'Exactly one real solution', 'Exactly two real solutions', 'Exactly three real solutions', 'Infinitely many solutions'];
        const ans = D > 0 ? 2 : D === 0 ? 1 : 0;
        const why = [
          `Det ville krevd $D < 0$, men $D = ${D}$.`,
          `Det ville krevd $D = 0$, men $D = ${D}$.`,
          `Det ville krevd $D > 0$, men $D = ${D}$.`,
          'En andregradslikning har aldri mer enn to løsninger.',
          'En andregradslikning har aldri uendelig mange løsninger.',
        ];
        return {
          prompt: `How many real solutions does $${poly([1, b, c])} = 0$ have?`,
          correct: T(opts[ans]),
          distractors: opts.filter((_, i) => i !== ans).map((o) => w(T(o), why[opts.indexOf(o)])),
          explanation: [
            st(`$D = b^2 - 4ac = ${par(b)}^2 - 4\\cdot 1\\cdot ${par(c)} = ${D}$.`, `Diskriminanten er det som står under rottegnet i abc-formelen.`),
            st(`$D ${D > 0 ? '> 0' : D === 0 ? '= 0' : '< 0'}$: ${['ingen reelle løsninger', 'én løsning', 'to løsninger'][ans]}.`, `Positivt tall under roten gir $\\pm$ og dermed to løsninger. Null gir én. Negativt tall har ingen reell kvadratrot.`),
          ],
          check: () => (D > 0 ? 2 : D === 0 ? 1 : 0) === ans,
        };
      }
      const p = r.pick([1, 1, 2, 3]), mm = r.int(1, 6);
      const q = p * mm * mm;
      const k = 2 * p * mm;
      const base = poly([p, 0, q]).replace(/ \+ /, ' + kx + ');
      if (level === 3) {
        const correct = I(`-${k} < k < ${k}`, (x) => x > -k && x < k);
        return {
          prompt: `For which values of $k$ does $${base} = 0$ have **no** real solutions?`,
          correct,
          distractors: [
            w(I(`k < -${k} \\text{ or } k > ${k}`, (x) => x < -k || x > k), `Det er når likningen har **to** løsninger ($D > 0$).`),
            w(I(`-${k} \\le k \\le ${k}`, (x) => x >= -k && x <= k), `Ved $k = \\pm ${k}$ er $D = 0$, og da er det én løsning. Endepunktene skal ikke med.`),
            w(I(`k < ${k}`, (x) => x < k), `Du glemte den negative grensen. $k^2 < ${k * k}$ betyr $-${k} < k < ${k}$.`),
            w(I(`-${k * k} < k < ${k * k}`, (x) => x > -k * k && x < k * k), `Du glemte kvadratroten: $k^2 < ${k * k}$ gir $|k| < ${k}$.`),
          ],
          explanation: [
            st(`Ingen løsninger $\\iff D < 0$: $k^2 - 4\\cdot ${p}\\cdot ${q} < 0$.`, `Er tallet under roten negativt, finnes det ingen reelle løsninger.`),
            st(`$k^2 < ${k * k} \\iff -${k} < k < ${k}$.`, `$k^2 < c$ betyr at $k$ ligger nærmere null enn $\\sqrt{c}$, på begge sider.`),
          ],
          check: () => gridAgrees(correct, (kk) => kk * kk - 4 * p * q < 0),
        };
      }
      const pm = (v: number) => S(`k = \\pm ${v}`, [v, -v]);
      return {
        prompt: `For which values of $k$ does $${base} = 0$ have exactly one real solution?`,
        correct: pm(k),
        distractors: [
          w(S(`k = ${k}`, [k]), `Du glemte den negative løsningen. $k^2 = ${k * k}$ gir $k = \\pm ${k}$.`),
          w(pm(p * mm), `Du glemte faktoren $2$: $\\sqrt{4\\cdot ${p}\\cdot ${q}} = ${k}$.`),
          w(pm(2 * k), `Sjekk: $(${2 * k})^2 - 4\\cdot ${p}\\cdot ${q} \\neq 0$.`),
          w(pm(2 * mm * mm), `Du tok ikke kvadratroten riktig.`),
          w(pm(k * k), `$k^2 = ${k * k}$, så $k = \\pm ${k}$, ikke $\\pm ${k * k}$.`),
        ],
        fallback: (i) => w(pm(k + i + 1), `Sett $D = 0$ og løs for $k$.`),
        explanation: [
          st(`Nøyaktig én løsning $\\iff D = 0$: $k^2 - 4\\cdot ${p}\\cdot ${q} = 0$.`, `Med $D = 0$ blir $\\pm\\sqrt{D} = 0$, så begge løsningene i abc-formelen blir like.`),
          st(`$k^2 = ${k * k} \\Rightarrow k = \\pm ${k}$.`, `Både positiv og negativ $k$ gir samme kvadrat.`),
        ],
        check: () => k * k - 4 * p * q === 0 && (-k) ** 2 - 4 * p * q === 0,
      };
    },
  },
  {
    id: 'eq-irrational',
    topic: 'equations',
    name: 'Rotlikning (falske løsninger)',
    levels: [1, 2],
    gen(r, level) {
      if (level === 1) {
        const b = r.int(1, 9), a = r.int(-9, 9);
        const x0 = b * b - a;
        return {
          prompt: `Solve $\\sqrt{${xMinus(-a)}} = ${b}$.`,
          correct: N(x0),
          distractors: [
            w(N(b - a), `Du glemte å kvadrere $${b}$. For å fjerne rottegnet må **begge** sider kvadreres.`),
            w(N(b * b + a), `Fortegnsfeil når $${a}$ flyttes over.`),
            w(N(Math.sqrt(Math.abs(b - a)) === Math.floor(Math.sqrt(Math.abs(b - a))) ? b * b : x0 + 2 * b), `Kvadrer begge sider: $${xMinus(-a)} = ${b * b}$.`),
            w(N(2 * b - a), `$${b}^2 = ${b * b}$, ikke $2\\cdot ${b}$.`),
          ],
          fallback: (i) => w(N(x0 + i + 1), `Kvadrer begge sider og løs.`),
          explanation: [
            st(`Kvadrer begge sider: $${xMinus(-a)} = ${b * b}$.`, `Kvadrat og kvadratrot opphever hverandre.`),
            st(`$x = ${x0}$. Sjekk: $\\sqrt{${x0 + a}} = ${b}$ ✓.`, `Ved rotlikninger skal du alltid sette prøve.`),
          ],
          check: () => Math.sqrt(x0 + a) === b,
        };
      }
      const b = r.int(-3, 3);
      const sMin = Math.max(2 - b, -b);
      const s = r.int(sMin, sMin + 5);
      const t = 1 - 2 * b - s;
      const a = b * b - s * t;
      return {
        prompt: `Find the solution set of $\\sqrt{${xMinus(-a)}} = ${xMinus(-b)}$.`,
        correct: iset([s]),
        distractors: [
          w(iset([s, t]), `Begge røttene av den kvadrerte likningen tas med. Men $x = ${t}$ gir negativ høyreside ($${t + b}$), og en kvadratrot er aldri negativ. Den er en **falsk** løsning.`),
          w(iset([t]), `$x = ${t}$ er den falske løsningen. Sett den inn: høyresiden blir $${t + b} < 0$.`),
          w(T('No real solution'), `$x = ${s}$ fungerer: $\\sqrt{${s + a}} = ${s + b}$.`),
          w(iset([-s]), `Fortegnsfeil i faktoriseringen.`),
          w(iset([s + 1]), `Sett inn og sjekk: det stemmer ikke.`),
        ],
        fallback: (i) => w(iset([s + i + 2]), `Sett inn og sjekk.`),
        explanation: [
          st(`Kvadrer: $${xMinus(-a)} = (${xMinus(-b)})^2 \\Rightarrow ${poly([1, 2 * b - 1, b * b - a])} = 0$.`, `For å bli kvitt rota kvadrerer vi begge sider.`),
          st(`Løs: $x = ${s}$ eller $x = ${t}$.`, `Vanlig andregradslikning.`),
          st(`Sett prøve: $x = ${t}$ gir høyreside $${t + b} < 0$, men $\\sqrt{\\ldots} \\ge 0$. Bare $x = ${s}$ holder.`, `Kvadrering kan lage falske løsninger fordi både $A = B$ og $A = -B$ gir $A^2 = B^2$.`),
        ],
        check: () => Math.sqrt(s + a) === s + b && t + a >= 0 && Math.sqrt(t + a) !== t + b,
      };
    },
  },
  {
    id: 'eq-quad-ineq',
    topic: 'equations',
    name: 'Ulikheter (1. og 2. grad)',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const a = r.pick([-2, -3, -4, -5]), x0 = r.int(-6, 6), b = r.int(-9, 9);
        const c = a * x0 + b;
        const op = r.pick(['<', '>']);
        // a x + b op c  with a < 0  =>  x flip(op) x0
        const lt = op === '>';
        const correct = half(lt, x0, false);
        return {
          prompt: `Solve $${lin(a, b)} ${op} ${c}$.`,
          correct,
          distractors: [
            w(half(!lt, x0, false), `Du glemte å **snu** ulikhetstegnet da du delte på $${a}$, som er negativt.`),
            w(half(lt, -x0 === x0 ? x0 + 1 : -x0, false), `Fortegnsfeil i tallet: $${c - b} / ${par(a)} = ${x0}$.`),
            w(half(lt, x0, true), `Tegnet er strengt ($${op}$), så endepunktet skal ikke med.`),
            w(half(!lt, -x0 === x0 ? x0 - 1 : -x0, false), `Både fortegnet til tallet og retningen på tegnet er feil.`),
          ],
          fallback: (i) => w(half(lt, x0 + i + 1, false), `Løs som en likning, og snu tegnet når du deler på et negativt tall.`),
          explanation: [
            st(`${b >= 0 ? 'Trekk fra' : 'Legg til'} $${Math.abs(b)}$: $${a}x ${op} ${c - b}$.`, `Som ved likninger kan vi gjøre det samme på begge sider.`),
            st(`Del på $${a}$ og **snu tegnet**: $x ${flip[op] === '<' ? '<' : '>'} ${x0}$.`, `Når du ganger eller deler med et negativt tall, bytter tallene plass på tallinja. Derfor snur ulikheten: $2 < 3$, men $-2 > -3$.`),
          ],
          check: () => gridAgrees(correct, (x) => cmp(a * x + b - c, op)),
        };
      }
      if (level === 3) {
        const k = r.intNZ(-8, 8);
        const lo = Math.min(0, k), hi = Math.max(0, k);
        const correct = region(true, lo, false, hi, false);
        return {
          prompt: `Solve $x^2 < ${k}x$.`,
          correct,
          distractors: [
            w(k > 0 ? half(true, k, false) : half(false, k, false), `Du delte på $x$. Det er ikke lov når du ikke vet fortegnet til $x$, fordi et negativt $x$ snur ulikheten. Flytt over og faktoriser i stedet.`),
            w(region(false, lo, false, hi, false), `Parabelen $x(x ${signed(-k)})$ er negativ **mellom** nullpunktene, ikke utenfor.`),
            w(region(true, lo, true, hi, true), `Tegnet er strengt ($<$), så endepunktene skal ikke med.`),
            w(region(true, -hi, false, -lo, false), `Fortegnsfeil i nullpunktet: $x ${signed(-k)} = 0$ gir $x = ${k}$.`),
          ],
          explanation: [
            st(`Flytt alt over: $x^2 ${signed(-k)}x < 0 \\Rightarrow x(${xMinus(k)}) < 0$.`, `Del **aldri** på $x$ i en ulikhet. Hvis $x$ er negativ, skal tegnet snus, og det vet vi ikke på forhånd.`),
            st(`Nullpunkter: $x = 0$ og $x = ${k}$. Parabelen åpner opp og er negativ mellom dem.`, `For en parabel med positivt $x^2$-ledd er grafen under $x$-aksen mellom nullpunktene.`),
            st(`$${lo} < x < ${hi}$.`, `Strengt tegn gir åpne endepunkter.`),
          ],
          check: () => gridAgrees(correct, (x) => x * x < k * x),
        };
      }
      let r1, r2;
      do [r1, r2] = [r.int(-6, 7), r.int(-6, 7)];
      while (r1 >= r2);
      const op = r.pick(['<', '>', '<=', '>=']);
      const neg = r.bool(0.35);
      const inside = op === '<' || op === '<=';
      const strict = op === '<' || op === '>';
      const shown = neg ? `${poly([-1, r1 + r2, -r1 * r2])} ${opTex[flip[op]]} 0` : `${poly([1, -(r1 + r2), r1 * r2])} ${opTex[op]} 0`;
      const correct = region(inside, r1, !strict, r2, !strict);
      return {
        prompt: `Solve the inequality $${shown}$.`,
        correct,
        distractors: [
          w(region(!inside, r1, !strict, r2, !strict), neg ? `Du glemte å snu tegnet da du ganget med $-1$. Eller så tok du feil område av parabelen.` : `Feil område. En parabel med positivt $x^2$-ledd er **negativ mellom** og **positiv utenfor** nullpunktene.`),
          w(region(inside, r1, strict, r2, strict), strict ? `Tegnet er strengt, så nullpunktene skal ikke med.` : `Med $\\le$ eller $\\ge$ skal nullpunktene med (der er uttrykket lik $0$).`),
          w(region(inside, -r2, !strict, -r1, !strict), `Fortegnsfeil i nullpunktene: $(x ${signed(-r1)}) = 0$ gir $x = ${r1}$.`),
          w(inside ? half(true, r2, !strict) : half(false, r2, !strict), `Du glemte det ene endepunktet. En andregradsulikhet gir enten et intervall mellom nullpunktene eller to deler utenfor.`),
          w(region(!inside, r1, strict, r2, strict), `Både feil område og feil endepunkter.`),
        ],
        explanation: [
          neg ? st(`Gang med $-1$ og snu tegnet: $${poly([1, -(r1 + r2), r1 * r2])} ${opTex[op]} 0$.`, `Det er lettere å se på en parabel som åpner opp. Ganging med et negativt tall snur ulikheten.`) : st(`Parabelen $y = ${poly([1, -(r1 + r2), r1 * r2])}$ åpner opp.`, `Koeffisienten foran $x^2$ er positiv.`),
          st(`Nullpunkter: $(${xMinus(r1)})(${xMinus(r2)}) = 0 \\Rightarrow x = ${r1}, x = ${r2}$.`, `Ulikheten skifter bare fortegn i nullpunktene. Der krysser grafen $x$-aksen.`),
          st(`${inside ? 'Negativ (under aksen) mellom nullpunktene' : 'Positiv (over aksen) utenfor nullpunktene'}: $${correct.text.slice(1, -1)}$.`, `${strict ? 'Strengt tegn: nullpunktene er ikke med.' : 'Med $\\le$/$\\ge$ er nullpunktene med, fordi uttrykket er $0$ der.'}`),
        ],
        check: () => gridAgrees(correct, (x) => cmp((neg ? -1 : 1) * (x * x - (r1 + r2) * x + r1 * r2), neg ? flip[op] : op)),
      };
    },
  },
  {
    id: 'eq-system',
    topic: 'equations',
    name: 'Likningssystemer',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const x0 = r.int(-9, 12), y0 = r.int(-9, 12);
        const s = x0 + y0, d = x0 - y0;
        const askX = r.bool();
        return {
          prompt: `If $x + y = ${s}$ and $x - y = ${d}$, what is $${askX ? 'x' : 'y'}$?`,
          correct: N(askX ? x0 : y0),
          distractors: [
            w(N(askX ? y0 : x0), `Dette er $${askX ? 'y' : 'x'}$, ikke $${askX ? 'x' : 'y'}$.`),
            w(N(askX ? s + d : s - d), `Du glemte å dele på $2$: ${askX ? '$2x' : '$2y'} = ${askX ? s + d : s - d}$.`),
            w(N(askX ? (s - d) / 2 === x0 ? x0 + 1 : (s - d) / 2 : (s + d) / 2 === y0 ? y0 + 1 : (s + d) / 2), `Du la sammen når du skulle trukket fra, eller omvendt.`),
            w(N(s * d === (askX ? x0 : y0) ? s * d + 1 : s * d), `Likningene skal legges sammen eller trekkes fra, ikke ganges.`),
          ],
          fallback: (i) => w(N((askX ? x0 : y0) + i + 1), `Legg sammen likningene for å finne $x$.`),
          explanation: [
            st(`Legg sammen likningene: $2x = ${s + d} \\Rightarrow x = ${x0}$.`, `$+y$ og $-y$ opphever hverandre. Da forsvinner $y$.`),
            st(`Sett inn: $y = ${s} - ${par(x0)} = ${y0}$.`, `Når vi kjenner $x$, gir den første likningen $y$.`),
          ],
          check: () => x0 + y0 === s && x0 - y0 === d,
        };
      }
      if (level === 3) {
        const a = r.intNZ(-5, 5), b = r.intNZ(-5, 5), c = r.int(-12, 12), m = r.pick([2, 3, -2, 4]);
        const kinf = m * c;
        const ask = r.bool() ? 'infinitely many' : 'no';
        const eqTex = (A: number, B: number, Cc: string) => `${coefTex(A)}x ${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}y = ${Cc}`;
        if (ask === 'no') {
          // a x + b y = c ; d x + e y = f is parallel when a/d = b/e  (=> a = mult*d with b = mult*e)
          const d = r.intNZ(-4, 4), e = r.pick([1, 2, 3, -1, -2]), mult = r.pick([2, 3, -2, -3]);
          const bb = mult * e, aa = mult * d, f = r.int(-9, 9);
          let cc = r.int(-12, 12);
          if (cc === mult * f) cc += 1;
          const yTerm = (B: number) => `${B < 0 ? '-' : '+'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}y`;
          return {
            prompt: `For which value of $a$ does the system $\\begin{cases} ax ${yTerm(bb)} = ${cc} \\\\ ${coefTex(d)}x ${yTerm(e)} = ${f} \\end{cases}$ have **no** solution?`,
            correct: N(aa),
            distractors: [
              w(N(d), `Du kopierte koeffisienten fra den andre likningen. Men $y$-koeffisientene er forskjellige ($${bb}$ og $${e}$), så $x$-koeffisientene må stå i **samme forhold**.`),
              w(N(-aa), `Fortegnsfeil: forholdet er $\\frac{${bb}}{${e}} = ${mult}$, så $a = ${mult}\\cdot ${par(d)}$.`),
              w(N(bb), `Dette er $y$-koeffisienten. Det er forholdet mellom koeffisientene som må være likt.`),
              w(F(new Frac(d, mult)), `Du delte i stedet for å gange med forholdet $${mult}$.`),
            ],
            fallback: (i) => w(N(aa + i + 1), `Linjene må ha samme stigning: $\\frac{a}{${d}} = \\frac{${bb}}{${e}}$.`),
            explanation: [
              st(`Ingen løsning $\\iff$ linjene er parallelle (samme stigning), men ikke like.`, `To ulike parallelle linjer krysser aldri, så de har ikke noe felles punkt.`),
              st(`Parallelle når koeffisientene står i samme forhold: $\\frac{a}{${d}} = \\frac{${bb}}{${e}} = ${mult}$, så $a = ${aa}$.`, `Da er venstresiden i likning 1 lik $${mult}$ ganger venstresiden i likning 2.`),
              st(`Sjekk høyresidene: $${cc} \\neq ${mult}\\cdot ${par(f)} = ${mult * f}$, så linjene er ikke like.`, `Ellers hadde det vært uendelig mange løsninger.`),
            ],
            check: () => aa * e - bb * d === 0 && cc !== mult * f,
          };
        }
        return {
          prompt: `For which $k$ does the system $\\begin{cases} ${eqTex(a, b, String(c))} \\\\ ${eqTex(m * a, m * b, 'k')} \\end{cases}$ have infinitely many solutions?`,
          correct: N(kinf),
          distractors: [
            w(N(c), `Hele likningen må ganges med $${m}$, også høyresiden: $k = ${m}\\cdot ${par(c)}$.`),
            w(N(kinf + m), `Da er linjene parallelle, men ikke like, og systemet har **ingen** løsning.`),
            w(N(c + m), `Høyresiden skal ganges med $${m}$, ikke få lagt til $${m}$.`),
            w(N(-kinf === kinf ? kinf + 1 : -kinf), `Fortegnsfeil.`),
          ],
          fallback: (i) => w(N(kinf + i + 2), `Gang hele likning 1 med $${m}$.`),
          explanation: [
            st(`Likning 2 har venstreside lik $${m}$ ganger likning 1.`, `Da er linjene parallelle (eller like).`),
            st(`Uendelig mange løsninger $\\iff$ det er samme linje $\\iff k = ${m}\\cdot ${par(c)} = ${kinf}$.`, `To likninger beskriver samme linje når den ene er den andre ganget med et tall.`),
          ],
          check: () => kinf === m * c,
        };
      }
      const x0 = r.int(-6, 6), y0 = r.int(-6, 6);
      let a1, b1, a2, b2;
      do [a1, b1, a2, b2] = [r.intNZ(-5, 5), r.intNZ(-5, 5), r.intNZ(-5, 5), r.intNZ(-5, 5)];
      while (a1 * b2 - a2 * b1 === 0);
      const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0;
      const eqTex = (a: number, b: number, c: number) => `${coefTex(a)}x ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}y = ${c}`;
      const asks: [string, number][] = [['x + y', x0 + y0], ['x - y', x0 - y0], ['xy', x0 * y0]];
      const [ask, val] = r.pick(asks);
      const pool: [number, string][] = [
        [x0 + y0, `Dette er $x + y$.`], [x0 - y0, `Dette er $x - y$.`], [x0 * y0, `Dette er $xy$.`], [y0 - x0, `Dette er $y - x$, altså motsatt rekkefølge.`],
        [-(x0 + y0), `Fortegnsfeil.`], [x0, `Dette er bare $x$. Du må regne ut $${ask}$.`], [y0, `Dette er bare $y$. Du må regne ut $${ask}$.`],
      ];
      return {
        prompt: `If $\\begin{cases} ${eqTex(a1, b1, c1)} \\\\ ${eqTex(a2, b2, c2)} \\end{cases}$, what is $${ask}$?`,
        correct: N(val),
        distractors: pool.filter(([v]) => v !== val).map(([v, why]) => w(N(v), why)),
        explanation: [
          st(`Gang likningene slik at $y$-koeffisientene blir motsatte, og legg sammen (addisjonsmetoden).`, `Når $y$ forsvinner, står vi igjen med én likning med én ukjent.`),
          st(`Da får vi $x = ${x0}$. Innsatt gir det $y = ${y0}$.`, `Sett inn i en av likningene for å finne den andre ukjente.`),
          st(`$${ask} = ${val}$.`, `Les spørsmålet nøye: det spør om $${ask}$, ikke om $x$ eller $y$ hver for seg.`),
        ],
        check: () => {
          const det = a1 * b2 - a2 * b1;
          const x = (c1 * b2 - b1 * c2) / det, y = (a1 * c2 - a2 * c1) / det;
          return Math.abs((ask === 'x + y' ? x + y : ask === 'x - y' ? x - y : x * y) - val) < 1e-9;
        },
      };
    },
  },
  {
    id: 'eq-abs',
    topic: 'equations',
    name: 'Absoluttverdilikning',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const a = r.int(-8, 8), b = r.int(1, 9);
        return {
          prompt: `Find all solutions of $\\left|${xMinus(a)}\\right| = ${b}$.`,
          correct: iset([a - b, a + b]),
          distractors: [
            w(iset([a + b]), `Du glemte det andre tilfellet: $x ${signed(-a)} = -${b}$.`),
            w(iset([-a - b, -a + b]), `Fortegnsfeil: $|x ${signed(-a)}|$ er avstanden fra $x$ til $${a}$, ikke til $${-a}$.`),
            w(iset([b, -b]), `Du glemte $${a}$ inne i absoluttverditegnet.`),
            w(T('No solution'), `Høyresiden er positiv, så det finnes to løsninger.`),
          ],
          fallback: (i) => w(iset([a + b + i + 1]), `Del opp i to tilfeller.`),
          explanation: [
            st(`$|x ${signed(-a)}| = ${b}$ betyr at avstanden fra $x$ til $${a}$ er $${b}$.`, `Absoluttverdi er avstand på tallinja.`),
            st(`$x = ${a} + ${b} = ${a + b}$ eller $x = ${a} - ${b} = ${a - b}$.`, `Vi kan gå $${b}$ steg til høyre eller $${b}$ steg til venstre fra $${a}$.`),
          ],
          check: () => Math.abs(a + b - a) === b && Math.abs(a - b - a) === b,
        };
      }
      if (level === 3) {
        let a, b;
        do [a, b] = [r.int(-9, 9), r.int(-9, 9)];
        while (a === b || (a + b) % 2 !== 0);
        const m = (a + b) / 2;
        return {
          prompt: `Find all solutions of $\\left|${xMinus(a)}\\right| = \\left|${xMinus(b)}\\right|$.`,
          correct: iset([m]),
          distractors: [
            w(iset([a, b]), `Disse gjør den ene siden lik $0$, men ikke den andre. Likningen betyr «like langt fra $${a}$ og $${b}$».`),
            w(iset([(a - b) / 2]), `Midtpunktet er $\\frac{a + b}{2}$, ikke $\\frac{a - b}{2}$.`),
            w(T('No solution'), `Punktet midt mellom $${a}$ og $${b}$ er like langt fra begge.`),
            w(T('All real numbers'), `Det gjelder bare hvis $${a} = ${b}$.`),
          ],
          fallback: (i) => w(iset([m + i + 1]), `Sjekk: avstanden til $${a}$ og til $${b}$ er ikke lik.`),
          explanation: [
            st(`$|x - a|$ er avstanden fra $x$ til $a$. Likningen sier: $x$ er like langt fra $${a}$ som fra $${b}$.`, `Å tenke avstand gjør likningen nesten triviell.`),
            st(`Det eneste slike punktet er midtpunktet $\\frac{${a} + ${par(b)}}{2} = ${m}$.`, `Alternativt: kvadrer begge sider. Da forsvinner $x^2$, og du får en lineær likning.`),
          ],
          check: () => Math.abs(m - a) === Math.abs(m - b),
        };
      }
      const a = r.intNZ(-4, 4), b = r.int(-8, 8), c0 = r.int(1, 9);
      const noSol = r.bool(0.2);
      const c = noSol ? -c0 : c0;
      const x1 = new Frac(c0 - b, a), x2 = new Frac(-c0 - b, a);
      const NS = T('No solution');
      const sols = fsetOpt([x1, x2]);
      return {
        prompt: `Find all solutions of $\\left|${lin(a, b)}\\right| = ${c}$.`,
        correct: noSol ? NS : sols,
        distractors: noSol
          ? [
              w(sols, `Du løste som om høyresiden var $+${c0}$. En absoluttverdi kan aldri bli negativ.`),
              w(fsetOpt([new Frac(c - b, a)]), `En absoluttverdi kan aldri bli $${c}$.`),
              w(fsetOpt([new Frac(-b, a)]), `Dette gjør absoluttverdien lik $0$, ikke $${c}$.`),
              w(fsetOpt([new Frac(c - b, a), new Frac(-c - b, a)].map((f) => f.neg())), `En absoluttverdi kan aldri bli negativ.`),
            ]
          : [
              w(fsetOpt([x1]), `Du glemte det negative tilfellet: $${lin(a, b)} = -${c0}$.`),
              w(fsetOpt([x2]), `Du glemte det positive tilfellet: $${lin(a, b)} = ${c0}$.`),
              w(fsetOpt([new Frac(c0 - b, a), new Frac(c0 + b, a)]), `I det andre tilfellet ble fortegnet på $${b}$ feil.`),
              w(NS, `Høyresiden er positiv, så det finnes løsninger.`),
              w(fsetOpt([x1, x1.neg()]), `Løsningene er ikke $\\pm$ hverandre når det står et konstantledd inne i absoluttverdien.`),
              w(fsetOpt([new Frac(b - c0, a), new Frac(b + c0, a)]), `Fortegnsfeil når $${b}$ flyttes over.`),
            ],
        fallback: (i) => w(fsetOpt([x1.add(i + 1), x2]), `Del opp i to tilfeller og løs hver for seg.`),
        explanation: noSol
          ? [st(`En absoluttverdi er aldri negativ, så $|\\ldots| = ${c}$ har ingen løsning.`, `Absoluttverdi er en avstand, og avstander er $\\ge 0$.`)]
          : [
              st(`To tilfeller: $${lin(a, b)} = ${c0}$ eller $${lin(a, b)} = -${c0}$.`, `Tallet inne i absoluttverdien kan være $${c0}$ eller $-${c0}$. Begge har absoluttverdi $${c0}$.`),
              st(`Tilfelle 1: $x = ${x1.tex()}$. Tilfelle 2: $x = ${x2.tex()}$.`, `Løs hver lineære likning for seg.`),
            ],
        check: () => (noSol ? c < 0 : [x1, x2].every((x) => x.mul(a).add(b).abs().eq(c)) && !x1.eq(x2)),
      };
    },
  },
  {
    id: 'eq-abs-ineq',
    topic: 'equations',
    name: 'Absoluttverdiulikhet',
    levels: [1, 2, 3],
    gen(r, level) {
      const sc = level === 3 ? r.pick([2, 3]) : 1;
      const a0 = level === 1 ? 0 : r.intNZ(-6, 6), b = r.int(1, 6);
      const op = r.pick(['<', '>', '<=', '>=']);
      const inside = op === '<' || op === '<=';
      const strict = op === '<' || op === '>';
      // |sc x - sc a0| op sc b  -> |x - a0| op b
      const shown = sc === 1 ? `\\left|${xMinus(a0)}\\right| ${opTex[op]} ${b}` : `\\left|${lin(sc, -sc * a0)}\\right| ${opTex[op]} ${sc * b}`;
      const correct = region(inside, a0 - b, !strict, a0 + b, !strict);
      return {
        prompt: `Solve $${shown}$.`,
        correct,
        distractors: [
          w(a0 === 0 ? region(inside, -2 * b, !strict, 2 * b, !strict) : region(inside, -a0 - b, !strict, -a0 + b, !strict), a0 === 0 ? `Grensen er $${b}$, ikke $${2 * b}$.` : `Feil sentrum: $|x ${signed(-a0)}|$ måler avstand til $${a0}$, ikke til $${-a0}$.`),
          w(region(!inside, a0 - b, !strict, a0 + b, !strict), inside ? `«Mindre enn» betyr **nærmere** sentrum, altså mellom grensene.` : `«Større enn» betyr **lenger unna** sentrum, altså utenfor grensene.`),
          w(region(inside, a0 - b, strict, a0 + b, strict), strict ? `Strengt tegn: grensene skal ikke med.` : `Med $\\le$/$\\ge$ skal grensene med.`),
          w(inside ? half(true, a0 + b, !strict) : half(false, a0 + b, !strict), `Du glemte den andre siden. Absoluttverdi gir to grenser, én på hver side av $${a0}$.`),
          ...(sc > 1 ? [w(region(inside, sc * a0 - sc * b, !strict, sc * a0 + sc * b, !strict), `Du glemte å dele på $${sc}$. Skriv om til $|x ${signed(-a0)}| ${opTex[op]} ${b}$ først.`)] : [w(region(inside, a0 - 2 * b, !strict, a0 + 2 * b, !strict), `Grensen er $${b}$ fra sentrum, ikke $${2 * b}$.`)]),
        ],
        explanation: [
          ...(sc > 1 ? [st(`Del på $${sc}$: $|x ${signed(-a0)}| ${opTex[op]} ${b}$.`, `$|${sc}x ${signed(-sc * a0)}| = ${sc}|x ${signed(-a0)}|$. Faktoren $${sc}$ kan settes utenfor.`)] : []),
          st(`$|x ${signed(-a0)}|$ er avstanden fra $x$ til $${a0}$. Den skal være ${inside ? 'mindre' : 'større'} enn ${strict ? '' : 'eller lik '}$${b}$.`, `Å tolke absoluttverdi som avstand gir svaret uten regning.`),
          st(`Grenser: $${a0} - ${b} = ${a0 - b}$ og $${a0} + ${b} = ${a0 + b}$. Svar: $${correct.text.slice(1, -1)}$.`, inside ? `Nær sentrum gir ett intervall mellom grensene.` : `Langt fra sentrum gir to deler utenfor grensene.`),
        ],
        check: () => gridAgrees(correct, (x) => cmp(Math.abs(sc * x - sc * a0) - sc * b, op)),
      };
    },
  },
  {
    id: 'eq-rational-ineq',
    topic: 'equations',
    name: 'Brøkulikhet (definisjonsmengde!)',
    levels: [2, 3],
    gen(r, level) {
      let a, b;
      do [a, b] = [r.int(-6, 6), r.int(-6, 6)];
      while (a === b);
      if (level === 3) {
        // (x - a)/(x - b) >= 1  <=>  (b - a)/(x - b) >= 0
        const correct = b > a ? half(false, b, false) : half(true, b, false);
        return {
          prompt: `Solve $\\dfrac{${xMinus(a)}}{${xMinus(b)}} \\ge 1$.`,
          correct,
          distractors: [
            w(I('x \\in \\mathbb{R}', () => true), `Du ganget med $(${xMinus(b)})$ og fikk $${-a} \\ge ${-b}$ (alltid sann eller alltid usann). Men du kan ikke gange med et uttrykk når du ikke kjenner fortegnet.`),
            w(b > a ? half(true, b, false) : half(false, b, false), `Feil side. Trekk fra $1$: $\\frac{${b - a}}{${xMinus(b)}} \\ge 0$, og se på fortegnet til nevneren.`),
            w(b > a ? half(false, b, true) : half(true, b, true), `$x = ${b}$ gjør nevneren null og kan aldri være med.`),
            w(I('\\text{no solution}', () => false), `Prøv et tall, for eksempel $x = ${b + (b > a ? 1 : -1)}$. Det oppfyller ulikheten.`),
          ],
          explanation: [
            st(`Trekk fra $1$: $\\dfrac{${xMinus(a)}}{${xMinus(b)}} - 1 = \\dfrac{${b - a}}{${xMinus(b)}} \\ge 0$.`, `Vi vil ha $0$ på høyre side for å kunne bruke fortegnslinje. Vi ganger **ikke** med nevneren, fordi vi ikke vet fortegnet.`),
            st(`Telleren $${b - a}$ er ${b > a ? 'positiv' : 'negativ'}, så brøken er $\\ge 0$ når nevneren er ${b > a ? 'positiv' : 'negativ'}.`, `En brøk er positiv når teller og nevner har samme fortegn.`),
            st(`$x ${b > a ? '>' : '<'} ${b}$.`, `Nevneren kan aldri være $0$, så $x = ${b}$ er utelukket.`),
          ],
          check: () => gridAgrees(correct, (x) => x !== b && (x - a) / (x - b) >= 1),
        };
      }
      const op = r.pick(['>=', '<=', '>=', '<=', '<', '>']);
      const inside = op === '<' || op === '<=';
      const incA = op === '>=' || op === '<=';
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const build = (inc: boolean, incB: boolean, ins = inside) => region(ins, lo, lo === a ? inc : incB, hi, hi === a ? inc : incB);
      const correct = build(incA, false);
      return {
        prompt: `Solve $\\dfrac{${xMinus(a)}}{${xMinus(b)}} ${opTex[op]} 0$.`,
        correct,
        distractors: [
          w(build(incA, true), `$x = ${b}$ er tatt med, men der er nevneren $0$ og brøken ikke definert. Den klassiske fellen.`),
          w(build(incA, false, !inside), `Feil område. Brøken er positiv **utenfor** og negativ **mellom** de to kritiske punktene.`),
          w(build(!incA, true), `Både endepunktet i telleren og nevneren er behandlet feil.`),
          w(build(!incA, false), incA ? `$x = ${a}$ gjør brøken lik $0$, og det oppfyller $${opTex[op]}$. Det skal med.` : `$x = ${a}$ gir brøken $0$, og det oppfyller ikke den strenge ulikheten.`),
          w(region(inside, -hi, true, -lo, false), `Fortegnsfeil i de kritiske punktene.`),
        ],
        explanation: [
          st(`Definisjonsmengde: $x \\neq ${b}$.`, `Nevneren kan aldri være $0$. Dette punktet er alltid åpent.`),
          st(`Kritiske punkter: $x = ${a}$ (teller) og $x = ${b}$ (nevner). Fortegnslinje: brøken er positiv utenfor og negativ mellom.`, `Vi kan ikke gange med nevneren, fordi vi ikke kjenner fortegnet. Fortegnslinja tar hensyn til fortegnet i hvert intervall.`),
          st(`${incA ? `$x = ${a}$ er med (brøken er $0$ der). ` : ''}Svar: $${correct.text.slice(1, -1)}$.`, `Sjekk endepunktene hver for seg.`),
        ],
        check: () => gridAgrees(correct, (x) => x !== b && cmp((x - a) / (x - b), op)),
      };
    },
  },
];

export { num };
