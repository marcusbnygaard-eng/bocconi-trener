import { Frac } from '../../lib/frac';
import { lin, par, poly, signed, sqrtTex, xMinus } from '../../lib/fmt';
import { E, F, N, X, st, w } from '../opt';
import { approx, polyDivide } from '../mathutil';
import type { Opt, Template } from '../types';

const powOpt = (e: number, b = 'x'): Opt => ({ text: `$${e === 0 ? '1' : e === 1 ? b : `${b}^{${e}}`}$`, key: 'n:' + e });
const fr = (n: string, d: string) => `\\dfrac{${n}}{${d}}`;

export const algebra: Template[] = [
  {
    id: 'alg-poly-eval',
    topic: 'algebra',
    name: 'Regne ut verdien av et polynom',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const a = r.intNZ(-4, 4), b = r.int(-6, 6), c = r.int(-6, 6);
        const k = new Frac(r.pick([1, -1, 3, -3]), 2);
        const val = k.mul(k).mul(a).add(k.mul(b)).add(c);
        return {
          prompt: `Let $p(x) = ${poly([a, b, c])}$. What is $p\\left(${k.tex()}\\right)$?`,
          correct: F(val),
          distractors: [
            w(F(k.mul(k).mul(-a).add(k.mul(b)).add(c)), `Du fikk feil fortegn på $x^2$-leddet. $\\left(${k.tex()}\\right)^2$ er alltid **positivt**.`),
            w(F(k.mul(2 * a).add(k.mul(b)).add(c)), `Du regnet $x^2$ som $2x$. Kvadrat betyr $x\\cdot x$.`),
            w(F(k.mul(k).mul(a).add(k.mul(b))), `Du glemte konstantleddet $${c}$.`),
            w(F(k.mul(k).mul(a).sub(k.mul(b)).add(c)), `Fortegnsfeil i $x$-leddet: $${b}\\cdot\\left(${k.tex()}\\right) = ${k.mul(b).tex()}$.`),
          ],
          fallback: (i) => w(F(val.add(new Frac(i + 1, 4))), `Regn ut hvert ledd for seg med brøkregning.`),
          explanation: [
            st(`Sett inn $x = ${k.tex()}$ i **parentes**: $p\\left(${k.tex()}\\right) = ${a}\\left(${k.tex()}\\right)^2 ${signed(b)}\\left(${k.tex()}\\right)${signed(c)}$.`, `Parentesen sørger for at både fortegn og brøk blir med i potensen.`),
            st(`$\\left(${k.tex()}\\right)^2 = ${k.mul(k).tex()}$, så første ledd er $${k.mul(k).mul(a).tex()}$. Andre ledd: $${k.mul(b).tex()}$.`, `Et negativt tall i andre gives et positivt resultat.`),
            st(`Sum: $${k.mul(k).mul(a).tex()} ${signed(k.mul(b))} ${signed(c)} = ${val.tex()}$.`, `Skriv alt med fellesnevner $4$ hvis det hjelper.`),
          ],
          check: () => approx(a * k.value ** 2 + b * k.value + c, val.value),
        };
      }
      const cubic = level === 2;
      const a = r.intNZ(-3, 3), b = r.int(-6, 6), c = r.int(-6, 6), d = r.intNZ(-9, 9);
      const k = cubic ? r.pick([-3, -2, -1, 2, 3]) : r.pick([1, 2, 3, -1, -2]);
      const coeffs = cubic ? [a, b, c, d] : [b === 0 ? 1 : b, c, d];
      const p = (x: number) => coeffs.reduce((s, cf) => s * x + cf, 0);
      const val = p(k);
      const deg = coeffs.length - 1;
      const terms = coeffs.slice(0, -1).map((cf, i) => cf * k ** (deg - i));
      const pw = (cf: number, e: number) => `${cf}\\cdot${par(k)}${e > 1 ? `^${e}` : ''}`;
      return {
        prompt: `Let $p(x) = ${poly(coeffs)}$. What is the value of $p(${k})$?`,
        correct: N(val),
        distractors: [
          w(N(p(-k)), `Dette er $p(${-k})$: du byttet fortegn på $x$. Sett inn $${k}$ **med parentes**, så du får med minustegnet.`),
          w(N(val - d), `Du glemte konstantleddet $${d}$ på slutten.`),
          w(N(coeffs.reduce((s, cf, i) => s + cf * (deg - i === 0 ? 1 : (deg - i) * k), 0)), `Du ganget eksponenten med $x$ (som $x^2 \\to 2x$). Potens betyr at $x$ ganges med seg selv.`),
          w(N(coeffs.reduce((s, cf, i) => s + cf * Math.abs(k) ** (deg - i), 0)), `Du regnet med $${Math.abs(k)}$ i stedet for $${k}$, så fortegnene i potensene ble feil.`),
          w(N(-val), `Riktig størrelse, men fortegnsfeil. Sjekk hvert ledd.`),
        ],
        explanation: [
          st(`Sett $x = ${k}$ inn i hvert ledd, med parentes rundt $${k}$.`, `Parentesen sikrer at minus og potens behandles riktig: $(-2)^2 = 4$, men $-2^2 = -4$.`),
          st(terms.map((t, i) => `$${pw(coeffs[i], deg - i)} = ${t}$`).join(', '), `Regn ut potensene før du ganger med koeffisientene.`),
          st(`$p(${k}) = ${terms.join(' + ').replace(/\+ -/g, '- ')} ${signed(d)} = ${val}$.`, `Til slutt legger vi sammen alle leddene, også konstantleddet.`),
        ],
        check: () => approx(coeffs.reduce((s, cf, i) => s + cf * k ** (deg - i), 0), val),
      };
    },
  },
  {
    id: 'alg-remainder',
    topic: 'algebra',
    name: 'Restsetningen',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const a = r.intNZ(-3, 3), b = r.int(-5, 5), c = r.int(-6, 6), kk = r.intNZ(-5, 5);
        const R = a ** 3 + kk * a * a + b * a + c;
        return {
          prompt: `When $p(x) = x^3 + kx^2 ${signed(b)}x ${signed(c)}$ is divided by $${xMinus(a)}$, the remainder is $${R}$. What is $k$?`.replace(/\+ 1x/, '+ x').replace(/- 1x/, '- x'),
          correct: N(kk),
          distractors: [
            w(N(-kk), `Riktig tall, men fortegnsfeil: løs $${a * a}k = ${R - a ** 3 - b * a - c}$ nøye.`),
            w(F(new Frac(R - (-a) ** 3 + b * a - c, a * a)), `Du satte inn $x = ${-a}$. Ved deling på $${xMinus(a)}$ skal du sette inn $x = ${a}$.`),
            w(F(new Frac(R - b * a - c, a * a)), `Du glemte $x^3$-leddet når du satte inn: $${a}^3 = ${a ** 3}$.`),
            w(N(R), `Resten er ikke det samme som $k$. Sett $p(${a}) = ${R}$ og løs for $k$.`),
          ],
          fallback: (i) => w(N(kk + i + 2), `Sett $p(${a}) = ${R}$ og løs for $k$.`),
          explanation: [
            st(`Restsetningen: resten er $p(${a})$, så $p(${a}) = ${R}$.`, `Deling på $(x - a)$ gir resten $p(a)$. Det gir oss en likning.`),
            st(`$${par(a)}^3 + k\\cdot${par(a)}^2 ${signed(b)}\\cdot${par(a)} ${signed(c)} = ${R} \\Rightarrow ${a ** 3 + b * a + c} + ${a * a}k = ${R}$.`, `Regn ut alle kjente ledd først.`),
            st(`$k = ${kk}$.`, `Løs den lineære likningen.`),
          ],
          check: () => polyDivide([1, kk, b, c], [1, -a])[1][0] === R,
        };
      }
      const quad = level === 1;
      const b = r.int(-5, 5), c = r.int(-6, 6), d = r.intNZ(-9, 9);
      const k = r.intNZ(-3, 3);
      const coeffs = quad ? [1, b, d] : [1, b, c, d];
      const p = (x: number) => coeffs.reduce((s, cf) => s * x + cf, 0);
      const rem = p(k);
      return {
        prompt: `What is the remainder when $p(x) = ${poly(coeffs)}$ is divided by $${xMinus(k)}$?`,
        correct: N(rem),
        distractors: [
          w(N(p(-k)), `Du satte inn $x = ${-k}$. Ved deling på $${xMinus(k)} = x - ${par(k)}$ skal du sette inn $x = ${k}$.`),
          w(N(d), `Konstantleddet er resten bare ved deling på $x$ (dvs. $x = 0$).`),
          w(N(-rem), `Fortegnsfeil: regn $p(${k})$ en gang til.`),
          w(N(rem - d), `Du glemte konstantleddet $${d}$.`),
          w(N(p(k) + 2 * d), `Sett inn $x = ${k}$ i hvert ledd nøye.`),
        ],
        explanation: [
          st(`Restsetningen: resten ved deling på $(x - a)$ er $p(a)$.`, `$p(x) = (x - a)q(x) + R$. Setter vi inn $x = a$, blir første ledd $0$, og $R = p(a)$ står igjen.`),
          st(`$${xMinus(k)} = x - ${par(k)}$, altså $a = ${k}$.`, `Les av $a$ med riktig fortegn. «$x + 2$» betyr $a = -2$.`),
          st(`$p(${k}) = ${rem}$.`, `Sett inn i hvert ledd. Det er mye raskere enn polynomdivisjon.`),
        ],
        check: () => polyDivide(coeffs, [1, -k])[1][0] === rem,
      };
    },
  },
  {
    id: 'alg-exponents',
    topic: 'algebra',
    name: 'Potensregler',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const a = r.int(1, 5), b = r.int(1, 4), c = r.int(1, 6);
        const e = 2 * a + 3 * b - c;
        return {
          prompt: `Write $\\dfrac{4^{${a}}\\cdot 8^{${b}}}{2^{${c}}}$ as a power of $2$.`,
          correct: powOpt(e, '2'),
          distractors: [
            w(powOpt(a + b - c, '2'), `Du brukte eksponentene uten å skrive $4$ og $8$ som potenser av $2$ først. $4 = 2^2$ og $8 = 2^3$.`),
            w(powOpt(2 * a * 3 * b - c, '2'), `Ved ganging **legges** eksponentene sammen, de ganges ikke.`),
            w(powOpt(2 * a + 3 * b + c, '2'), `Ved deling **trekkes** eksponenten fra.`),
            w(powOpt(Math.round((2 * a + 3 * b) / c), '2'), `Ved deling trekker du fra eksponentene. Du deler dem ikke.`),
            w(powOpt(e + 1, '2'), `Tell eksponentene på nytt: $2a + 3b - c$.`),
          ],
          fallback: (i) => w(powOpt(e + i + 2, '2'), `Tell eksponentene på nytt.`),
          explanation: [
            st(`$4^{${a}} = (2^2)^{${a}} = 2^{${2 * a}}$ og $8^{${b}} = (2^3)^{${b}} = 2^{${3 * b}}$.`, `For å bruke potensreglene må alle potensene ha samme grunntall.`),
            st(`Teller: $2^{${2 * a} + ${3 * b}} = 2^{${2 * a + 3 * b}}$.`, `$a^m\\cdot a^n = a^{m+n}$: når du ganger, teller du faktorene, og antallene legges sammen.`),
            st(`Del: $2^{${2 * a + 3 * b} - ${c}} = 2^{${e}}$.`, `$\\frac{a^m}{a^n} = a^{m-n}$: like faktorer over og under brøkstreken kan forkortes.`),
          ],
          check: () => approx((4 ** a * 8 ** b) / 2 ** c, 2 ** e),
        };
      }
      if (level === 1) {
        const m = r.int(2, 6), n = r.int(2, 6), div = r.bool();
        const e = div ? m - n : m + n;
        return {
          prompt: div ? `Simplify $\\dfrac{x^{${m}}}{x^{${n}}}$ for $x \\neq 0$.` : `Simplify $x^{${m}}\\cdot x^{${n}}$.`,
          correct: powOpt(e),
          distractors: div
            ? [w(powOpt(m + n), `Ved deling **trekkes** eksponentene fra hverandre.`), w(powOpt(Math.round(m / n) === m - n ? m * n : Math.round(m / n)), `Eksponentene skal trekkes fra, ikke deles.`), w(powOpt(n - m), `Rekkefølgen er feil: det er teller minus nevner, $${m} - ${n}$.`), w(powOpt(m * n), `Eksponentene ganges bare ved potens av potens, $(x^m)^n$.`)]
            : [w(powOpt(m * n), `Eksponentene ganges bare ved $(x^m)^n$. Ved $x^m\\cdot x^n$ legges de sammen.`), w(powOpt(m - n === 0 ? m + n + 1 : Math.abs(m - n)), `Ved ganging legges eksponentene sammen.`), w({ text: `$2x^{${m + n}}$`, key: 'l:2x' }, `Grunntallet ganges ikke. Det er bare $x$ som ganges med seg selv flere ganger.`), w(powOpt(m ** n > 99 ? m * n + 1 : m ** n), `Eksponentene legges sammen. Du skal ikke opphøye dem.`)],
          fallback: (i) => w(powOpt(e + i + 1), `Tell faktorene: $x^${m}$ har $${m}$ $x$-er.`),
          explanation: [
            st(div ? `$\\dfrac{x^{${m}}}{x^{${n}}} = x^{${m} - ${n}} = x^{${e}}$.` : `$x^{${m}}\\cdot x^{${n}} = x^{${m} + ${n}} = x^{${e}}$.`, div ? `$${n}$ av $x$-ene i telleren forkortes mot de $${n}$ i nevneren.` : `$x^{${m}}$ er $${m}$ $x$-er ganget sammen og $x^{${n}}$ er $${n}$. Til sammen blir det $${m + n}$.`),
          ],
          check: () => approx(div ? 1.3 ** m / 1.3 ** n : 1.3 ** m * 1.3 ** n, 1.3 ** e),
        };
      }
      const m = r.int(2, 4), n = r.int(2, 3), p = r.intNZ(-3, 5), q = r.int(1, 9);
      const e = m * n + p - q;
      return {
        prompt: `For $x > 0$, simplify $\\dfrac{(x^{${m}})^{${n}}\\cdot x^{${p}}}{x^{${q}}}$.`,
        correct: powOpt(e),
        distractors: [
          w(powOpt(m + n + p - q), `Du la sammen $${m}$ og $${n}$. Ved potens av potens, $(x^{${m}})^{${n}}$, skal eksponentene **ganges**.`),
          w(powOpt(m * n + p + q), `Du la til $${q}$. Ved deling **trekkes** eksponenten i nevneren fra.`),
          w(powOpt(m * n * p - q), `Ved ganging $x^a\\cdot x^b$ legges eksponentene sammen. De skal ikke ganges.`),
          w(powOpt(m ** n + p - q), `$(x^{${m}})^{${n}} = x^{${m * n}}$, ikke $x^{${m}^{${n}}}$.`),
          w(powOpt(m * n - p - q), `$x^{${p}}$ står i telleren, så $${p}$ skal **legges til**.`),
        ],
        explanation: [
          st(`$(x^{${m}})^{${n}} = x^{${m * n}}$.`, `$(x^m)^n$ er $n$ grupper med $m$ faktorer hver, altså $m\\cdot n$ faktorer.`),
          st(`Teller: $x^{${m * n}}\\cdot x^{${p}} = x^{${m * n + p}}$.`, `Ved ganging teller vi faktorene, så eksponentene legges sammen.`),
          st(`Del på $x^{${q}}$: $x^{${m * n + p} - ${q}} = x^{${e}}$.`, `Felles faktorer over og under brøkstreken forkortes, så eksponentene trekkes fra.`),
        ],
        check: () => approx(((1.1 ** m) ** n * 1.1 ** p) / 1.1 ** q, 1.1 ** e),
      };
    },
  },
  {
    id: 'alg-radicals',
    topic: 'algebra',
    name: 'Forenkle røtter',
    levels: [1, 2, 3],
    gen(r, level) {
      const rad = r.pick([2, 3, 5, 6, 7]);
      if (level === 1) {
        const k = r.int(2, 9);
        return {
          prompt: `Simplify $\\sqrt{${k * k * rad}}$.`,
          correct: X(sqrtTex(rad, k), k * Math.sqrt(rad)),
          distractors: [
            w(X(sqrtTex(rad, k * k), k * k * Math.sqrt(rad)), `Du trakk ut $${k * k}$ i stedet for $\\sqrt{${k * k}} = ${k}$.`),
            w(X(`${rad}\\sqrt{${k}}`, rad * Math.sqrt(k)), `Du har byttet om tallene. Det er kvadrattallet $${k * k}$ som kommer ut som $${k}$.`),
            w(N((k * k * rad) / 2), `Kvadratrot er ikke det samme som å halvere.`),
            w(X(sqrtTex(rad, k + 1), (k + 1) * Math.sqrt(rad)), `Sjekk: $${k + 1}^2 = ${(k + 1) ** 2}$, ikke $${k * k}$.`),
          ],
          explanation: [
            st(`Finn største kvadrattall i $${k * k * rad}$: $${k * k * rad} = ${k * k}\\cdot ${rad}$.`, `Kvadrattall ($4, 9, 16, \\ldots$) har en hel kvadratrot. Derfor kan de trekkes ut.`),
            st(`$\\sqrt{${k * k}\\cdot ${rad}} = \\sqrt{${k * k}}\\cdot\\sqrt{${rad}} = ${k}\\sqrt{${rad}}$.`, `$\\sqrt{ab} = \\sqrt a\\sqrt b$ for positive tall.`),
          ],
          check: () => approx(Math.sqrt(k * k * rad), k * Math.sqrt(rad)),
        };
      }
      if (level === 3) {
        const a = r.int(1, 6), b = r.pick([2, 3, 5, 6, 7]), sg = r.sign();
        const val = (a + sg * Math.sqrt(b)) ** 2;
        const t = (c: number, k: number) => X(`${c} ${k < 0 ? '-' : '+'} ${Math.abs(k)}\\sqrt{${b}}`, c + k * Math.sqrt(b));
        return {
          prompt: `Expand and simplify $\\left(${a} ${sg > 0 ? '+' : '-'} \\sqrt{${b}}\\right)^2$.`,
          correct: t(a * a + b, sg * 2 * a),
          distractors: [
            w(N(a * a + b), `Du glemte midtleddet $2\\cdot ${a}\\cdot\\sqrt{${b}}$. $(p + q)^2 \\neq p^2 + q^2$.`),
            w(t(a * a + b, -sg * 2 * a), `Fortegnet på midtleddet blir det samme som tegnet inni parentesen.`),
            w(t(a * a + b, sg * a), `Midtleddet er $2pq$, ikke $pq$.`),
            w(N(a * a - b), `$(\\sqrt{${b}})^2 = +${b}$. Kvadratet er alltid positivt.`),
            w(t(a * a + b * b, sg * 2 * a), `$(\\sqrt{${b}})^2 = ${b}$, ikke $${b * b}$.`),
          ],
          explanation: [
            st(`Bruk $(p ${sg > 0 ? '+' : '-'} q)^2 = p^2 ${sg > 0 ? '+' : '-'} 2pq + q^2$ med $p = ${a}$, $q = \\sqrt{${b}}$.`, `Å gange ut $(p + q)(p + q)$ gir fire ledd, og to av dem er like ($pq + qp$).`),
            st(`$${a * a} ${sg > 0 ? '+' : '-'} ${2 * a}\\sqrt{${b}} + ${b} = ${t(a * a + b, sg * 2 * a).text.slice(1, -1)}$.`, `$(\\sqrt{${b}})^2 = ${b}$, fordi kvadrat og kvadratrot opphever hverandre.`),
          ],
          check: () => approx(val, a * a + b + sg * 2 * a * Math.sqrt(b)),
        };
      }
      let a, b, c;
      do [a, b, c] = [r.int(1, 6), r.int(1, 6), r.int(1, 6)];
      while (a === b || b === c || a === c || a + b - c === 0);
      const k = a + b - c;
      const inner = (a * a + b * b - c * c) * rad;
      const ds = [
        w(X(sqrtTex(rad, a + b + c), (a + b + c) * Math.sqrt(rad)), `Du la til $\\sqrt{${c * c * rad}}$ i stedet for å trekke den fra.`),
        w(N(k * rad), `Du ganget med $${rad}$ i stedet for å beholde $\\sqrt{${rad}}$.`),
        w(X(sqrtTex(rad, -k), -k * Math.sqrt(rad)), `Fortegnsfeil i summen $${a} + ${b} - ${c}$.`),
        w(X(sqrtTex(rad, a - b + c), (a - b + c) * Math.sqrt(rad)), `Fortegnene er byttet om. Sjekk hvilken rot som trekkes fra.`),
      ];
      if (inner > 0) ds.unshift(w(X(`\\sqrt{${inner}}`, Math.sqrt(inner)), `Du la sammen tallene **under** rottegnet. Det er ikke lov: $\\sqrt a + \\sqrt b \\neq \\sqrt{a + b}$.`));
      return {
        prompt: `Simplify $\\sqrt{${a * a * rad}} + \\sqrt{${b * b * rad}} - \\sqrt{${c * c * rad}}$.`,
        correct: X(sqrtTex(rad, k), k * Math.sqrt(rad)),
        distractors: ds,
        fallback: (i) => w(X(sqrtTex(rad, k + i + 1), (k + i + 1) * Math.sqrt(rad)), `Trekk ut kvadrattallene og tell på nytt.`),
        explanation: [
          st(`Trekk ut kvadrattall: $\\sqrt{${a * a * rad}} = ${a}\\sqrt{${rad}}$, $\\sqrt{${b * b * rad}} = ${b}\\sqrt{${rad}}$, $\\sqrt{${c * c * rad}} = ${c}\\sqrt{${rad}}$.`, `Først må alle røttene ha samme radikand ($\\sqrt{${rad}}$). Ellers kan de ikke slås sammen.`),
          st(`$(${a} + ${b} - ${c})\\sqrt{${rad}} = ${sqrtTex(rad, k)}$.`, `Like røtter oppfører seg som en variabel: $2y + 3y = 5y$.`),
        ],
        check: () => approx(Math.sqrt(a * a * rad) + Math.sqrt(b * b * rad) - Math.sqrt(c * c * rad), k * Math.sqrt(rad)),
      };
    },
  },
  {
    id: 'alg-identity',
    topic: 'algebra',
    name: 'Kvadratsetningene',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const a = r.intNZ(-7, 7);
        const g = (x: number) => (x + a) ** 2;
        return {
          prompt: `Expand $(${xMinus(-a)})^2$.`,
          correct: E(poly([1, 2 * a, a * a]), g),
          distractors: [
            w(E(poly([1, 0, a * a]), (x) => x * x + a * a), `Du glemte midtleddet $2\\cdot x\\cdot ${par(a)}$. Kvadratet av en sum er ikke summen av kvadratene.`),
            w(E(poly([1, a, a * a]), (x) => x * x + a * x + a * a), `Midtleddet skal være $2\\cdot ${par(a)}\\cdot x$, ikke $${a}x$.`),
            w(E(poly([1, 2 * a, -a * a]), (x) => x * x + 2 * a * x - a * a), `$(${par(a)})^2 = ${a * a}$ er positivt.`),
            w(E(poly([1, -2 * a, a * a]), (x) => (x - a) ** 2), `Fortegnet på midtleddet er feil. Det følger fortegnet til $${a}$.`),
          ],
          explanation: [
            st(`$(x + b)^2 = x^2 + 2bx + b^2$ med $b = ${a}$.`, `Gang ut $(x + b)(x + b)$: du får $x^2 + bx + bx + b^2$.`),
            st(`$= ${poly([1, 2 * a, a * a])}$.`, `$2bx = ${2 * a}x$ og $b^2 = ${a * a}$.`),
          ],
          check: () => [0.3, 1.7, -2.1].every((x) => approx(x * x + 2 * a * x + a * a, g(x))),
        };
      }
      let x, y;
      do [x, y] = [r.intNZ(-6, 6), r.intNZ(-6, 6)];
      while (x === y);
      const s = x + y, p = x * y;
      const v = level === 2 ? r.int(0, 1) : 2;
      const asks = ['x^2 + y^2', '(x - y)^2', 'x^3 + y^3'];
      const vals = [x * x + y * y, (x - y) ** 2, x ** 3 + y ** 3];
      const dist: [number, string][][] = [
        [[s * s + 2 * p, 'Fortegnsfeil: $x^2 + y^2 = (x+y)^2 - 2xy$, ikke $+ 2xy$.'], [s * s, 'Du glemte å trekke fra $2xy$: $(x+y)^2$ inneholder midtleddet $2xy$.'], [s * s - p, 'Du trakk fra $xy$ i stedet for $2xy$.'], [s - 2 * p, `Du glemte å kvadrere summen.`]],
        [[s * s - 2 * p, `Dette er $x^2 + y^2$. $(x - y)^2 = x^2 + y^2 - 2xy$, så du må trekke fra $2xy$ én gang til.`], [s * s + 4 * p, 'Fortegnsfeil: det skal være $-4xy$.'], [s * s, 'Du glemte å trekke fra $4xy$.'], [4 * p - s * s, 'Rekkefølgen er snudd.']],
        [[s ** 3 + 3 * p * s, 'Fortegnsfeil: $x^3 + y^3 = (x+y)^3 - 3xy(x+y)$.'], [s ** 3 - p * s, 'Du trakk fra $xy(x+y)$ i stedet for $3xy(x+y)$.'], [s ** 3, 'Du glemte å trekke fra $3xy(x+y)$.'], [s ** 3 - 3 * p, 'Du glemte å gange $3xy$ med $(x + y)$.']],
      ];
      const ids = ['x^2 + y^2 = (x+y)^2 - 2xy', '(x-y)^2 = (x+y)^2 - 4xy', 'x^3 + y^3 = (x+y)^3 - 3xy(x+y)'];
      const calc = [`${par(s)}^2 - 2\\cdot${par(p)}`, `${par(s)}^2 - 4\\cdot${par(p)}`, `${par(s)}^3 - 3\\cdot${par(p)}\\cdot${par(s)}`];
      const whyId = [
        `$(x+y)^2 = x^2 + 2xy + y^2$. Trekker vi fra $2xy$, står $x^2 + y^2$ igjen.`,
        `$(x-y)^2 = x^2 - 2xy + y^2 = (x^2 + 2xy + y^2) - 4xy$.`,
        `$(x+y)^3 = x^3 + 3x^2y + 3xy^2 + y^3 = x^3 + y^3 + 3xy(x+y)$.`,
      ];
      return {
        prompt: `If $x + y = ${s}$ and $xy = ${p}$, what is the value of $${asks[v]}$?`,
        correct: N(vals[v]),
        distractors: dist[v].map(([d, why]) => w(N(d), why)),
        fallback: (i) => w(N(vals[v] + i + 1), `Bruk identiteten nøyaktig.`),
        explanation: [
          st(`Bruk $${ids[v]}$.`, `Vi kjenner bare $x + y$ og $xy$. Identiteten skriver det ukjente uttrykket med disse, så vi slipper å finne $x$ og $y$. ${whyId[v]}`),
          st(`$${calc[v]} = ${vals[v]}$.`, `Sett inn tallene.`),
        ],
        check: () => [x * x + y * y, x * x - 2 * x * y + y * y, x * x * x + y * y * y][v] === vals[v],
      };
    },
  },
  {
    id: 'alg-param-root',
    topic: 'algebra',
    name: 'Parameter fra en kjent løsning',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const k = r.intNZ(-5, 5), mm = r.intNZ(-6, 6), c = r.int(-9, 9);
        const d = mm * k + c;
        return {
          prompt: `For which value of $m$ is $x = ${k}$ a solution of $mx ${signed(c)} = ${d}$?`,
          correct: N(mm),
          distractors: [
            w(N(-mm), `Fortegnsfeil når du flytter over eller deler.`),
            w(F(new Frac(d + c, k)), `Du la til $${c}$ i stedet for å trekke fra.`),
            w(N(d - c), `Du glemte å dele på $x = ${k}$.`),
            w(F(new Frac(d, k)), `Du glemte konstantleddet $${c}$.`),
          ],
          fallback: (i) => w(N(mm + i + 1), `Sett inn $x = ${k}$ og løs for $m$.`),
          explanation: [
            st(`Sett inn $x = ${k}$: $${par(k)}m ${signed(c)} = ${d}$.`, `At $x = ${k}$ er en løsning betyr at likningen stemmer når vi setter det inn.`),
            st(`$${k}m = ${d - c} \\Rightarrow m = ${mm}$.`, `Nå er $m$ den eneste ukjente, så vi løser for den.`),
          ],
          check: () => mm * k + c === d,
        };
      }
      const k = r.intNZ(-4, 4), mm = r.intNZ(-7, 7);
      const c = -k * k - mm * k;
      if (level === 3) {
        const other = c / k; // product of roots = c
        return {
          prompt: `$x = ${k}$ is a solution of $x^2 + mx ${signed(c)} = 0$. What is the other solution?`,
          correct: F(new Frac(c, k)),
          distractors: [
            w(N(-k), `Røttene er ikke alltid $\\pm$ hverandre. Bruk at produktet av røttene er $${c}$.`),
            w(N(mm), `Dette er $m$, ikke den andre løsningen.`),
            w(F(new Frac(-c, k)), `Fortegnsfeil: produktet av røttene er $c = ${c}$, så $x_2 = \\frac{${c}}{${k}}$.`),
            w(N(-mm), `Summen av røttene er $-m = ${-mm}$, men det er ikke den andre roten.`),
            w(N(c), `Du må dele produktet $${c}$ på den kjente roten $${k}$.`),
          ],
          fallback: (i) => w(N(other + i + 1), `Bruk $x_1 x_2 = c$.`),
          explanation: [
            st(`Produktet av røttene i $x^2 + mx + c = 0$ er $c = ${c}$.`, `$(x - x_1)(x - x_2) = x^2 - (x_1 + x_2)x + x_1x_2$, så konstantleddet er produktet av røttene.`),
            st(`$${k}\\cdot x_2 = ${c} \\Rightarrow x_2 = ${new Frac(c, k).tex()}$.`, `Da trenger vi ikke regne ut $m$ i det hele tatt.`),
          ],
          check: () => approx(other * other + mm * other + c, 0) && approx(k * other, c),
        };
      }
      return {
        prompt: `For which value of $m$ is $x = ${k}$ a solution of $x^2 + mx ${signed(c)} = 0$?`,
        correct: N(mm),
        distractors: [
          w(N(-mm), `Fortegnsfeil når du løser for $m$.`),
          w(F(new Frac(c - k * k, k)), `Du fikk feil fortegn på $x^2$-leddet. $(${k})^2 = ${k * k}$ er positivt.`),
          w(N(-(k * k + c)), `Du glemte å dele på $${k}$.`),
          w(F(new Frac(k * k - c, k)), `Fortegnsfeil i konstantleddet.`),
          w(N(mm + 1), `Sett inn $x = ${k}$ og regn nøye.`),
        ],
        explanation: [
          st(`Sett inn $x = ${k}$: $${par(k)}^2 + m\\cdot${par(k)}${signed(c)} = 0$.`, `En løsning gjør likningen sann, så vi setter den inn.`),
          st(`$${k * k + c}${k < 0 ? ' - ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}m = 0 \\Rightarrow m = ${mm}$.`, `Nå er $m$ eneste ukjente.`),
        ],
        check: () => k * k + mm * k + c === 0,
      };
    },
  },
  {
    id: 'alg-rational-simplify',
    topic: 'algebra',
    name: 'Forkorte brøkuttrykk',
    levels: [1, 2, 3],
    gen(r, level) {
      const a = r.int(1, 6);
      if (level === 1) {
        return {
          prompt: `Simplify $${fr(poly([1, 0, -a * a]), xMinus(a))}$ for $x \\neq ${a}$.`,
          correct: E(xMinus(-a), (x) => x + a),
          distractors: [
            w(E(xMinus(a), (x) => x - a), `$x^2 - ${a * a} = (x - ${a})(x + ${a})$. Når $(x - ${a})$ forkortes, står $(x + ${a})$ igjen, ikke $(x - ${a})$.`),
            w(E(`x - ${a * a}`, (x) => x - a * a), `Du delte $x^2$ på $x$ og $${a * a}$ på $${a}$ hver for seg. Du kan bare forkorte **faktorer**, ikke ledd.`),
            w(E(`x + ${a * a}`, (x) => x + a * a), `Faktoriser telleren først: $(x - ${a})(x + ${a})$.`),
            w(E('x', (x) => x), `Du kan ikke stryke ledd. Faktoriser først.`),
          ],
          fallback: (i) => w(E(`x + ${a + i + 2}`, (x) => x + a + i + 2), `Faktoriser telleren med konjugatsetningen og forkort.`),
          explanation: [
            st(`Konjugatsetningen: $x^2 - ${a * a} = (x - ${a})(x + ${a})$.`, `En differanse av to kvadrater kan alltid faktoriseres slik.`),
            st(`$\\dfrac{(x - ${a})(x + ${a})}{x - ${a}} = x + ${a}$.`, `Felles **faktor** over og under brøkstreken kan forkortes.`),
          ],
          check: () => [0.37, 2.9, -1.3].every((x) => approx((x * x - a * a) / (x - a), x + a)),
        };
      }
      if (level === 3) {
        const g = (x: number) => 1 / (x - a) - 1 / (x + a);
        return {
          prompt: `Simplify $\\dfrac{1}{${xMinus(a)}} - \\dfrac{1}{${xMinus(-a)}}$.`,
          correct: E(fr(String(2 * a), poly([1, 0, -a * a])), g),
          distractors: [
            w(E('0', () => 0), `Du trakk fra tellerne ($1 - 1 = 0$) uten fellesnevner. Med fellesnevner blir tellerne $(x + ${a})$ og $(x - ${a})$.`),
            w(E(fr('1', '2x'), (x) => 1 / (2 * x)), `Du trakk fra nevnerne. Brøker trekkes fra med **fellesnevner**.`),
            w(E(fr(String(-2 * a), poly([1, 0, -a * a])), (x) => -g(x)), `Fortegnsfeil: $(x + ${a}) - (x - ${a}) = +${2 * a}$.`),
            w(E(fr('2x', poly([1, 0, -a * a])), (x) => (2 * x) / (x * x - a * a)), `Du la sammen tellerne i stedet for å trekke fra: $(x + ${a}) - (x - ${a})$ gir ingen $x$.`),
          ],
          explanation: [
            st(`Fellesnevner: $(x - ${a})(x + ${a}) = x^2 - ${a * a}$.`, `Brøker kan bare legges sammen eller trekkes fra når nevnerne er like.`),
            st(`$\\dfrac{(x + ${a}) - (x - ${a})}{x^2 - ${a * a}} = \\dfrac{${2 * a}}{x^2 - ${a * a}}$.`, `Hver brøk utvides med den andre nevneren. Minus foran parentesen snur fortegnene inni.`),
          ],
          check: () => [0.37, 2.9 + a, -1.3].every((x) => approx(g(x), (2 * a) / (x * x - a * a))),
        };
      }
      let b;
      do b = r.intNZ(-7, 7);
      while (b === a || b === -a);
      return {
        prompt: `Simplify $${fr(poly([1, 0, -a * a]), poly([1, a + b, a * b]))}$ where defined.`,
        correct: E(fr(xMinus(a), xMinus(-b)), (x) => (x - a) / (x + b)),
        distractors: [
          w(E(fr(xMinus(-a), xMinus(-b)), (x) => (x + a) / (x + b)), `Du forkortet feil faktor. Felles faktor er $(${xMinus(-a)})$, så $(${xMinus(a)})$ står igjen i telleren.`),
          w(E(fr(xMinus(a), xMinus(b)), (x) => (x - a) / (x - b)), `Fortegnsfeil i nevneren. $${poly([1, a + b, a * b])} = (${xMinus(-a)})(${xMinus(-b)})$.`),
          w(E(fr(xMinus(-a), xMinus(b)), (x) => (x + a) / (x - b)), `Både teller og nevner har fortegnsfeil. Faktoriser hver for seg og sjekk ved å gange ut.`),
          w(E(fr(String(-a * a), lin(a + b, a * b)), (x) => (-a * a) / ((a + b) * x + a * b)), `Du strøk $x^2$ mot $x^2$. Det er **ledd**, ikke faktorer, og ledd kan ikke forkortes.`),
          w(E(fr(xMinus(a), xMinus(-a)), (x) => (x - a) / (x + a)), `Nevneren er $(${xMinus(-a)})(${xMinus(-b)})$. Etter forkorting står $(${xMinus(-b)})$ igjen.`),
        ],
        explanation: [
          st(`Teller: $x^2 - ${a * a} = (${xMinus(a)})(${xMinus(-a)})$.`, `Konjugatsetningen: $a^2 - b^2 = (a - b)(a + b)$.`),
          st(`Nevner: $${poly([1, a + b, a * b])} = (${xMinus(-a)})(${xMinus(-b)})$.`, `Vi trenger to tall med sum $${a + b}$ og produkt $${a * b}$, nemlig $${a}$ og $${b}$.`),
          st(`Forkort $(${xMinus(-a)})$: $${fr(xMinus(a), xMinus(-b))}$.`, `Bare felles **faktorer** kan forkortes, aldri ledd i en sum.`),
        ],
        check: () => [0.37, 2.9, -1.3].every((x) => approx((x * x - a * a) / (x * x + (a + b) * x + a * b), (x - a) / (x + b))),
      };
    },
  },
  {
    id: 'alg-rationalize',
    topic: 'algebra',
    name: 'Rasjonalisere nevneren',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const p = r.pick([2, 3, 5, 6, 7]), k = r.int(1, 4);
        const a = k * p;
        return {
          prompt: `Rationalize: $\\dfrac{${a}}{\\sqrt{${p}}}$ equals`,
          correct: X(sqrtTex(p, k), k * Math.sqrt(p)),
          distractors: [
            w(X(sqrtTex(p, a), a * Math.sqrt(p)), `Du ganget teller med $\\sqrt{${p}}$, men glemte å dele på $${p}$ (nevneren ble $\\sqrt{${p}}\\cdot\\sqrt{${p}} = ${p}$).`),
            w(N(a / p), `$\\frac{${a}}{\\sqrt{${p}}} \\neq \\frac{${a}}{${p}}$. Nevneren er roten av $${p}$, ikke $${p}$.`),
            w(X(`\\frac{\\sqrt{${p}}}{${a}}`, Math.sqrt(p) / a), `Du har snudd brøken.`),
            w(X(`${a}\\sqrt{${p * p}}`, a * p), `Gang over og under med $\\sqrt{${p}}$, og forenkle.`),
          ],
          explanation: [
            st(`Gang over og under med $\\sqrt{${p}}$: $\\dfrac{${a}\\sqrt{${p}}}{${p}}$.`, `$\\sqrt{${p}}\\cdot\\sqrt{${p}} = ${p}$, så roten forsvinner fra nevneren. Brøken endres ikke, fordi vi ganger med $1 = \\frac{\\sqrt{${p}}}{\\sqrt{${p}}}$.`),
            st(`$= ${sqrtTex(p, k)}$.`, `Forkort $${a}/${p} = ${k}$.`),
          ],
          check: () => approx(a / Math.sqrt(p), k * Math.sqrt(p)),
        };
      }
      const p = r.pick([5, 6, 7, 10, 11]);
      const q = r.pick([2, 3].filter((x) => x < p));
      const conj = (coefN: number, den: number, sg: 1 | -1): Opt => {
        const f = new Frac(coefN, den);
        const body = `\\sqrt{${p}} ${sg > 0 ? '+' : '-'} \\sqrt{${q}}`;
        const an = Math.abs(f.n);
        const top = an === 1 ? body : `${an}(${body})`;
        const tex = (f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`);
        return X(tex, f.value * (Math.sqrt(p) + sg * Math.sqrt(q)));
      };
      if (level === 3) {
        const v = (p + q + 2 * Math.sqrt(p * q)) / (p - q);
        const o = (c: number, k: number, d: number) => X(`\\frac{${c} ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}\\sqrt{${p * q}}}{${d}}`, (c + k * Math.sqrt(p * q)) / d);
        return {
          prompt: `Rationalize: $\\dfrac{\\sqrt{${p}} + \\sqrt{${q}}}{\\sqrt{${p}} - \\sqrt{${q}}}$ equals`,
          correct: o(p + q, 2, p - q),
          distractors: [
            w(o(p + q, 1, p - q), `Midtleddet i $(\\sqrt{${p}} + \\sqrt{${q}})^2$ er $2\\sqrt{${p * q}}$, ikke $\\sqrt{${p * q}}$.`),
            w(o(p + q, 2, p + q), `Nevneren blir $(\\sqrt{${p}})^2 - (\\sqrt{${q}})^2 = ${p} - ${q}$, ikke $${p} + ${q}$.`),
            w(o(p - q, 2, p - q), `$(\\sqrt{${q}})^2 = +${q}$ i telleren.`),
            w(N(1), `Ledd kan ikke forkortes mot hverandre. Gang over og under med konjugatet.`),
            w(o(p + q, -2, p - q), `Fortegnsfeil på midtleddet.`),
          ],
          explanation: [
            st(`Gang over og under med konjugatet $\\sqrt{${p}} + \\sqrt{${q}}$.`, `$(\\sqrt{p} - \\sqrt{q})(\\sqrt{p} + \\sqrt{q}) = p - q$ har ingen rot.`),
            st(`Teller: $(\\sqrt{${p}} + \\sqrt{${q}})^2 = ${p} + 2\\sqrt{${p * q}} + ${q}$. Nevner: $${p} - ${q} = ${p - q}$.`, `Første kvadratsetning i telleren og konjugatsetningen i nevneren.`),
            st(`Svar: $${o(p + q, 2, p - q).text.slice(1, -1)}$.`, `Samle tallene i telleren.`),
          ],
          check: () => approx((Math.sqrt(p) + Math.sqrt(q)) / (Math.sqrt(p) - Math.sqrt(q)), v),
        };
      }
      const a = r.int(1, 12);
      return {
        prompt: `Rationalize: $\\dfrac{${a}}{\\sqrt{${p}} - \\sqrt{${q}}}$ equals`,
        correct: conj(a, p - q, 1),
        distractors: [
          w(conj(a, p - q, -1), `Telleren skal ganges med konjugatet $\\sqrt{${p}} + \\sqrt{${q}}$, altså med **pluss**.`),
          w(conj(a, p + q, 1), `Nevneren blir $${p} - ${q}$ (konjugatsetningen), ikke $${p} + ${q}$.`),
          w(conj(a, q - p, 1), `Rekkefølgen i nevneren: $(\\sqrt{${p}})^2 - (\\sqrt{${q}})^2 = ${p} - ${q}$.`),
          w(conj(a, p + q, -1), `Både telleren og nevneren har fortegnsfeil.`),
          w(F(new Frac(a, p - q)), `Du glemte å gange telleren med konjugatet.`),
        ],
        explanation: [
          st(`Gang over og under med konjugatet $\\sqrt{${p}} + \\sqrt{${q}}$.`, `$(\\sqrt{p} - \\sqrt{q})(\\sqrt{p} + \\sqrt{q}) = p - q$. Rottegnene forsvinner fra nevneren.`),
          st(`Nevner: $${p} - ${q} = ${p - q}$. Svar: $\\dfrac{${a}(\\sqrt{${p}} + \\sqrt{${q}})}{${p - q}}$, forkortet om mulig.`, `Å gange med $\\frac{\\text{konjugat}}{\\text{konjugat}} = 1$ endrer ikke verdien.`),
        ],
        check: () => approx(a / (Math.sqrt(p) - Math.sqrt(q)), (a * (Math.sqrt(p) + Math.sqrt(q))) / (p - q)),
      };
    },
  },
];

