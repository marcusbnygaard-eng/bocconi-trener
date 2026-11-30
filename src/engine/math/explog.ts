import { Frac } from '../../lib/frac';
import { num, numPlain, setTex, xMinus } from '../../lib/fmt';
import { F, I, N, S, T, st, w } from '../opt';
import { approx } from '../mathutil';
import { gridAgrees } from './equations';
import type { Template } from '../types';

const logB = (b: number) => (b === 10 ? '\\log_{10}' : `\\log_{${b}}`);
const iset = (vals: number[]) => S(setTex([...new Set(vals)].sort((x, y) => x - y)), vals);

export const explog: Template[] = [
  {
    id: 'log-eval',
    topic: 'explog',
    name: 'Regne ut logaritmer',
    levels: [1, 2, 3],
    gen(r, level) {
      const b = r.pick([2, 3, 5, 10]);
      const m = r.int(1, b === 2 ? 6 : 4);
      if (level === 1) {
        const inv = r.bool(0.3);
        const ans = inv ? -m : m;
        const arg = inv ? `\\dfrac{1}{${b ** m}}` : `${b ** m}`;
        return {
          prompt: `Compute $${logB(b)} ${arg}$.`,
          correct: N(ans),
          distractors: [
            w(N(inv ? m : -m), inv ? `$\\frac{1}{${b ** m}} = ${b}^{-${m}}$. Brøken gir **negativ** eksponent.` : `Fortegnsfeil: $${b}^{${m}} = ${b ** m}$.`),
            w(N(b ** m / b), `$\\log_{${b}}$ er ikke deling på $${b}$. Spørsmålet er: hvilken eksponent gir $${b ** m}$?`),
            w(N(m + 1), `Tell faktorene: $${b}$ ganget med seg selv $${m}$ ganger gir $${b ** m}$.`),
            w(N(b * m), `Logaritmen er eksponenten, ikke et produkt.`),
          ],
          fallback: (i) => w(N(ans + (i + 2) * (inv ? -1 : 1)), `Hvilken potens av $${b}$ gir argumentet?`),
          explanation: [
            st(`$${logB(b)} y$ spør: «$${b}$ opphøyd i **hva** gir $y$?»`, 'En logaritme er en eksponent. Det er hele definisjonen.'),
            st(`$${b}^{${ans}} = ${inv ? `\\frac{1}{${b ** m}}` : b ** m}$, så svaret er $${ans}$.`, inv ? 'Negativ eksponent betyr «1 delt på».' : 'Tell hvor mange ganger du ganger med grunntallet.'),
          ],
          check: () => approx(Math.log(inv ? 1 / b ** m : b ** m) / Math.log(b), ans),
        };
      }
      const c = r.pick([2, 3, 4, 5].filter((x) => x !== b));
      const n = r.int(1, 3);
      const half = level === 3;
      const d = r.pick([2, 3, 7]);
      const ans = new Frac(2 * (m - n) + (half ? 1 : 0), 2);
      const h = half ? 1 : 0;
      const o = (v: number) => F(new Frac(2 * v + h, 2));
      return {
        prompt: `Compute $${logB(b)} ${b ** m} + ${logB(c)} \\dfrac{1}{${c ** n}}${half ? ` + ${logB(d)}\\sqrt{${d}}` : ''}$.`,
        correct: F(ans),
        distractors: [
          w(o(m + n), `$${logB(c)}\\frac{1}{${c ** n}} = -${n}$, ikke $+${n}$. En brøk under $1$ gir negativ logaritme.`),
          w(o(n - m), `Fortegnene er byttet om.`),
          w(o(m * n), `Logaritmene skal legges sammen, ikke ganges.`),
          w(o(-m - n), `$${logB(b)} ${b ** m} = +${m}$.`),
          w(F(new Frac(2 * (m - n), 2)), half ? `Du glemte $${logB(d)}\\sqrt{${d}} = \\frac12$.` : 'Sjekk hvert ledd.'),
        ],
        explanation: [
          st(`$${logB(b)} ${b ** m} = ${m}$, fordi $${b}^{${m}} = ${b ** m}$.`, 'Logaritmen er eksponenten.'),
          st(`$${logB(c)} \\dfrac{1}{${c ** n}} = ${logB(c)} ${c}^{-${n}} = -${n}$.`, '$\\frac{1}{a^n} = a^{-n}$, så en brøk gir negativ eksponent.'),
          ...(half ? [st(`$${logB(d)}\\sqrt{${d}} = ${logB(d)} ${d}^{1/2} = \\tfrac12$.`, 'Kvadratrot er eksponent $\\frac12$.')] : []),
          st(`Sum: $${ans.tex()}$.`, 'Legg sammen de enkelte verdiene.'),
        ],
        check: () => approx(Math.log(b ** m) / Math.log(b) + Math.log(1 / c ** n) / Math.log(c) + (half ? Math.log(Math.sqrt(d)) / Math.log(d) : 0), ans.value),
      };
    },
  },
  {
    id: 'log-props',
    topic: 'explog',
    name: 'Logaritmeregler',
    levels: [1, 2, 3],
    gen(r, level) {
      const p = r.int(1, 5), q = r.intNZ(-3, 5), m = r.int(2, 3), n = r.int(1, 3);
      if (level === 1) {
        const k = r.int(2, 4);
        return {
          prompt: `If $\\log_a x = ${p}$, what is $\\log_a(x^{${k}})$?`,
          correct: N(k * p),
          distractors: [
            w(N(p ** k), `Eksponenten flyttes **ned foran** som en faktor: $\\log(x^k) = k\\log x$. Du opphøyde logaritmen i stedet.`),
            w(N(p + k), `Det er ganging, ikke addisjon: $${k}\\cdot ${p}$.`),
            w(N(p), `Eksponenten $${k}$ kan ikke ignoreres.`),
            w(F(new Frac(p, k)), `Du delte i stedet for å gange.`),
          ],
          fallback: (i) => w(N(k * p + i + 1), 'Bruk $\\log(x^k) = k\\log x$.'),
          explanation: [st(`$\\log_a(x^{${k}}) = ${k}\\log_a x = ${k}\\cdot ${p} = ${k * p}$.`, `$x^{${k}}$ er $x$ ganget med seg selv $${k}$ ganger, og logaritmen gjør ganging om til addisjon: $${k}$ like ledd blir $${k}\\log x$.`)],
          check: () => approx(Math.log2((2 ** p) ** k), k * p),
        };
      }
      const vB = level === 3;
      const ans = vB ? new Frac(2 * m * p + q, 2) : new Frac(m * p - n * q);
      return {
        prompt: vB ? `If $\\log_a x = ${p}$ and $\\log_a y = ${q}$, what is $\\log_a\\left(x^{${m}}\\sqrt{y}\\right)$?` : `If $\\log_a x = ${p}$ and $\\log_a y = ${q}$, what is $\\log_a\\left(\\dfrac{x^{${m}}}{y^{${n}}}\\right)$?`,
        correct: F(ans),
        distractors: vB
          ? [w(N(m * p + 2 * q), `$\\sqrt y = y^{1/2}$, så $\\log\\sqrt{y} = \\frac12\\log y$, ikke $2\\log y$.`), w(F(new Frac(m * (2 * p + q), 2)), `Du ganget $${m}$ med begge leddene. Eksponenten $${m}$ hører bare til $x$.`), w(F(new Frac(2 * p ** m + q, 2)), `$\\log(x^${m}) = ${m}\\log x$, ikke $(\\log x)^${m}$.`), w(F(new Frac(m * p * q, 2)), `Logaritmen av et produkt er en **sum**, ikke et produkt.`), w(N(m * p - q), `Rota står i telleren og gir $+\\frac12\\log y$.`)]
          : [w(N(m * p + n * q), `Ved deling **trekkes** logaritmene fra: $\\log\\frac{A}{B} = \\log A - \\log B$.`), w(N(p ** m - q ** n), `Eksponenten flyttes ned som faktor: $\\log(x^${m}) = ${m}\\log x$, ikke $(\\log x)^${m}$.`), w(N(m * q - n * p), `Du byttet om $x$ og $y$.`), w(F(new Frac(m * p, n * q)), `$\\log\\frac AB$ er **ikke** $\\frac{\\log A}{\\log B}$.`), w(N((m - n) * (p - q)), 'Du kombinerte eksponentene feil.')],
        explanation: vB
          ? [st(`$\\log_a(x^{${m}}\\sqrt{y}) = \\log_a x^{${m}} + \\log_a y^{1/2}$.`, 'Logaritmen av et produkt er summen av logaritmene. Rot er eksponent $\\frac12$.'), st(`$= ${m}\\cdot ${p} + \\tfrac12\\cdot (${q}) = ${ans.tex()}$.`, 'Eksponentene flyttes ned foran som faktorer.')]
          : [st(`$\\log_a\\dfrac{x^{${m}}}{y^{${n}}} = ${m}\\log_a x - ${n}\\log_a y$.`, 'Kvotient gir differanse, og eksponent gir faktor.'), st(`$= ${m}\\cdot ${p} - ${n}\\cdot (${q}) = ${ans.tex()}$.`, 'Sett inn de kjente verdiene.')],
        check: () => {
          const x = 2 ** p, y = 2 ** q;
          return approx(vB ? Math.log2(x ** m * Math.sqrt(y)) : Math.log2(x ** m / y ** n), ans.value);
        },
      };
    },
  },
  {
    id: 'exp-equation',
    topic: 'explog',
    name: 'Eksponentiallikning',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const b = r.pick([2, 3, 5]), e = r.int(2, b === 2 ? 6 : 4), m = r.int(-3, 3);
        const x = e - m;
        return {
          prompt: `Solve $${b}^{${xMinus(-m)}} = ${b ** e}$.`,
          correct: N(x),
          distractors: [
            w(N(e), `$${b ** e} = ${b}^{${e}}$, så **eksponenten** $x ${m >= 0 ? '+' : '-'} ${Math.abs(m)}$ skal være $${e}$, ikke $x$ selv.`),
            w(N(e + m), `Fortegnsfeil: $x ${m >= 0 ? '+' : '-'} ${Math.abs(m)} = ${e}$ gir $x = ${e - m}$.`),
            w(N(b ** e / b - m), `Du må skrive $${b ** e}$ som en potens av $${b}$ og sammenligne eksponentene.`),
            w(N(b ** e - m), `$${b ** e}$ er ikke eksponenten. Skriv det som $${b}^{${e}}$.`),
          ],
          fallback: (i) => w(N(x + i + 1), 'Sammenlign eksponentene.'),
          explanation: [
            st(`Skriv høyresiden som en potens av $${b}$: $${b ** e} = ${b}^{${e}}$.`, 'Når begge sider har samme grunntall, må eksponentene være like.'),
            st(`$x ${m >= 0 ? '+' : '-'} ${Math.abs(m)} = ${e} \\Rightarrow x = ${x}$.`, `Funksjonen $${b}^x$ er alltid voksende, så to like verdier betyr like eksponenter.`),
          ],
          check: () => approx(b ** (x + m), b ** e),
        };
      }
      if (level === 3) {
        const b = r.pick([2, 3]);
        let p, q;
        do [p, q] = [r.int(0, 3), r.int(0, 3)];
        while (p === q);
        const u1 = b ** p, u2 = b ** q;
        const B = u1 + u2, C = u1 * u2;
        return {
          prompt: `Solve $${b * b}^x - ${B}\\cdot ${b}^x + ${C} = 0$.`,
          correct: iset([p, q]),
          distractors: [
            w(iset([u1, u2]), `Dette er verdiene til $u = ${b}^x$. Du må løse $${b}^x = ${u1}$ og $${b}^x = ${u2}$ for å finne $x$.`),
            w(iset([Math.max(p, q)]), `Begge røttene av andregradslikningen gir gyldige løsninger, fordi begge $u$-verdiene er positive.`),
            w(iset([-p, -q]), `Fortegnsfeil: $${b}^{${Math.max(p, q)}} = ${b ** Math.max(p, q)}$.`),
            w(T('No real solution'), `Sett inn $x = ${p}$ og se at det stemmer.`),
          ],
          fallback: (i) => w(iset([p, q + i + 4]), 'Bruk substitusjonen $u = ' + b + '^x$.'),
          explanation: [
            st(`Sett $u = ${b}^x$. Da er $${b * b}^x = (${b}^x)^2 = u^2$.`, 'Substitusjonen gjør eksponentiallikningen om til en vanlig andregradslikning.'),
            st(`$u^2 - ${B}u + ${C} = 0 \\Rightarrow u = ${Math.min(u1, u2)}$ eller $u = ${Math.max(u1, u2)}$.`, `To tall med sum $${B}$ og produkt $${C}$.`),
            st(`$${b}^x = ${u1} \\Rightarrow x = ${p}$; $${b}^x = ${u2} \\Rightarrow x = ${q}$.`, 'Gå tilbake fra $u$ til $x$. Husk at $u = ' + b + '^x$ alltid er positiv. Her er begge verdiene det.'),
          ],
          check: () => [p, q].every((x) => approx((b * b) ** x - B * b ** x + C, 0)),
        };
      }
      const b = r.pick([2, 3]);
      const pool = b === 2 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4];
      let u, v;
      do [u, v] = [r.pick(pool), r.pick(pool)];
      while (u === v);
      const recip = r.bool(0.3);
      const ve = recip ? -v : v;
      const mm = r.intNZ(-4, 4), n = r.intNZ(-4, 4);
      const ans = new Frac(ve * n - u * mm, u - ve);
      const rhsBase = recip ? `\\left(\\frac{1}{${b ** v}}\\right)` : `${b ** v}`;
      return {
        prompt: `Solve $${b ** u}^{${xMinus(-mm)}} = ${rhsBase}^{${xMinus(-n)}}$.`,
        correct: F(ans),
        distractors: [
          w(F(new Frac(u * mm - ve * n, u - ve)), 'Fortegnsfeil da du samlet konstantene.'),
          w(F(new Frac(ve * n - u * mm, u + ve === 0 ? 1 : u + ve)), `Fortegnsfeil i nevneren: det er $${u} - ${par2(ve)}$.`),
          w(N(n - mm), `Du satte eksponentene like uten å skrive grunntallene som potenser av $${b}$ først.`),
          w(F(new Frac(n - mm, u - ve)), `Du glemte å gange eksponentene ut.`),
          w(F(new Frac(ve * mm - u * n, u - ve)), `Du har byttet om konstantene.`),
        ],
        explanation: [
          st(`Skriv som potenser av $${b}$: $${b ** u} = ${b}^{${u}}$, $${recip ? `\\frac{1}{${b ** v}} = ${b}^{-${v}}` : `${b ** v} = ${b}^{${v}}`}$.`, 'Samme grunntall på begge sider gjør at vi kan sammenligne eksponentene.'),
          st(`$${u}(${xMinus(-mm)}) = ${ve}(${xMinus(-n)})$.`, '$(a^m)^n = a^{mn}$, og like potenser av samme grunntall har like eksponenter.'),
          st(`$${u - ve}x = ${ve * n - u * mm} \\Rightarrow x = ${ans.tex()}$.`, 'Løs den lineære likningen.'),
        ],
        check: () => ans.add(mm).mul(u).eq(ans.add(n).mul(ve)),
      };
    },
  },
  {
    id: 'log-equation-domain',
    topic: 'explog',
    name: 'Logaritmelikning',
    levels: [1, 2, 3],
    gen(r, level) {
      const L = r.pick(['\\ln', '\\log_2', '\\log_{10}']);
      if (level === 1) {
        const a = r.int(-6, 6), k = r.int(1, 4), b = r.pick([2, 3, 10]);
        const x = a + b ** k;
        return {
          prompt: `Solve $${logB(b)}(${xMinus(a)}) = ${k}$.`,
          correct: N(x),
          distractors: [
            w(N(a + b * k), `$${logB(b)}(\\ldots) = ${k}$ betyr $\\ldots = ${b}^{${k}}$, ikke $${b}\\cdot ${k}$.`),
            w(N(b ** k - a), `Fortegnsfeil når $${a}$ flyttes over.`),
            w(N(b ** k), `Du glemte $${a}$ inne i logaritmen.`),
            w(N(k + a), `Logaritmen må gjøres om til potensform først.`),
          ],
          fallback: (i) => w(N(x + i + 1), 'Skriv om til potensform.'),
          explanation: [
            st(`$${logB(b)}(${xMinus(a)}) = ${k} \\iff ${xMinus(a)} = ${b}^{${k}} = ${b ** k}$.`, 'Logaritmen er eksponenten: «$' + b + '$ opphøyd i $' + k + '$ gir argumentet».'),
            st(`$x = ${x}$. Sjekk: argumentet $${b ** k} > 0$ ✓.`, 'Argumentet til en logaritme må være positivt.'),
          ],
          check: () => approx(Math.log(x - a) / Math.log(b), k),
        };
      }
      if (level === 3) {
        // log(x + a) - log(x - b) = log c  =>  x + a = c(x - b)  =>  x = (a + cb)/(c - 1)
        const c = r.pick([2, 3, 4, 5]), b = r.int(1, 6), x0 = b + r.int(1, 8);
        const a = c * (x0 - b) - x0;
        if (x0 + a <= 0) return explog[3].gen(r, 2);
        return {
          prompt: `Solve $${L}(${xMinus(-a)}) - ${L}(${xMinus(b)}) = ${L} ${c}$.`,
          correct: N(x0),
          distractors: [
            w(N(a + b + c), `$\\log A - \\log B = \\log\\frac{A}{B}$, ikke $\\log(A - B)$.`),
            w(F(new Frac(a - c * b, c - 1)), `Fortegnsfeil da du ganget ut $c(x - ${b})$.`),
            w(N(-x0), 'Fortegnsfeil i siste steg.'),
            w(T('No solution'), `$x = ${x0}$ gir positive argumenter ($${x0 + a}$ og $${x0 - b}$), så løsningen er gyldig.`),
          ],
          fallback: (i) => w(N(x0 + i + 1), 'Bruk $\\log A - \\log B = \\log\\frac AB$.'),
          explanation: [
            st(`$${L}\\dfrac{${xMinus(-a)}}{${xMinus(b)}} = ${L} ${c}$.`, 'Differansen av to logaritmer er logaritmen av kvotienten.'),
            st(`$${xMinus(-a)} = ${c}(${xMinus(b)}) \\Rightarrow x = ${x0}$.`, 'Er logaritmene like, er argumentene like.'),
            st(`Sjekk domenet: $${x0 + a} > 0$ og $${x0 - b} > 0$ ✓.`, 'Ved logaritmelikninger må du alltid sjekke at argumentene er positive.'),
          ],
          check: () => x0 + a > 0 && x0 - b > 0 && approx(Math.log(x0 + a) - Math.log(x0 - b), Math.log(c)),
        };
      }
      const a = r.int(1, 6), rr = r.int(a + 1, a + 6), s = rr - a, b = rr * s;
      return {
        prompt: `Solve $${L} x + ${L}(${xMinus(a)}) = ${L} ${b}$.`,
        correct: iset([rr]),
        distractors: [
          w(iset([rr, -s]), `$x = ${-s}$ er ikke i definisjonsmengden: $${L}(${-s})$ er ikke definert. Den klassiske fellen.`),
          w(iset([-s]), `$x = ${-s}$ gir negativt argument og er derfor ugyldig.`),
          w(T('No solution'), `$x = ${rr}$ fungerer: $${rr}\\cdot ${rr - a} = ${b}$.`),
          w(iset([b]), `$\\log x + \\log(x - ${a}) = \\log(x(x - ${a}))$. Det er ikke $x = ${b}$ direkte.`),
          w(iset([rr + a]), 'Sett inn og sjekk: det stemmer ikke.'),
        ],
        fallback: (i) => w(iset([rr + i + 1]), 'Sett inn og sjekk.'),
        explanation: [
          st(`Definisjonsmengde: $x > 0$ og $x > ${a}$, altså $x > ${a}$.`, 'Hvert logaritmeargument må være positivt. Sjekk dette **før** du løser.'),
          st(`$${L}\\big(x(${xMinus(a)})\\big) = ${L} ${b} \\Rightarrow x^2 - ${a}x - ${b} = 0$.`, 'Summen av logaritmer er logaritmen av produktet, og like logaritmer betyr like argumenter.'),
          st(`$x = ${rr}$ eller $x = ${-s}$. Bare $x = ${rr}$ er i definisjonsmengden.`, 'Andregradslikningen vet ingenting om logaritmen, så den gir også en ugyldig rot.'),
        ],
        check: () => rr > 0 && rr - a > 0 && rr * (rr - a) === b && -s <= a,
      };
    },
  },
  {
    id: 'log-change-base',
    topic: 'explog',
    name: 'Skifte grunntall',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const [a, b, c] = r.pick([[2, 3, 8], [2, 5, 4], [3, 2, 9], [3, 7, 27], [5, 2, 25], [2, 7, 16]] as const);
        const ans = Math.round(Math.log(c) / Math.log(a));
        return {
          prompt: `Compute $\\log_{${a}} ${b}\\cdot\\log_{${b}} ${c}$.`,
          correct: N(ans),
          distractors: [
            w(N(Math.round(Math.log(c) / Math.log(b) * 100) / 100), `Du regnet bare ut $\\log_{${b}} ${c}$. Kjedereglen gir $\\log_{${a}} ${b}\\cdot\\log_{${b}} ${c} = \\log_{${a}} ${c}$.`),
            w(N(c / a), 'Logaritmer er ikke brøker av argumentene.'),
            w(N(1), `Produktet blir ikke $1$, men $\\log_{${a}} ${c}$.`),
            w(N(ans + 1), `Sjekk: $${a}^{${ans}} = ${c}$.`),
          ],
          fallback: (i) => w(N(ans + i + 2), 'Bruk kjedereglen for logaritmer.'),
          explanation: [
            st(`Skriv med naturlig logaritme: $\\dfrac{\\ln ${b}}{\\ln ${a}}\\cdot\\dfrac{\\ln ${c}}{\\ln ${b}} = \\dfrac{\\ln ${c}}{\\ln ${a}}$.`, `Grunntallsformelen $\\log_a x = \\frac{\\ln x}{\\ln a}$. Da kan $\\ln ${b}$ forkortes.`),
            st(`$= \\log_{${a}} ${c} = ${ans}$, fordi $${a}^{${ans}} = ${c}$.`, 'Det mellomste grunntallet «kanselleres» som i en kjede.'),
          ],
          check: () => approx((Math.log(b) / Math.log(a)) * (Math.log(c) / Math.log(b)), ans),
        };
      }
      const b = r.pick([2, 3, 5]);
      const m = r.int(2, b === 2 ? 4 : 3);
      let n;
      do n = level === 1 ? m * r.int(1, 2) + (r.bool() ? 0 : m) : r.int(1, b === 2 ? 7 : b === 3 ? 6 : 4);
      while (n === m || (b ** n > 100000));
      const inv = level === 2 && r.bool(0.25);
      const ans = new Frac(inv ? -n : n, m);
      const base = inv ? `\\frac{1}{${b ** m}}` : `${b ** m}`;
      return {
        prompt: `Compute $\\log_{${base}} ${b ** n}$.`,
        correct: F(ans),
        distractors: [
          w(F(new Frac(inv ? -m : m, n)), 'Brøken er snudd: det er eksponenten til **argumentet** delt på eksponenten til **grunntallet**.'),
          w(N(n * m), 'Eksponentene skal deles, ikke ganges.'),
          w(N(n - m), 'Eksponentene skal deles, ikke trekkes fra.'),
          w(F(ans.neg()), inv ? 'Grunntallet er en brøk, og det gir negativt fortegn.' : 'Fortegnsfeil.'),
          w(F(new Frac(n + 1, m)), `$${b ** n} = ${b}^{${n}}$, ikke $${b}^{${n + 1}}$.`),
        ],
        explanation: [
          st(`Skriv begge som potenser av $${b}$: grunntall $= ${b}^{${inv ? -m : m}}$, argument $= ${b}^{${n}}$.`, 'Med samme grunntall kan vi sammenligne eksponenter.'),
          st(`$(${b}^{${inv ? -m : m}})^x = ${b}^{${n}} \\Rightarrow ${inv ? -m : m}x = ${n} \\Rightarrow x = ${ans.tex()}$.`, 'Logaritmen spør hvilken eksponent på grunntallet som gir argumentet.'),
        ],
        check: () => approx(Math.log(b ** n) / Math.log(inv ? 1 / b ** m : b ** m), ans.value),
      };
    },
  },
  {
    id: 'log-inequality',
    topic: 'explog',
    name: 'Ulikheter med eksponent og logaritme',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const b = r.pick([2, 3]), k = r.int(1, b === 2 ? 5 : 3), gt = r.bool();
        const correct = gt ? I(`x > ${k}`, (x) => x > k) : I(`x < ${k}`, (x) => x < k);
        return {
          prompt: `Solve $${b}^x ${gt ? '>' : '<'} ${b ** k}$.`,
          correct,
          distractors: [
            w(gt ? I(`x < ${k}`, (x) => x < k) : I(`x > ${k}`, (x) => x > k), `$${b}^x$ er voksende (grunntall $> 1$), så ulikheten beholder retningen.`),
            w(gt ? I(`x > ${b ** k}`, (x) => x > b ** k) : I(`x < ${b ** k}`, (x) => x < b ** k), `Du sammenlignet $x$ med $${b ** k}$. Skriv $${b ** k} = ${b}^{${k}}$ og sammenlign eksponentene.`),
            w(gt ? I(`x \\ge ${k}`, (x) => x >= k) : I(`x \\le ${k}`, (x) => x <= k), 'Strengt tegn, så endepunktet skal ikke med.'),
            w(I(`0 < x < ${k}`, (x) => x > 0 && x < k), '$x$ kan godt være negativ i en eksponent.'),
          ],
          fallback: (i) => w(I(`x > ${k + i + 1}`, (x) => x > k + i + 1), 'Skriv begge sider som potens av samme grunntall.'),
          explanation: [st(`$${b ** k} = ${b}^{${k}}$, så $${b}^x ${gt ? '>' : '<'} ${b}^{${k}}$.`, 'Samme grunntall gjør det mulig å sammenligne eksponentene.'), st(`$${b}^x$ er voksende, så $x ${gt ? '>' : '<'} ${k}$.`, 'Grunntall større enn $1$ gir en voksende funksjon, og retningen bevares.')],
          check: () => gridAgrees(correct, (x) => (gt ? b ** x > b ** k + 1e-9 : b ** x < b ** k - 1e-9)),
        };
      }
      const a = r.int(-6, 6), k = r.int(1, 4), half = level === 3;
      const hi = a + 2 ** k;
      const correct = I(`${a} < x < ${hi}`, (x) => x > a && x < hi);
      return {
        prompt: half ? `Solve $\\log_{1/2}(${xMinus(a)}) > -${k}$.` : `Solve $\\log_2(${xMinus(a)}) < ${k}$.`,
        correct,
        distractors: [
          w(I(`x < ${hi}`, (x) => x < hi), `Du glemte definisjonsmengden: argumentet må være positivt, så $x > ${a}$.`),
          w(I(`${a} < x < ${a + 2 * k}`, (x) => x > a && x < a + 2 * k), `$2^{${k}} = ${2 ** k}$, ikke $2\\cdot ${k}$.`),
          w(I(`x > ${hi}`, (x) => x > hi), half ? 'Grunntall $\\frac12 < 1$ snur ulikheten. Du snudde den to ganger, eller ikke i det hele tatt.' : 'Grunntall $2$ bevarer retningen.'),
          w(I(`${a} \\le x < ${hi}`, (x) => x >= a && x < hi), `$\\log(0)$ er ikke definert, så $x = ${a}$ skal ikke med.`),
          w(I(`${a} < x < ${2 ** k}`, (x) => x > a && x < 2 ** k), `Du glemte å legge $${a}$ til $2^{${k}}$.`),
        ],
        fallback: (i) => w(I(`${a} < x < ${hi + i + 1}`, (x) => x > a && x < hi + i + 1), 'Regn ut grensen på nytt.'),
        explanation: [
          st(`Definisjonsmengde: $x > ${a}$.`, 'Logaritmen krever positivt argument.'),
          half ? st(`Grunntall $\\tfrac12 < 1$: funksjonen er **synkende**, så tegnet snus: $${xMinus(a)} < (\\tfrac12)^{-${k}} = ${2 ** k}$.`, 'En synkende funksjon bytter om rekkefølgen, akkurat som ganging med et negativt tall.') : st(`Grunntall $2 > 1$: $${xMinus(a)} < 2^{${k}} = ${2 ** k}$.`, 'En voksende funksjon bevarer rekkefølgen.'),
          st(`Kombiner: $${a} < x < ${hi}$.`, 'Både definisjonsmengden og ulikheten må gjelde samtidig.'),
        ],
        check: () => gridAgrees(correct, (x) => x - a > 0 && (half ? Math.log(x - a) / Math.log(0.5) > -k + 1e-9 : Math.log2(x - a) < k - 1e-9)),
      };
    },
  },
  {
    id: 'exp-growth',
    topic: 'explog',
    name: 'Eksponentiell vekst og nedbrytning',
    levels: [1, 2, 3],
    gen(r, level) {
      const T0 = r.int(2, 6);
      if (level === 3) {
        const N0 = r.pick([50, 100, 200, 300, 500]), j = r.int(3, 6);
        const target = N0 * 2 ** j;
        return {
          prompt: `A bacteria population doubles every ${T0} hours. It starts at ${N0}. After how many hours will it reach ${numPlain(target)}?`,
          correct: N(T0 * j, 2, '\\text{ h}'),
          distractors: [
            w(N(j, 2, '\\text{ h}'), `$${j}$ er antall **doblinger**. Hver dobling tar $${T0}$ timer.`),
            w(N((T0 * target) / N0 / 2, 2, '\\text{ h}'), `Vekst er ikke lineær. Tell hvor mange ganger tallet dobles.`),
            w(N(T0 * (j + 1), 2, '\\text{ h}'), 'Du talte én dobling for mye.'),
            w(N(T0 * (j - 1), 2, '\\text{ h}'), 'Du talte én dobling for lite.'),
          ],
          explanation: [
            st(`$\\frac{${numPlain(target)}}{${N0}} = ${2 ** j} = 2^{${j}}$, altså $${j}$ doblinger.`, 'Forholdet mellom slutt og start viser hvor mange ganger tallet er doblet.'),
            st(`Tid: $${j}\\cdot ${T0} = ${T0 * j}$ timer.`, 'Hver dobling tar like lang tid.'),
          ],
          check: () => approx(N0 * 2 ** ((T0 * j) / T0), target),
        };
      }
      const j = level === 1 ? r.int(2, 3) : r.int(2, 5), decay = level === 2 && r.bool(0.4);
      const N0 = decay ? r.pick([1, 3, 5, 25]) * 2 ** 6 * 10 : r.pick([50, 100, 200, 300, 500]);
      const t = T0 * j;
      const ans = decay ? N0 / 2 ** j : N0 * 2 ** j;
      return {
        prompt: decay ? `A substance has a half-life of ${T0} hours. A sample has mass ${numPlain(N0)} mg. What is its mass after ${t} hours?` : `A bacteria population doubles every ${T0} hours. It starts at ${N0}. How large is it after ${t} hours?`,
        correct: N(ans),
        distractors: decay
          ? [w(N(N0 / (2 * j)), `Du delte på $2\\cdot ${j}$. Halveringer skal **gjentas**: del på $2^{${j}}$.`), w(N(N0 / 2 ** (j - 1)), 'Én halvering for lite.'), w(N(N0 / 2 ** (j + 1)), 'Én halvering for mye.'), w(N(N0 / j), `Du delte på $${j}$ i stedet for $2^{${j}}$.`)]
          : [w(N(N0 * 2 * j), `Du ganget med $2\\cdot ${j}$. Doblinger skal **gjentas**: gang med $2^{${j}}$.`), w(N(N0 * 2 ** (j - 1)), 'Én dobling for lite.'), w(N(N0 * 2 ** (j + 1)), 'Én dobling for mye.'), w(N(N0 + N0 * j), 'Dette er lineær vekst (legger til like mye hver gang). Eksponentiell vekst ganger.')],
        fallback: (i) => w(N(ans * (i + 3)), 'Tell doblingene eller halveringene.'),
        explanation: [
          st(`Antall ${decay ? 'halveringer' : 'doblinger'}: $${t} / ${T0} = ${j}$.`, 'Del tiden på perioden for å finne hvor mange ganger det skjer.'),
          st(`$${numPlain(N0)}\\cdot ${decay ? '\\left(\\tfrac12\\right)' : '2'}^{${j}} = ${num(ans)}$.`, `Hver periode ${decay ? 'halverer' : 'dobler'} det som er der, så faktoren ganges $${j}$ ganger.`),
        ],
        check: () => {
          let v = N0;
          for (let h = T0; h <= t; h += T0) v = decay ? v / 2 : v * 2;
          return approx(v, ans);
        },
      };
    },
  },
];

function par2(v: number) {
  return v < 0 ? `(${v})` : String(v);
}
