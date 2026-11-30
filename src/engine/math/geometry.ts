import { Frac } from '../../lib/frac';
import { num, sqrtTex } from '../../lib/fmt';
import { N, P, X, st, w } from '../opt';
import { approx } from '../mathutil';
import type { Opt, Template } from '../types';

/** k·π as option */
export const piOpt = (f: Frac): Opt => {
  const an = Math.abs(f.n);
  const top = (an === 1 ? '' : an) + '\\pi';
  const tex = (f.n < 0 ? '-' : '') + (f.d === 1 ? top : `\\frac{${top}}{${f.d}}`);
  return X(f.n === 0 ? '0' : tex, f.value * Math.PI);
};
const pt = (f: Frac) => piOpt(f).text.slice(1, -1);
const shoelace = (pts: [number, number][]) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
const sq = (n: number) => X(sqrtTex(n), Math.sqrt(n));
const deg = (x: number) => N(x, 2, '^\\circ');
const TRIPLES = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [6, 8, 10], [9, 12, 15], [20, 21, 29]] as const;

export const geometry: Template[] = [
  {
    id: 'geo-pythagoras',
    topic: 'geometry',
    name: 'Pytagoras',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const [p, q] = r.pick([[3, 4], [5, 12], [8, 15], [6, 8]] as const);
        const s = r.int(1, 3), half = p * s, h = q * s, leg = Math.hypot(half, h);
        const area = half * h;
        return {
          prompt: `An isosceles triangle has two sides of length $${leg}$ and a base of length $${2 * half}$. What is its area?`,
          correct: N(area),
          distractors: [w(N(leg * 2 * half / 2), 'Du brukte den skrå siden som høyde. Høyden står **vinkelrett** på grunnlinja, og den må finnes med Pytagoras.'), w(N(2 * half * h), `Du glemte $\\frac12$ i arealformelen for trekant.`), w(N(half * leg), 'Du brukte den skrå siden i stedet for høyden.'), w(N(h), `Dette er høyden. Arealet er $\\frac12\\cdot\\text{grunnlinje}\\cdot\\text{høyde}$.`)],
          fallback: (i) => w(N(area + i + 1), 'Finn høyden først.'),
          explanation: [st(`Høyden deler grunnlinja i to: $${half}$ på hver side.`, 'I en likebeint trekant treffer høyden fra toppen midt på grunnlinja.'), st(`Høyde: $h = \\sqrt{${leg}^2 - ${half}^2} = ${h}$.`, 'Pytagoras i den halve trekanten. Den skrå siden er hypotenus.'), st(`Areal $= \\tfrac12\\cdot ${2 * half}\\cdot ${h} = ${area}$.`, 'Areal av trekant er halvparten av grunnlinje ganger høyde.')],
          check: () => approx(shoelace([[0, 0], [2 * half, 0], [half, h]]), area) && approx(Math.hypot(half, h), leg),
        };
      }
      let a: number, b: number;
      if (level === 1 || r.bool(0.6)) {
        const [p, q] = r.pick(TRIPLES);
        const s = level === 1 ? 1 : r.int(1, 3);
        [a, b] = r.bool() ? [p * s, q * s] : [q * s, p * s];
      } else {
        a = r.int(1, 9);
        do b = r.int(1, 9);
        while (b === a);
      }
      const c2 = a * a + b * b;
      if (level === 1 || r.bool()) {
        return {
          prompt: `A right triangle has legs $${a}$ and $${b}$. How long is the hypotenuse?`,
          correct: sq(c2),
          distractors: [w(N(a + b), 'Sidene legges ikke sammen. Hypotenusen er kortere enn summen av katetene (snarveien over hjørnet er kortere).'), w(N(c2), 'Du glemte kvadratroten: $c^2 = ' + c2 + '$, så $c = \\sqrt{' + c2 + '}$.'), w(sq(Math.abs(a * a - b * b)), 'Det skal være **pluss**: $c^2 = a^2 + b^2$.'), w(N((a * b) / 2), 'Dette er arealet av trekanten.')],
          fallback: (i) => w(sq(c2 + i + 2), 'Bruk Pytagoras.'),
          explanation: [st(`$c^2 = a^2 + b^2 = ${a * a} + ${b * b} = ${c2}$.`, 'Pytagoras: kvadratet på hypotenusen er summen av kvadratene på katetene. Det gjelder bare i rettvinklede trekanter.'), st(`$c = \\sqrt{${c2}} = ${sqrtTex(c2)}$.`, 'Ta roten til slutt.')],
          check: () => approx(Math.hypot(a, b) ** 2, c2),
        };
      }
      return {
        prompt: `A right triangle has hypotenuse $${sqrtTex(c2)}$ and one leg $${a}$. How long is the other leg?`,
        correct: sq(b * b),
        distractors: [w(sq(c2 + a * a), 'Du la sammen. Den ukjente er en **katet**, så du må trekke fra: $b^2 = c^2 - a^2$.'), w(N(Math.round((Math.sqrt(c2) - a) * 100) / 100), 'Du trakk fra sidene direkte. Pytagoras gjelder kvadratene.'), w(N(b * b), 'Du glemte kvadratroten.'), w(N(Math.round(((Math.sqrt(c2) + a) / 2) * 100) / 100), 'Snittet av sidene har ingen mening her.')],
        fallback: (i) => w(N(b + i + 1), 'Bruk $b^2 = c^2 - a^2$.'),
        explanation: [st(`$b^2 = c^2 - a^2 = ${c2} - ${a * a} = ${b * b}$.`, 'Når hypotenusen er kjent, trekker vi fra kvadratet av den kjente kateten.'), st(`$b = ${b}$.`, 'Kvadratroten.')],
        check: () => approx(Math.sqrt(c2 - a * a), b),
      };
    },
  },
  {
    id: 'geo-sector',
    topic: 'geometry',
    name: 'Sirkel og sektor',
    levels: [1, 2, 3],
    gen(r, level) {
      const rad = r.int(2, 12);
      if (level === 1) {
        const area = r.bool();
        return {
          prompt: `A circle has radius $${rad}$. What is its ${area ? 'area' : 'circumference'}?`,
          correct: piOpt(new Frac(area ? rad * rad : 2 * rad)),
          distractors: area
            ? [w(piOpt(new Frac(2 * rad)), 'Dette er **omkretsen** ($2\\pi r$).'), w(piOpt(new Frac(4 * rad * rad)), 'Du brukte diameteren i stedet for radius i $\\pi r^2$.'), w(piOpt(new Frac(rad)), 'Radius skal kvadreres.'), w(N(rad * rad), 'Du glemte $\\pi$.')]
            : [w(piOpt(new Frac(rad * rad)), 'Dette er **arealet** ($\\pi r^2$).'), w(piOpt(new Frac(rad)), 'Omkrets er $2\\pi r$ (eller $\\pi d$), ikke $\\pi r$.'), w(piOpt(new Frac(4 * rad)), 'Du ganget med diameteren to ganger.'), w(N(2 * rad), 'Du glemte $\\pi$.')],
          explanation: [st(area ? `$A = \\pi r^2 = \\pi\\cdot ${rad}^2 = ${rad * rad}\\pi$.` : `$O = 2\\pi r = 2\\pi\\cdot ${rad} = ${2 * rad}\\pi$.`, area ? 'Arealet vokser med kvadratet av radius. Det er en todimensjonal størrelse.' : 'Omkretsen er en lengde, så den er proporsjonal med radius.')],
          check: () => true,
        };
      }
      if (level === 3) {
        const p = r.pick([10, 20, 25, 50, 100]);
        const ans = ((1 + p / 100) ** 2 - 1) * 100;
        return {
          prompt: `The radius of a circle is increased by ${p}%. By what percentage does its area increase?`,
          correct: P(ans, 2),
          distractors: [w(P(p, 2), 'Arealet avhenger av $r^2$. Når $r$ ganges med $' + num(1 + p / 100) + '$, ganges arealet med $' + num(1 + p / 100) + '^2$.'), w(P(2 * p, 2), 'Doblet prosent tar ikke med kryssleddet: $(1 + p)^2 = 1 + 2p + p^2$.'), w(P(p * p / 100, 2), 'Det er hele $(1 + p)^2 - 1$ som gir økningen.'), w(P((1 + p / 100) ** 2 * 100, 2), 'Dette er det nye arealet **i prosent av** det gamle. Økningen er dette minus $100\\%$.')],
          explanation: [st(`Nytt areal $= \\pi(${num(1 + p / 100)}r)^2 = ${num((1 + p / 100) ** 2, 4)}\\cdot\\pi r^2$.`, 'Arealet skalerer med kvadratet av lengdeforholdet.'), st(`Økning: $${num((1 + p / 100) ** 2, 4)} - 1 = ${num(ans)}\\%$.`, 'Trekk fra $1$ (det opprinnelige arealet).')],
          check: () => approx(Math.PI * (rad * (1 + p / 100)) ** 2 / (Math.PI * rad * rad) - 1, ans / 100),
        };
      }
      const th = r.pick([30, 45, 60, 72, 90, 120, 135, 150, 210, 240, 270, 300]);
      const area = new Frac(th * rad * rad, 360), arc = new Frac(2 * th * rad, 360);
      const askArea = r.bool();
      return {
        prompt: `A circle has radius $${rad}$. What is the ${askArea ? 'area of a sector' : 'length of an arc'} with central angle $${th}^\\circ$?`,
        correct: piOpt(askArea ? area : arc),
        distractors: askArea
          ? [w(piOpt(arc), 'Dette er **buelengden**. Sektorarealet bruker $\\pi r^2$.'), w(piOpt(new Frac(rad * rad)), 'Dette er hele sirkelens areal. Ta bare andelen $\\frac{\\theta}{360^\\circ}$.'), w(piOpt(new Frac(th * rad, 360)), 'Radius skal kvadreres i arealformelen.'), w(piOpt(new Frac(th * 4 * rad * rad, 360)), 'Du brukte diameteren i stedet for radius.'), w(piOpt(area.mul(2)), 'Sjekk brøken $\\frac{\\theta}{360}$.')]
          : [w(piOpt(area), 'Dette er **sektorarealet**. Buelengden bruker omkretsen $2\\pi r$.'), w(piOpt(new Frac(2 * rad)), 'Dette er hele omkretsen. Ta bare andelen $\\frac{\\theta}{360^\\circ}$.'), w(piOpt(new Frac(th * rad, 360)), 'Du glemte faktoren $2$ i $2\\pi r$.'), w(piOpt(arc.mul(2)), 'Sjekk brøken.'), w(piOpt(new Frac(th, 360)), 'Du glemte radius.')],
        explanation: [
          st(`Sektoren er $\\frac{${th}}{360} = ${new Frac(th, 360).tex()}$ av sirkelen.`, 'En sektor er en «pizzabit». Andelen av sirkelen er vinkelen delt på $360^\\circ$.'),
          st(askArea ? `Areal $= ${new Frac(th, 360).tex()}\\cdot \\pi\\cdot ${rad}^2 = ${pt(area)}$.` : `Buelengde $= ${new Frac(th, 360).tex()}\\cdot 2\\pi\\cdot ${rad} = ${pt(arc)}$.`, askArea ? 'Samme andel av hele arealet $\\pi r^2$.' : 'Samme andel av hele omkretsen $2\\pi r$.'),
        ],
        check: () => {
          const t = (th * Math.PI) / 180;
          return approx(askArea ? 0.5 * rad * rad * t : rad * t, (askArea ? area : arc).value * Math.PI);
        },
      };
    },
  },
  {
    id: 'geo-polygon-angles',
    topic: 'geometry',
    name: 'Vinkler i trekanter og mangekanter',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        let a, b;
        do [a, b] = [r.int(20, 100), r.int(20, 100)];
        while (a + b >= 170);
        const c = 180 - a - b;
        return {
          prompt: `Two angles of a triangle are $${a}^\\circ$ and $${b}^\\circ$. What is the third angle?`,
          correct: deg(c),
          distractors: [w(deg(360 - a - b), 'Vinkelsummen i en trekant er $180^\\circ$, ikke $360^\\circ$.'), w(deg(a + b), 'Den tredje vinkelen er det som **mangler** opp til $180^\\circ$.'), w(deg(90 - (a + b) / 2), 'Trekanten er ikke nødvendigvis rettvinklet.'), w(deg(Math.abs(a - b)), 'Differansen mellom vinklene har ingen mening her.')],
          fallback: (i) => w(deg(c + i + 2), 'Vinkelsummen er 180°.'),
          explanation: [st(`$180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ$.`, 'Vinkelsummen i en trekant er alltid $180^\\circ$.')],
          check: () => a + b + c === 180,
        };
      }
      const n = r.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36]);
      const each = ((n - 2) * 180) / n;
      if (level === 3)
        return {
          prompt: `Each interior angle of a regular polygon is $${each}^\\circ$. How many sides does it have?`,
          correct: N(n),
          distractors: [w(N(n + 1), 'Sjekk: ytre vinkel $\\cdot n = 360^\\circ$.'), w(N(n - 1), 'Sjekk: ytre vinkel $\\cdot n = 360^\\circ$.'), w(N(2 * n), 'Ytre vinkel er $180^\\circ - ' + each + '^\\circ$. Del $360$ på den.'), w(N(Math.round((360 / each) * 10) / 10), 'Det er den **ytre** vinkelen som skal deles på, ikke den indre.')],
          explanation: [st(`Ytre vinkel: $180^\\circ - ${each}^\\circ = ${180 - each}^\\circ$.`, 'Indre og ytre vinkel ved samme hjørne utgjør til sammen en rett linje.'), st(`$n = 360 / ${180 - each} = ${n}$.`, 'Går man rundt polygonet, snur man til sammen $360^\\circ$, så de ytre vinklene summerer til $360^\\circ$.')],
          check: () => (n - 2) * 180 === n * each,
        };
      const sumQ = r.bool();
      return sumQ
        ? {
            prompt: `What is the sum of the interior angles of a polygon with $${n}$ sides?`,
            correct: deg((n - 2) * 180),
            distractors: [w(deg(n * 180), 'Polygonet deles i $n - 2$ trekanter, ikke $n$.'), w(deg((n - 1) * 180), 'Det er $n - 2$ trekanter.'), w(deg(each), 'Dette er **hver** vinkel i en regulær mangekant, ikke summen.'), w(deg(360), 'Det er summen av de **ytre** vinklene.')],
            explanation: [st(`Trekk diagonaler fra ett hjørne: det gir $${n} - 2 = ${n - 2}$ trekanter.`, 'Hver trekant har vinkelsum $180^\\circ$, og til sammen dekker de alle de indre vinklene.'), st(`$${n - 2}\\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$.`, 'Gang antall trekanter med $180^\\circ$.')],
            check: () => (n - 2) * 180 === n * each,
          }
        : {
            prompt: `What is the measure of each interior angle of a regular polygon with $${n}$ sides?`,
            correct: deg(each),
            distractors: [w(deg(360 / n), 'Dette er den **ytre** vinkelen.'), w(deg((n - 2) * 180), 'Dette er **summen** av alle vinklene.'), w(deg(180 - 180 / n), 'Ytre vinkel er $\\frac{360}{n}$, ikke $\\frac{180}{n}$.'), w(deg((n * 180) / (n + 2)), 'Bruk $(n - 2)\\cdot 180 / n$.')],
            explanation: [st(`Vinkelsum: $(${n} - 2)\\cdot 180^\\circ = ${(n - 2) * 180}^\\circ$.`, 'Polygonet kan deles i $n - 2$ trekanter.'), st(`Hver vinkel: $${(n - 2) * 180} / ${n} = ${each}^\\circ$.`, 'Regulær betyr at alle vinklene er like.')],
            check: () => n * (180 - each) === 360,
          };
    },
  },
  {
    id: 'geo-similar',
    topic: 'geometry',
    name: 'Formlike figurer',
    levels: [1, 2, 3],
    gen(r, level) {
      const [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [4, 5]] as const);
      if (level === 1) {
        const t = r.int(1, 6), side = p * t, other = q * t;
        const known = r.int(2, 9) * p;
        const ans = (known * q) / p;
        return {
          prompt: `Two similar triangles have corresponding sides $${side}$ and $${other}$. Another side of the smaller triangle is $${known}$. What is the corresponding side of the larger triangle?`,
          correct: N(ans),
          distractors: [w(N(known + other - side), `Formlike figurer har samme **forhold**, ikke samme differanse. Gang med $\\frac{${other}}{${side}}$.`), w(N((known * p) / q), 'Du ganget med det omvendte forholdet.'), w(N(known * (q / p) ** 2), 'Lengder skaleres med $k$. Det er areal som skaleres med $k^2$.'), w(N(known * other), 'Gang med forholdet $\\frac{' + other + '}{' + side + '}$.')],
          fallback: (i) => w(N(ans + i + 1), 'Bruk samme forhold.'),
          explanation: [st(`Forholdet er $k = \\frac{${other}}{${side}} = ${new Frac(q, p).tex()}$.`, 'Formlike figurer er forstørrede kopier, og alle lengder ganges med samme tall.'), st(`$${known}\\cdot ${new Frac(q, p).tex()} = ${num(ans)}$.`, 'Bruk samme faktor på den andre siden.')],
          check: () => approx(ans / known, other / side),
        };
      }
      const t = r.int(1, 6);
      const A = p * p * t;
      const ans = t * q * q;
      if (level === 3)
        return {
          prompt: `The areas of two similar triangles are $${A}$ and $${ans}$. The perimeter of the smaller triangle is $${p * 6}$. What is the perimeter of the larger?`,
          correct: N(q * 6),
          distractors: [w(N((p * 6 * ans) / A), 'Omkrets er en **lengde**, så den skaleres med $k$, ikke med arealforholdet $k^2$.'), w(N(p * 6 + (ans - A)), 'Skalering er ganging, ikke addisjon.'), w(N(p * 6 * Math.sqrt(ans)), 'Ta roten av **forholdet** $\\frac{' + ans + '}{' + A + '}$.'), w(N(q * 6 * 2), 'Sjekk forholdet $k$.')],
          fallback: (i) => w(N(q * 6 + i + 1), 'Finn lengdeforholdet først.'),
          explanation: [st(`Arealforhold $k^2 = \\frac{${ans}}{${A}} = ${new Frac(q * q, p * p).tex()}$, så $k = ${new Frac(q, p).tex()}$.`, 'Areal skaleres med kvadratet av lengdeforholdet, så vi tar roten.'), st(`Omkrets: $${p * 6}\\cdot ${new Frac(q, p).tex()} = ${q * 6}$.`, 'Omkrets er en lengde og skaleres med $k$.')],
          check: () => approx(Math.sqrt(ans / A) * p * 6, q * 6),
        };
      return {
        prompt: `Two similar triangles have corresponding sides in the ratio $${p}:${q}$. The smaller has area $${A}$. What is the area of the larger?`,
        correct: N(ans),
        distractors: [w(N((A * q) / p), `Areal skaleres med **kvadratet** av lengdeforholdet: $(${q}/${p})^2$.`), w(N((A * q ** 3) / p ** 3), 'Faktoren i tredje gjelder volum, ikke areal.'), w(N((A * p * p) / (q * q)), 'Du snudde forholdet. Den største trekanten må ha størst areal.'), w(N(A + q - p), 'Skalering er ganging, ikke addisjon.'), w(N((A * q * q) / p), 'Begge leddene i forholdet skal kvadreres.')],
        explanation: [st(`Lengdeforhold $k = \\frac{${q}}{${p}}$, så arealforhold $k^2 = \\frac{${q * q}}{${p * p}}$.`, 'Areal har to dimensjoner. Både lengde og bredde ganges med $k$, så arealet ganges med $k\\cdot k$.'), st(`$${A}\\cdot\\frac{${q * q}}{${p * p}} = ${ans}$.`, 'Gang det kjente arealet med arealforholdet.')],
        check: () => {
          const heron = (a: number, b: number, c: number) => { const s = (a + b + c) / 2; return Math.sqrt(s * (s - a) * (s - b) * (s - c)); };
          return approx((heron(3 * q, 4 * q, 5 * q) / heron(3 * p, 4 * p, 5 * p)) * A, ans);
        },
      };
    },
  },
  {
    id: 'geo-trapezoid',
    topic: 'geometry',
    name: 'Trapes',
    levels: [1, 2],
    gen(r, level) {
      const b = r.int(2, 10), k = r.int(1, 3);
      if (level === 1) {
        const a = b + r.int(2, 10), h = r.int(2, 9);
        const area = ((a + b) / 2) * h;
        return {
          prompt: `A trapezoid has parallel sides $${a}$ and $${b}$ and height $${h}$. What is its area?`,
          correct: N(area),
          distractors: [w(N((a + b) * h), 'Du glemte å dele på $2$: det er **snittet** av de parallelle sidene ganger høyden.'), w(N(a * b * h), 'Sidene skal legges sammen og halveres, ikke ganges.'), w(N(a * h), 'Du brukte bare den lengste siden.'), w(N((a + b + h) / 2), 'Arealet er et produkt, ikke en sum.')],
          fallback: (i) => w(N(area + i + 1), 'Bruk trapesformelen.'),
          explanation: [st(`$A = \\dfrac{a + b}{2}\\cdot h = \\dfrac{${a} + ${b}}{2}\\cdot ${h} = ${area}$.`, 'Et trapes har samme areal som et rektangel med bredde lik snittet av de parallelle sidene.')],
          check: () => approx(shoelace([[0, 0], [a, 0], [b, h], [0, h]]), area),
        };
      }
      const a = b + 6 * k, h = 4 * k, l = 5 * k;
      const area = ((a + b) / 2) * h;
      return {
        prompt: `An isosceles trapezoid has parallel sides $${a}$ and $${b}$, and legs of length $${l}$. What is its area?`,
        correct: N(area),
        distractors: [w(N((a + b) * h), 'Du glemte å dele på $2$.'), w(N(((a + b) / 2) * l), 'Du brukte den skrå siden som høyde. Høyden må være **vinkelrett** på de parallelle sidene.'), w(N(a * h), 'Bruk snittet av de parallelle sidene, ikke bare den lengste.'), w(N(b * h), 'Bruk snittet av de parallelle sidene.'), w(N((a + b) * l), 'Både feil høyde og manglende halvering.')],
        explanation: [st(`Overhenget på hver side: $(${a} - ${b})/2 = ${3 * k}$.`, 'Når høyder felles ned fra den korte siden, blir det to like rettvinklede trekanter, én på hver side.'), st(`Høyde: $h = \\sqrt{${l}^2 - ${3 * k}^2} = ${h}$.`, 'Pytagoras i trekanten der beinet er hypotenus.'), st(`$A = \\dfrac{${a} + ${b}}{2}\\cdot ${h} = ${area}$.`, 'Trapesformelen.')],
        check: () => approx(shoelace([[0, 0], [a, 0], [a - 3 * k, h], [3 * k, h]]), area) && approx(Math.hypot(3 * k, h), l),
      };
    },
  },
  {
    id: 'geo-rhombus',
    topic: 'geometry',
    name: 'Rombe',
    levels: [1, 2, 3],
    gen(r, level) {
      const [p, q, hyp] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]] as const);
      const d1 = 2 * p, d2 = 2 * q, side = hyp;
      if (level === 1)
        return {
          prompt: `A rhombus has diagonals of length $${d1}$ and $${d2}$. What is its area?`,
          correct: N((d1 * d2) / 2),
          distractors: [w(N(d1 * d2), 'Du glemte å dele på $2$. Romben er halvparten av rektangelet som diagonalene spenner ut.'), w(N(d1 + d2), 'Areal er et produkt.'), w(N((d1 * d2) / 4), 'Det er $\\frac{d_1 d_2}{2}$, ikke delt på $4$.'), w(N(side * side), 'Det ville vært arealet av et kvadrat med samme side.')],
          explanation: [st(`$A = \\dfrac{d_1\\cdot d_2}{2} = \\dfrac{${d1}\\cdot ${d2}}{2} = ${(d1 * d2) / 2}$.`, 'Diagonalene deler romben i fire like rettvinklede trekanter. Til sammen er de halvparten av rektangelet med sider $d_1$ og $d_2$.')],
          check: () => approx(shoelace([[p, 0], [0, q], [-p, 0], [0, -q]]), (d1 * d2) / 2),
        };
      if (level === 2)
        return {
          prompt: `A rhombus has diagonals of length $${d1}$ and $${d2}$. What is the length of each side?`,
          correct: N(side),
          distractors: [w(N(Math.hypot(d1, d2)), 'Diagonalene **halverer** hverandre. Bruk halvdiagonalene $' + p + '$ og $' + q + '$ i Pytagoras.'), w(N(side * side), 'Du glemte kvadratroten.'), w(N(Math.max(d1, d2)), 'En diagonal er ikke en side. Siden er hypotenus i trekanten med **halv**diagonalene som kateter.'), w(N(p + q),'Halvdiagonalene er kateter, og siden er hypotenusen. Bruk Pytagoras.'), w(N((d1 * d2) / 4), 'Dette er en del av arealet, ikke en lengde.')],
          explanation: [st(`Diagonalene i en rombe står vinkelrett på hverandre og halverer hverandre: halvdiagonaler $${p}$ og $${q}$.`, 'Det gir fire rettvinklede trekanter med siden som hypotenus.'), st(`Side $= \\sqrt{${p}^2 + ${q}^2} = ${side}$.`, 'Pytagoras.')],
          check: () => approx(Math.hypot(p, q), side),
        };
      return {
        prompt: `A rhombus has side $${side}$ and one diagonal of length $${d1}$. What is its area?`,
        correct: N((d1 * d2) / 2),
        distractors: [w(N(side * d1), 'Diagonalen er ikke høyden. Finn den andre diagonalen først.'), w(N((d1 * side) / 2), 'Siden er ikke den andre diagonalen. Bruk Pytagoras med halvdiagonalen.'), w(N(d1 * d2), 'Du glemte å dele på $2$.'), w(N(side * side), 'Romben er ikke et kvadrat.')],
        explanation: [st(`Halv diagonal: $${p}$. Den andre halvdiagonalen: $\\sqrt{${side}^2 - ${p}^2} = ${q}$.`, 'Siden er hypotenus i trekanten med halvdiagonalene som kateter.'), st(`Andre diagonal: $${d2}$. $A = \\dfrac{${d1}\\cdot ${d2}}{2} = ${(d1 * d2) / 2}$.`, 'Arealformelen for rombe.')],
        check: () => approx(Math.sqrt(side * side - p * p), q) && approx(shoelace([[p, 0], [0, q], [-p, 0], [0, -q]]), (d1 * d2) / 2),
      };
    },
  },
  {
    id: 'geo-inscribed',
    topic: 'geometry',
    name: 'Innskrevne figurer',
    levels: [2, 3],
    gen(r, level) {
      const v = level === 2 ? r.int(0, 1) : r.int(2, 3);
      if (v === 0) {
        const rad = r.int(2, 10);
        return {
          prompt: `A square is inscribed in a circle of radius $${rad}$. What is the area of the square?`,
          correct: N(2 * rad * rad),
          distractors: [w(N(4 * rad * rad), 'Du antok at siden er lik diameteren. Det er **diagonalen** som er lik diameteren.'), w(N(rad * rad), 'Siden er ikke lik radius.'), w(piOpt(new Frac(rad * rad)), 'Dette er sirkelens areal.'), w(X(sqrtTex(2, rad * rad), rad * rad * Math.SQRT2), 'Kvadrer siden $r\\sqrt2$: $(r\\sqrt 2)^2 = 2r^2$.')],
          explanation: [st(`Diagonalen i kvadratet er diameteren: $${2 * rad}$.`, 'Hjørnene ligger på sirkelen, og motsatte hjørner ligger på hver sin side av sentrum.'), st(`$A = \\dfrac{d^2}{2} = \\dfrac{${4 * rad * rad}}{2} = ${2 * rad * rad}$.`, 'Et kvadrat med diagonal $d$ har side $\\frac{d}{\\sqrt 2}$, så arealet er $\\frac{d^2}{2}$.')],
          check: () => approx((rad * Math.SQRT2) ** 2, 2 * rad * rad),
        };
      }
      const s = r.int(2, 12);
      if (v === 1)
        return {
          prompt: `A circle is inscribed in a square of side $${s}$. What is the area of the circle?`,
          correct: piOpt(new Frac(s * s, 4)),
          distractors: [w(piOpt(new Frac(s * s)), 'Du brukte siden som radius. Radius er **halve** siden.'), w(piOpt(new Frac(s * s, 2)), 'Radius er $\\frac{s}{2}$, og den skal kvadreres: $\\frac{s^2}{4}$.'), w(piOpt(new Frac(s, 2)), 'Radius skal kvadreres.'), w(piOpt(new Frac(2 * s)), 'Dette er en omkrets.')],
          explanation: [st(`Diameteren er lik siden, så $r = ${new Frac(s, 2).tex()}$.`, 'Sirkelen berører alle fire sidene, så den er like bred som kvadratet.'), st(`$A = \\pi r^2 = ${pt(new Frac(s * s, 4))}$.`, 'Arealformelen for sirkel.')],
          check: () => approx(Math.PI * (s / 2) ** 2, (Math.PI * s * s) / 4),
        };
      if (v === 2) {
        const q = new Frac(s * s, 4);
        const sh = (c: number, f: Frac) => X(`${c} - ${f.d === 1 ? (f.n === 1 ? '' : f.n) + '\\pi' : `\\frac{${f.n === 1 ? '' : f.n}\\pi}{${f.d}}`}`, c - f.value * Math.PI);
        return {
          prompt: `A circle is inscribed in a square of side $${s}$. What is the area of the region inside the square but outside the circle?`,
          correct: sh(s * s, q),
          distractors: [w(sh(s * s, new Frac(s * s)), 'Sirkelens radius er halve siden, ikke hele.'), w(sh(4 * s, q), '$4s$ er omkretsen av kvadratet, ikke arealet.'), w(sh(s * s, new Frac(s * s, 2)), 'Radius i andre er $\\frac{s^2}{4}$.'), w(piOpt(q), 'Dette er sirkelens areal. Spørsmålet gjelder området **utenfor** sirkelen.')],
          explanation: [st(`Kvadrat: $${s * s}$. Sirkel: $\\pi\\left(\\tfrac{${s}}{2}\\right)^2 = ${pt(q)}$.`, 'Arealet av området mellom dem er differansen.'), st(`$${sh(s * s, q).text.slice(1, -1)}$.`, 'Trekk sirkelen fra kvadratet.')],
          check: () => approx(s * s - Math.PI * (s / 2) ** 2, s * s - q.value * Math.PI),
        };
      }
      const area = new Frac(s * s, 4);
      return {
        prompt: `What is the area of an equilateral triangle with side $${s}$?`,
        correct: X(sqrtTex(3, area), area.value * Math.sqrt(3)),
        distractors: [w(X(sqrtTex(3, new Frac(s * s, 2)), (s * s * Math.sqrt(3)) / 2), 'Du glemte $\\frac12$ i trekantformelen.'), w(N((s * s) / 2), 'Høyden er ikke lik siden. Den er $\\frac{\\sqrt3}{2}s$.'), w(X(sqrtTex(3, new Frac(s, 2)), (s * Math.sqrt(3)) / 2), 'Dette er **høyden**, ikke arealet.'), w(X(sqrtTex(2, area), area.value * Math.SQRT2), 'Høyden inneholder $\\sqrt3$, ikke $\\sqrt2$.')],
        explanation: [st(`Høyde: $h = \\sqrt{${s}^2 - \\left(\\tfrac{${s}}{2}\\right)^2} = \\dfrac{\\sqrt3}{2}\\cdot ${s}$.`, 'Høyden halverer grunnlinja. Pytagoras gir høyden.'), st(`$A = \\tfrac12\\cdot ${s}\\cdot h = \\dfrac{\\sqrt3}{4}\\cdot ${s * s} = ${sqrtTex(3, area)}$.`, 'Areal av trekant: halv grunnlinje ganger høyde.')],
        check: () => approx(shoelace([[0, 0], [s, 0], [s / 2, (s * Math.sqrt(3)) / 2]]), area.value * Math.sqrt(3)),
      };
    },
  },
  {
    id: 'geo-isosceles',
    topic: 'geometry',
    name: 'Likebeinte trekanter',
    levels: [1, 2],
    gen(r, level) {
      const al = 2 * r.int(10, 70);
      const base = (180 - al) / 2;
      const ext = level === 2;
      return {
        prompt: `In triangle $ABC$, $AB = AC$ and $\\angle A = ${al}^\\circ$. What is ${ext ? 'the exterior angle at $B$' : '$\\angle B$'}?`,
        correct: deg(ext ? 180 - base : base),
        distractors: ext
          ? [w(deg(base), 'Dette er den **indre** vinkelen ved $B$. Den ytre er $180^\\circ$ minus den.'), w(deg(180 - al), 'Dette er summen av de to basisvinklene.'), w(deg(2 * al), 'Den ytre vinkelen er lik summen av de to **motstående** indre vinklene, altså $A + C$.'), w(deg(al), 'Det er ikke vinkelen ved $A$ som spørres om.')]
          : [w(deg(180 - al), 'Dette er summen av **begge** basisvinklene. Del på $2$.'), w(deg(al / 2), 'Basisvinkelen er $\\frac{180 - A}{2}$, ikke $\\frac{A}{2}$.'), w(deg(180 - base), 'Dette er den ytre vinkelen.'), w(deg(al), 'Det er vinklene ved grunnlinja som er like, ikke $A$ og $B$.')],
        fallback: (i) => w(deg((ext ? 180 - base : base) + i + 5), 'Bruk vinkelsummen.'),
        explanation: [st(`$AB = AC$, så vinklene ved $B$ og $C$ er like: $\\angle B = \\dfrac{180^\\circ - ${al}^\\circ}{2} = ${num(base)}^\\circ$.`, 'I en likebeint trekant er vinklene motsatt de like sidene like store.'), ...(ext ? [st(`Ytre vinkel ved $B$: $180^\\circ - ${num(base)}^\\circ = ${num(180 - base)}^\\circ$.`, 'Indre og ytre vinkel ved samme hjørne ligger langs en rett linje.')] : [])],
        check: () => al + 2 * base === 180,
      };
    },
  },
];
