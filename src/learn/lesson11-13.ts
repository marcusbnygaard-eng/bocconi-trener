import type { Lesson } from './types';
import { close, forAll, id1, rint, rnd } from './verify';

const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const D2R = Math.PI / 180;

export const lesson11: Lesson = {
  id: 'l11',
  n: 11,
  title: 'Statistikk',
  intro: 'Statistikk **beskriver data**: hvor midten er (snitt, median, typetall) og hvor spredt dataene er (variasjonsbredde, varians, standardavvik).',
  concepts: [
    {
      id: 'sentrum',
      title: 'Gjennomsnitt, median og typetall',
      gist: 'Snitt = sum / antall. Median = midterste i sortert rekkefølge. Typetall = det vanligste.',
      body: [
        'Gjennomsnitt: legg sammen og del på antall. Mangler ett tall, finner du totalen som snitt · antall og trekker fra de kjente.',
        'Median: **sorter først**. Ved et partall antall tar du snittet av de to i midten.',
        'Samlet snitt for to grupper er et **vektet** snitt, ikke snittet av snittene.',
      ],
      everyday: ['Fem personer tjener 30, 32, 35, 38 og 300 tusen. Snittet er 87 tusen, men medianen (35) beskriver «en vanlig person» mye bedre. Én ekstrem verdi drar snittet, men ikke medianen.'],
      tpls: ['stat-mean-missing', 'stat-median', 'stat-new-mean', 'stat-weighted'],
    },
    {
      id: 'frekvens',
      title: 'Frekvenser og tabeller',
      gist: 'Absolutt = antall. Relativ = antall / total. Betinget = antall / gruppens total.',
      body: [
        'Frekvenstabell: verdi $\\times$ frekvens, summer, og del på totalt antall observasjoner (ikke på antall kategorier).',
        'I krysstabeller: «av alle» deler på totalen, mens «blant gruppe X» deler på radsummen til X.',
      ],
      everyday: ['«40 elever syklet» er absolutt frekvens. «40 av 200 = 20 % syklet» er relativ frekvens. Relativ frekvens gjør det mulig å sammenligne en stor og en liten skole.'],
      tpls: ['stat-freq-table', 'stat-rel-freq'],
    },
    {
      id: 'spredning',
      title: 'Spredning',
      gist: 'Varians = snittet av kvadrerte avvik. Standardavvik = $\\sqrt{\\text{varians}}$.',
      body: [
        'Varians: trekk snittet fra hver verdi, kvadrer, og ta snittet. Populasjon deler på $n$, utvalg deler på $n - 1$.',
        'Legger du til et tall på alle verdiene, endres **ikke** spredningen. Ganger du med $k$, blir standardavviket $|k|$ ganger større og variansen $k^2$ ganger større.',
      ],
      everyday: ['To klasser har snitt 4 på prøven. I den ene fikk alle 4, og i den andre fikk halvparten 2 og halvparten 6. Snittet er likt, men spredningen er helt forskjellig. Standardavviket måler den forskjellen.'],
      tpls: ['stat-variance'],
    },
  ],
  formulas: [
    { c: 'sentrum', no: 'Gjennomsnitt', en: 'mean', tex: '\\bar x = \\frac{x_1 + x_2 + \\cdots + x_n}{n}', vars: '$x_i$: verdiene. $n$: antall verdier.', when: 'Gjennomsnitt, og for å finne en manglende verdi (total = snitt · antall).', verify: () => forAll(30, () => { const v = Array.from({ length: rint(1, 10) }, () => rnd(-9, 9)); return close(mean(v) * v.length, v.reduce((a, b) => a + b, 0)); }) },
    { c: 'sentrum', no: 'Vektet snitt', en: 'weighted mean', tex: '\\bar x = \\frac{n_1\\bar x_1 + n_2\\bar x_2}{n_1 + n_2}', vars: '$n_i$: størrelsen på gruppe $i$. $\\bar x_i$: snittet i gruppen.', when: 'Når grupper av ulik størrelse slås sammen, eller deler teller ulikt (karakterer).', verify: () => forAll(30, () => { const a = Array.from({ length: rint(1, 8) }, () => rnd(0, 9)), b = Array.from({ length: rint(1, 8) }, () => rnd(0, 9)); return close(mean([...a, ...b]), (a.length * mean(a) + b.length * mean(b)) / (a.length + b.length)); }) },
    { c: 'sentrum', no: 'Median', en: 'median', tex: '\\text{midterste verdi i sortert rekkefølge}', vars: 'Ved partall antall: snittet av de to midterste.', when: 'Når det er ekstreme verdier, eller oppgaven spør om median.', verify: () => { const v = [3, 1, 4, 1, 5, 9]; const s = [...v].sort((a, b) => a - b); return (s[2] + s[3]) / 2 === 3.5; } },
    { c: 'frekvens', no: 'Snitt fra frekvenstabell', en: 'mean from a frequency table', tex: '\\bar x = \\frac{\\sum x_i f_i}{\\sum f_i}', vars: '$x_i$: verdi. $f_i$: frekvens (antall ganger).', when: 'Når data står i en frekvenstabell.', verify: () => forAll(20, () => { const f = [rint(1, 9), rint(1, 9), rint(1, 9)], x = [1, 2, 3]; const list: number[] = []; x.forEach((v, i) => { for (let k = 0; k < f[i]; k++) list.push(v); }); return close(mean(list), (x[0] * f[0] + x[1] * f[1] + x[2] * f[2]) / (f[0] + f[1] + f[2])); }) },
    { c: 'frekvens', no: 'Relativ frekvens', en: 'relative frequency', tex: '\\text{relativ frekvens} = \\frac{\\text{antall}}{\\text{total}}', vars: 'Betinget: del på gruppens total i stedet for alle.', when: 'Andeler og prosenter fra tabeller.', verify: () => close(40 / 200, 0.2) },
    { c: 'spredning', no: 'Varians', en: 'variance', tex: '\\sigma^2 = \\frac{1}{n}\\sum (x_i - \\bar x)^2', vars: '$\\bar x$: snittet. $n$: antall. (Utvalg: del på $n - 1$.)', when: 'Når oppgaven spør om varians eller standardavvik.', verify: () => forAll(30, () => { const v = Array.from({ length: rint(2, 8) }, () => rnd(-9, 9)); const m = mean(v); return close(mean(v.map((x) => (x - m) ** 2)), mean(v.map((x) => x * x)) - m * m, 1e-8); }) },
    { c: 'spredning', no: 'Standardavvik', en: 'standard deviation', tex: '\\sigma = \\sqrt{\\sigma^2}', vars: '$\\sigma^2$: variansen.', when: 'Spredning i samme enhet som dataene.', verify: () => close(Math.sqrt(16), 4) },
    { c: 'spredning', no: 'Lineær transformasjon', en: 'linear transformation', tex: 'y = kx + c \\Rightarrow \\sigma_y = |k|\\,\\sigma_x', vars: '$k$: faktor. $c$: tillegg (endrer ikke spredningen).', when: 'Når alle verdiene ganges eller får lagt til noe.', verify: () => forAll(30, () => { const v = Array.from({ length: rint(2, 8) }, () => rnd(-9, 9)), k = rnd(-3, 3), c = rnd(-5, 5); const sd = (a: number[]) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); }; return close(sd(v.map((x) => k * x + c)), Math.abs(k) * sd(v), 1e-8); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'stat-mean-missing', lvl: 1, method: 'Sum delt på antall.' },
    { level: 'Middels', tpl: 'stat-freq-table', lvl: 2, method: 'Gang hver verdi med frekvensen, summer, og del på antall observasjoner.' },
    { level: 'Testnivå', tpl: 'stat-rel-freq', lvl: 3, method: 'Betingelsen bestemmer nevneren: gruppens total.' },
  ],
  traps: [
    { c: 'sentrum', title: 'Usortert median', text: 'Sorter **alltid** før du finner medianen.' },
    { c: 'sentrum', title: 'Snitt av snitt', text: 'Gruppene må vektes etter størrelse.' },
    { c: 'frekvens', title: 'Del på antall kategorier', text: 'I en frekvenstabell deler du på totalt antall observasjoner.' },
    { c: 'spredning', title: 'Utvalg vs populasjon', text: 'Varians for populasjon deler på $n$, for utvalg på $n - 1$. Les spørsmålet.' },
    { c: 'spredning', title: 'Tillegg endrer ikke spredning', text: '$+10$ på alle verdiene flytter snittet, men standardavviket er det samme.' },
  ],
  speed: [
    { title: 'Totalen er nøkkelen', text: 'Snitt · antall = total. Nesten alle oppgaver med manglende verdi løses slik.' },
    { title: 'Overslag', text: 'Et vektet snitt ligger nærmest den største gruppens snitt. Det utelukker ofte flere alternativer.' },
  ],
  check: ['stat-mean-missing', 'stat-median', 'stat-variance', 'stat-freq-table', 'stat-rel-freq'],
};

export const lesson12: Lesson = {
  id: 'l12',
  n: 12,
  title: 'Plangeometri',
  intro: 'Plangeometri handler om **lengder, vinkler og areal** i flate figurer. De fleste oppgavene løses med få verktøy: vinkelsummen i trekanten, Pytagoras, arealformler og formlikhet.',
  concepts: [
    {
      id: 'vinkler',
      title: 'Vinkler',
      gist: 'Trekant: $180^\\circ$. $n$-kant: $(n - 2)\\cdot 180^\\circ$. Ytre vinkler: $360^\\circ$ til sammen.',
      body: ['En $n$-kant kan deles i $n - 2$ trekanter fra ett hjørne. I en likebeint trekant er vinklene ved grunnlinja like.'],
      everyday: ['Gå rundt kvartalet: ved hvert hjørne snur du litt. Når du er tilbake der du startet, har du snudd én hel runde, $360^\\circ$. Derfor summerer de ytre vinklene til $360^\\circ$.'],
      tpls: ['geo-polygon-angles', 'geo-isosceles'],
    },
    {
      id: 'pytagoras',
      title: 'Pytagoras',
      gist: '$a^2 + b^2 = c^2$ i en rettvinklet trekant ($c$ er hypotenusen).',
      body: ['Hypotenusen er den lengste siden, motsatt den rette vinkelen. Brukes til å finne høyder, diagonaler og avstander. Kjenn trippelene $3$-$4$-$5$, $5$-$12$-$13$ og $8$-$15$-$17$.'],
      everyday: ['En stige som er 5 m lang, står 3 m fra veggen. Hvor høyt når den? $\\sqrt{5^2 - 3^2} = 4$ m.'],
      tpls: ['geo-pythagoras'],
    },
    {
      id: 'areal',
      title: 'Arealformler',
      gist: 'Trekant $\\frac{gh}{2}$, trapes $\\frac{a + b}{2}h$, rombe $\\frac{d_1d_2}{2}$, sirkel $\\pi r^2$.',
      body: [
        'Høyden står alltid **vinkelrett** på grunnlinja, ikke langs den skrå siden. Finn den med Pytagoras.',
        'Sektor: andel $\\frac{\\theta}{360^\\circ}$ av hele sirkelen. Innskrevne figurer: finn sammenhengen (diagonal = diameter, side = diameter).',
      ],
      everyday: ['Et trapesformet bed er like stort som et rektangel med bredde lik gjennomsnittet av de to parallelle sidene. Klipp av den ene trekanten og flytt den, så ser du det.'],
      tpls: ['geo-trapezoid', 'geo-rhombus', 'geo-sector', 'geo-inscribed'],
    },
    {
      id: 'formlikhet',
      title: 'Formlikhet',
      gist: 'Lengder $\\times k$, areal $\\times k^2$.',
      body: ['Formlike figurer er forstørrelser. Alle lengder (sider, omkrets, høyder) ganges med $k$. Areal ganges med $k^2$, fordi både lengde og bredde ganges med $k$.'],
      everyday: ['Et bilde som forstørres til dobbel bredde og høyde, får fire ganger så stort areal. Det trengs fire ganger så mye blekk, ikke to.'],
      tpls: ['geo-similar'],
    },
  ],
  formulas: [
    { c: 'vinkler', no: 'Vinkelsum', en: 'angle sum', tex: '\\text{trekant: } 180^\\circ,\\quad n\\text{-kant: } (n - 2)\\cdot 180^\\circ', vars: '$n$: antall sider.', when: 'Når en vinkel mangler, eller ved regulære mangekanter.', verify: () => forAll(20, () => { const n = rint(3, 20); const ext = 360 / n; return close(n * (180 - ext), (n - 2) * 180); }) },
    { c: 'pytagoras', no: 'Pytagoras', en: 'Pythagorean theorem', tex: 'a^2 + b^2 = c^2', vars: '$a, b$: katetene. $c$: hypotenusen.', when: 'Bare i rettvinklede trekanter.', verify: () => forAll(30, () => { const a = rnd(0.5, 9), b = rnd(0.5, 9); return close(Math.hypot(a, b) ** 2, a * a + b * b, 1e-8); }) },
    { c: 'areal', no: 'Trekant', en: 'triangle area', tex: 'A = \\frac{g\\cdot h}{2}', vars: '$g$: grunnlinje. $h$: høyden vinkelrett på grunnlinja.', when: 'Areal av en trekant.', verify: () => forAll(30, () => { const g = rnd(1, 9), h = rnd(1, 9), s = rnd(-3, 9); const pts = [[0, 0], [g, 0], [s, h]]; const A = Math.abs(pts[0][0] * (pts[1][1] - pts[2][1]) + pts[1][0] * (pts[2][1] - pts[0][1]) + pts[2][0] * (pts[0][1] - pts[1][1])) / 2; return close(A, (g * h) / 2); }) },
    { c: 'areal', no: 'Trapes', en: 'trapezoid area', tex: 'A = \\frac{a + b}{2}\\cdot h', vars: '$a, b$: de parallelle sidene. $h$: høyden.', when: 'Areal av trapes.', verify: () => forAll(30, () => { const a = rnd(1, 9), b = rnd(1, 9), h = rnd(1, 9); return close((a * h) / 2 + (b * h) / 2, ((a + b) / 2) * h); }) },
    { c: 'areal', no: 'Rombe', en: 'rhombus area', tex: 'A = \\frac{d_1\\cdot d_2}{2}', vars: '$d_1, d_2$: diagonalene.', when: 'Areal av rombe (eller annen firkant med vinkelrette diagonaler).', verify: () => forAll(30, () => { const p = rnd(1, 9), q = rnd(1, 9); return close(4 * ((p * q) / 2), (2 * p * 2 * q) / 2); }) },
    { c: 'areal', no: 'Sirkel og sektor', en: 'circle & sector', tex: 'A = \\pi r^2,\\quad O = 2\\pi r,\\quad A_{\\text{sektor}} = \\frac{\\theta}{360^\\circ}\\pi r^2', vars: '$r$: radius. $\\theta$: sentralvinkelen.', when: 'Sirkler, sektorer, buelengder.', verify: () => forAll(30, () => { const r = rnd(0.5, 9), th = rnd(1, 359); return close(0.5 * r * r * th * D2R, (th / 360) * Math.PI * r * r); }) },
    { c: 'formlikhet', no: 'Formlikhet', en: 'similar figures', tex: '\\text{lengde} \\times k,\\quad \\text{areal} \\times k^2', vars: '$k$: lengdeforholdet.', when: 'Forstørrede eller forminskede figurer.', verify: () => forAll(30, () => { const k = rnd(0.2, 5), r = rnd(0.5, 5); return close(Math.PI * (k * r) ** 2, k * k * Math.PI * r * r); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'geo-pythagoras', lvl: 1, method: '$c^2 = a^2 + b^2$, og ta roten.' },
    { level: 'Middels', tpl: 'geo-similar', lvl: 2, method: 'Arealforhold $= k^2$.' },
    { level: 'Testnivå', tpl: 'geo-trapezoid', lvl: 2, method: 'Finn høyden med Pytagoras først.' },
  ],
  traps: [
    { c: 'areal', title: 'Skrå side som høyde', text: 'Høyden står vinkelrett på grunnlinja. Den skrå siden er lengre.' },
    { c: 'areal', title: 'Radius vs diameter', text: 'Les nøye: står det radius eller diameter?' },
    { c: 'formlikhet', title: 'Areal skaleres med $k^2$', text: 'Dobbel side gir firedobbelt areal.' },
    { c: 'vinkler', title: 'Indre vs ytre vinkel', text: 'Ytre $= 180^\\circ -$ indre.' },
  ],
  speed: [
    { title: 'Kjenn trippelene', text: '$3$-$4$-$5$ og multipler dukker opp hele tiden.' },
    { title: 'Tegn alltid figur', text: 'En rask skisse avslører høyder og rette vinkler.' },
    { title: 'Behold $\\pi$', text: 'Svarene står ofte med $\\pi$. Ikke gang det ut.' },
  ],
  check: ['geo-pythagoras', 'geo-sector', 'geo-polygon-angles', 'geo-rhombus', 'geo-similar'],
};

export const lesson13: Lesson = {
  id: 'l13',
  n: 13,
  title: 'Trigonometri',
  intro: 'Trigonometri kobler **vinkler og lengder**. Start i den rettvinklede trekanten (SOH-CAH-TOA), og gå så videre til enhetssirkelen, som gir sin og cos for alle vinkler.',
  concepts: [
    {
      id: 'trekant',
      title: 'Rettvinklet trekant',
      gist: 'SOH-CAH-TOA: sin = mot/hyp, cos = hos/hyp, tan = mot/hos.',
      body: [
        'Fra en vinkel $v$: **motstående** katet er den som ikke berører vinkelen, og **hosliggende** er den som gjør det.',
        'Eksakte verdier: $\\sin 30^\\circ = \\frac12$, $\\sin 45^\\circ = \\frac{\\sqrt2}{2}$, $\\sin 60^\\circ = \\frac{\\sqrt3}{2}$, og omvendt for $\\cos$.',
      ],
      everyday: ['En rampe stiger 1 m over 2 m vannrett. Stigningen (tan) er $\\frac12$. Trigonometri er bare forholdet mellom sidene, uansett hvor stor trekanten er.'],
      tpls: ['trig-right-triangle', 'trig-exact'],
    },
    {
      id: 'sirkel',
      title: 'Enhetssirkelen',
      gist: '$\\cos v$ = $x$-koordinat, $\\sin v$ = $y$-koordinat på sirkelen med radius 1.',
      body: [
        'Fortegnet følger kvadranten: i 2. kvadrant er $\\sin > 0$ og $\\cos < 0$, osv. $\\sin^2 v + \\cos^2 v = 1$ (Pytagoras).',
        'Radianer: $180^\\circ = \\pi$. $90^\\circ = \\frac\\pi2$, $60^\\circ = \\frac\\pi3$, $45^\\circ = \\frac\\pi4$, $30^\\circ = \\frac\\pi6$.',
      ],
      everyday: ['Et pariserhjul med radius 1: vinkelen sier hvor langt rundt du har kjørt. $\\sin$ er hvor høyt du er over sentrum, og $\\cos$ er hvor langt til høyre du er.'],
      tpls: ['trig-quadrant', 'trig-inverse'],
    },
    {
      id: 'likninger',
      title: 'Likninger og identiteter',
      gist: '$\\sin x = a$ har to løsninger per runde: $x_0$ og $\\pi - x_0$.',
      body: [
        '$\\cos x = a$: $x_0$ og $2\\pi - x_0$. $\\tan x = a$: $x_0$ og $x_0 + \\pi$.',
        'Identiteter: $\\sin^2 + \\cos^2 = 1$, $\\tan = \\frac{\\sin}{\\cos}$, $\\sin 2x = 2\\sin x\\cos x$. Sjekk ved å sette inn $x = \\frac\\pi4$.',
      ],
      everyday: ['På pariserhjulet er du i en bestemt høyde **to** ganger per runde, én gang på vei opp og én på vei ned. Derfor har $\\sin x = a$ to løsninger.'],
      tpls: ['trig-equation', 'trig-identity'],
    },
    {
      id: 'grafer',
      title: 'Grafer og cosinussetningen',
      gist: '$A\\sin(kx) + c$: amplitude $|A|$, periode $\\frac{2\\pi}{k}$, midtlinje $c$.',
      body: [
        'Maks $= c + |A|$, min $= c - |A|$. Større $k$ betyr kortere periode.',
        'Cosinussetningen generaliserer Pytagoras: $c^2 = a^2 + b^2 - 2ab\\cos C$.',
      ],
      everyday: ['Tidevannet går opp og ned som en sinuskurve. Amplituden er hvor høyt det stiger, perioden er tiden mellom to flo, og midtlinja er gjennomsnittlig vannstand.'],
      tpls: ['trig-period-max', 'trig-law-cosines'],
    },
  ],
  formulas: [
    { c: 'trekant', no: 'SOH-CAH-TOA', en: 'trig ratios', tex: '\\sin v = \\frac{\\text{mot}}{\\text{hyp}},\\ \\cos v = \\frac{\\text{hos}}{\\text{hyp}},\\ \\tan v = \\frac{\\text{mot}}{\\text{hos}}', vars: 'mot: motstående katet. hos: hosliggende katet. hyp: hypotenus.', when: 'Rettvinklede trekanter: høyder, avstander, vinkler.', verify: () => forAll(30, () => { const a = rnd(0.5, 9), b = rnd(0.5, 9), c = Math.hypot(a, b), v = Math.atan2(a, b); return close(Math.sin(v), a / c) && close(Math.cos(v), b / c) && close(Math.tan(v), a / b); }) },
    { c: 'trekant', no: 'Eksakte verdier', en: 'exact values', tex: '\\sin 30^\\circ = \\tfrac12,\\ \\sin 45^\\circ = \\tfrac{\\sqrt2}{2},\\ \\sin 60^\\circ = \\tfrac{\\sqrt3}{2}', vars: '$\\cos$ har de samme verdiene i motsatt rekkefølge.', when: 'Alltid på testen. Det er ingen kalkulator.', verify: () => close(Math.sin(30 * D2R), 0.5) && close(Math.sin(45 * D2R), Math.SQRT2 / 2) && close(Math.sin(60 * D2R), Math.sqrt(3) / 2) && close(Math.cos(60 * D2R), 0.5) },
    { c: 'sirkel', no: 'Enhetsformelen', en: 'Pythagorean identity', tex: '\\sin^2 v + \\cos^2 v = 1', vars: '$v$: hvilken som helst vinkel.', when: 'For å finne $\\cos$ når $\\sin$ er kjent (eller omvendt).', verify: () => id1((v) => Math.sin(v) ** 2 + Math.cos(v) ** 2, () => 1, -10, 10) },
    { c: 'sirkel', no: 'Radianer', en: 'radians', tex: '180^\\circ = \\pi \\text{ rad}', vars: 'Gang med $\\frac{\\pi}{180}$ for å gå fra grader til radianer.', when: 'Når vinkler er gitt med $\\pi$.', verify: () => close(180 * D2R, Math.PI) },
    { c: 'likninger', no: 'Løsninger', en: 'general solutions', tex: '\\sin x = a: x_0,\\ \\pi - x_0;\\quad \\cos x = a: \\pm x_0;\\quad \\tan x = a: x_0 + k\\pi', vars: '$x_0$: hovedløsningen.', when: 'Trigonometriske likninger. Legg til $2\\pi$ for å holde deg i intervallet.', verify: () => forAll(30, () => { const x0 = rnd(-1.5, 1.5); return close(Math.sin(Math.PI - x0), Math.sin(x0)) && close(Math.cos(-x0), Math.cos(x0)) && close(Math.tan(x0 + Math.PI), Math.tan(x0), 1e-8); }) },
    { c: 'likninger', no: 'Dobbel vinkel', en: 'double angle', tex: '\\sin 2x = 2\\sin x\\cos x,\\quad \\cos 2x = \\cos^2 x - \\sin^2 x', vars: '$x$: hvilken som helst vinkel.', when: 'Når $2x$ og $x$ blandes.', verify: () => id1((x) => Math.sin(2 * x), (x) => 2 * Math.sin(x) * Math.cos(x)) && id1((x) => Math.cos(2 * x), (x) => Math.cos(x) ** 2 - Math.sin(x) ** 2) },
    { c: 'grafer', no: 'Periode og amplitude', en: 'period & amplitude', tex: 'y = A\\sin(kx) + c:\\ T = \\frac{2\\pi}{|k|},\\ \\max = c + |A|', vars: '$A$: amplitude. $k$: frekvens. $c$: midtlinje.', when: 'Spørsmål om graf, maks/min og periode.', verify: () => forAll(30, () => { const A = rnd(-5, 5), k = rnd(0.5, 4), c = rnd(-3, 3), x = rnd(-5, 5); const f = (t: number) => A * Math.sin(k * t) + c; return close(f(x + (2 * Math.PI) / k), f(x), 1e-8); }) },
    { c: 'grafer', no: 'Cosinussetningen', en: 'law of cosines', tex: 'c^2 = a^2 + b^2 - 2ab\\cos C', vars: '$C$: vinkelen mellom sidene $a$ og $b$. $c$: siden motsatt $C$.', when: 'Trekanter som **ikke** er rettvinklede, når to sider og vinkelen mellom dem er kjent.', verify: () => forAll(30, () => { const a = rnd(1, 9), b = rnd(1, 9), C = rnd(0.1, 3); const P = [a, 0], Q = [b * Math.cos(C), b * Math.sin(C)]; return close(Math.hypot(P[0] - Q[0], P[1] - Q[1]) ** 2, a * a + b * b - 2 * a * b * Math.cos(C), 1e-8); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'trig-right-triangle', lvl: 1, method: 'Velg riktig forhold med SOH-CAH-TOA.' },
    { level: 'Middels', tpl: 'trig-quadrant', lvl: 2, method: 'Pytagoras gir størrelsen, og kvadranten gir fortegnet.' },
    { level: 'Testnivå', tpl: 'trig-equation', lvl: 2, method: 'Finn hovedløsningen og bruk symmetrien.' },
  ],
  traps: [
    { c: 'trekant', title: 'Byttet sin og cos', text: '$\\sin 30^\\circ = \\frac12$, men $\\cos 30^\\circ = \\frac{\\sqrt3}{2}$.' },
    { c: 'sirkel', title: 'Glemt fortegn', text: 'I 2., 3. og 4. kvadrant er minst én av sin og cos negativ.' },
    { c: 'likninger', title: 'Bare én løsning', text: '$\\sin x = \\frac12$ har **to** løsninger i $[0, 2\\pi)$.' },
    { c: 'grafer', title: 'Periode', text: 'Større $k$ gir **kortere** periode: $\\frac{2\\pi}{k}$.' },
    { c: 'sirkel', title: 'Inverse har hovedverdi', text: '$\\arcsin$ gir en vinkel i $[-\\frac\\pi2, \\frac\\pi2]$, og $\\arccos$ i $[0, \\pi]$.' },
  ],
  speed: [
    { title: 'Tegn enhetssirkelen', text: 'Ti sekunder med skisse gir både fortegn og symmetri.' },
    { title: 'Sett inn $\\frac\\pi4$', text: 'Ved identiteter: sett inn en enkel vinkel i oppgaven og i alternativene.' },
    { title: 'Kjenn tabellen', text: 'Lær sin, cos og tan for $0, 30, 45, 60, 90$ grader utenat.' },
  ],
  check: ['trig-right-triangle', 'trig-exact', 'trig-quadrant', 'trig-equation', 'trig-period-max'],
};
