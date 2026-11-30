import type { Lesson } from './types';
import { close, forAll, rint, rnd } from './verify';

export const lesson3: Lesson = {
  id: 'l3',
  n: 3,
  title: 'Likninger av 1. og 2. grad',
  intro: 'En likning er en vekt i balanse: gjør du det samme på begge sider, holder likheten. Ved andregradslikninger bruker du at **et produkt er null bare hvis en faktor er null**.',
  concepts: [
    {
      id: 'lineaer',
      title: 'Førstegradslikninger',
      gist: 'Gang ut, samle $x$ på én side, del på koeffisienten.',
      body: [
        'Gang ut parenteser: et minus foran gjelder **alle** leddene inni, $-(x - 3) = -x + 3$.',
        'Flytt et ledd over likhetstegnet ved å skifte fortegn. Det er det samme som å trekke det fra på begge sider. Del til slutt på tallet foran $x$.',
        'Tekstoppgaver som «break-even» blir lineære: inntekt $= px$, kostnad $= F + cx$. Sett dem like.',
      ],
      tpls: ['eq-linear', 'word-break-even'],
    },
    {
      id: 'andregrad',
      title: 'Andregradslikninger',
      gist: 'Faktoriser (sum og produkt) eller bruk abc-formelen.',
      body: [
        '$ax^2 + bx + c = 0$. Går det å faktorisere, er det raskest: $x^2 - 5x + 6 = (x - 2)(x - 3) = 0$ gir $x = 2$ eller $x = 3$ (nullproduktregelen).',
        'Mangler konstantleddet, faktoriserer du ut $x$: $x^2 - 3x = x(x - 3)$. **Ikke del på $x$**, for da mister du løsningen $x = 0$.',
        'abc-formelen kommer fra å fullføre kvadratet. Den virker alltid: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$.',
        'Er én løsning kjent, setter du den inn i likningen. Da kan du finne en ukjent parameter.',
      ],
      tpls: ['eq-quadratic', 'alg-param-root'],
    },
    {
      id: 'diskriminant',
      title: 'Diskriminanten',
      gist: '$D = b^2 - 4ac$ forteller hvor mange løsninger det er.',
      body: [
        '$D > 0$: to løsninger. $D = 0$: én (dobbel) løsning. $D < 0$: ingen reelle løsninger, fordi du ikke kan ta kvadratroten av et negativt tall.',
        'Typisk spørsmål: «for hvilken $k$ har likningen nøyaktig én løsning?» Sett $D = 0$ og løs. Svaret blir ofte $k = \\pm$ noe.',
      ],
      tpls: ['eq-discriminant'],
    },
    {
      id: 'rotlikning',
      title: 'Rotlikninger og falske løsninger',
      gist: 'Kvadrering kan lage løsninger som ikke virker. Sett alltid prøve.',
      body: [
        'Fra $\\sqrt{x + 1} = x - 1$ kvadrerer du og får $x + 1 = (x - 1)^2$. Men kvadreringen slår sammen tilfellene $=$ og $= -$, og derfor kan en løsning være falsk.',
        'Regel: høyresiden må være $\\ge 0$. Sett hver løsning inn i den **opprinnelige** likningen.',
      ],
      tpls: ['eq-irrational'],
    },
    {
      id: 'tekst',
      title: 'Fra tekst til likning',
      gist: 'Gi den ukjente et navn, og oversett hver setning til et uttrykk.',
      body: ['Alder: «mor er nå 3 ganger så gammel som sønnen» blir $M = 3x$. «Om 5 år er hun dobbelt så gammel» blir $3x + 5 = 2(x + 5)$. Husk at **begge** blir 5 år eldre.'],
      tpls: ['word-ages'],
    },
  ],
  formulas: [
    { c: 'andregrad', no: 'abc-formelen', en: 'quadratic formula', tex: 'ax^2 + bx + c = 0 \\iff x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', verify: () => forAll(100, () => { const a = rnd(0.5, 5) * (Math.random() < 0.5 ? -1 : 1), b = rnd(-10, 10), c = rnd(-10, 10); const D = b * b - 4 * a * c; if (D < 0) return true; return [1, -1].every((s) => { const x = (-b + s * Math.sqrt(D)) / (2 * a); return close(a * x * x + b * x + c, 0, 1e-7); }); }) },
    { c: 'diskriminant', no: 'Diskriminant', en: 'discriminant', tex: 'D = b^2 - 4ac:\\; D > 0 \\Rightarrow 2,\\; D = 0 \\Rightarrow 1,\\; D < 0 \\Rightarrow 0 \\text{ løsninger}', verify: () => forAll(200, () => {
      // a > 0: the parabola's minimum value is -D/(4a); its sign decides the number of zeros
      const a = rint(1, 3), b = rint(-8, 8), c = rint(-8, 8);
      const D = b * b - 4 * a * c;
      let min = Infinity;
      for (let x = -20; x <= 20; x += 0.001) min = Math.min(min, a * x * x + b * x + c);
      const exact = -D / (4 * a);
      const zeros = exact < 0 ? 2 : exact === 0 ? 1 : 0;
      return close(min, exact, 1e-4) && (D > 0 ? zeros === 2 : D === 0 ? zeros === 1 : zeros === 0);
    }) },
    { c: 'andregrad', no: 'Nullproduktregelen', en: 'zero product property', tex: 'A\\cdot B = 0 \\iff A = 0 \\text{ eller } B = 0', verify: () => forAll(50, () => { const a = rnd(-5, 5), b = rnd(-5, 5); return (a * b === 0) === (a === 0 || b === 0) && 0 * b === 0; }) },
    { c: 'andregrad', no: 'Summen og produktet av røttene', en: "Vieta's formulas", tex: 'x_1 + x_2 = -\\frac{b}{a},\\quad x_1 x_2 = \\frac{c}{a}', verify: () => forAll(50, () => { const a = rnd(0.5, 4), r1 = rnd(-9, 9), r2 = rnd(-9, 9); const b = -a * (r1 + r2), c = a * r1 * r2; return close(r1 + r2, -b / a) && close(r1 * r2, c / a); }) },
    { c: 'andregrad', no: 'Faktorisert form', en: 'factored form', tex: 'ax^2 + bx + c = a(x - x_1)(x - x_2)', verify: () => forAll(50, () => { const a = rnd(-4, 4), r1 = rnd(-9, 9), r2 = rnd(-9, 9), x = rnd(-9, 9); return close(a * x * x - a * (r1 + r2) * x + a * r1 * r2, a * (x - r1) * (x - r2)); }) },
    { c: 'rotlikning', no: 'Rotlikning', en: 'radical equation', tex: '\\sqrt{f(x)} = g(x) \\iff f(x) = g(x)^2 \\text{ og } g(x) \\ge 0', verify: () => forAll(100, () => { const g = rnd(-8, 8), f = g * g; /* squaring gives f = g², but √f = g only holds when g ≥ 0 */ return close(Math.sqrt(f), g) === (g >= 0); }) },
    { c: 'lineaer', no: 'Løsning av lineær likning', en: 'linear equation', tex: 'ax + b = cx + d \\iff x = \\frac{d - b}{a - c}\\quad (a \\neq c)', verify: () => forAll(50, () => { const a = rnd(-9, 9), b = rnd(-9, 9), c = rnd(-9, 9), d = rnd(-9, 9); if (Math.abs(a - c) < 0.1) return true; const x = (d - b) / (a - c); return close(a * x + b, c * x + d, 1e-8); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'eq-linear', method: 'Gang ut parentesen, samle $x$-ledd til venstre og tall til høyre.' },
    { level: 'Middels', tpl: 'eq-quadratic', method: 'Del på ledende koeffisient, finn to tall med riktig sum og produkt.' },
    { level: 'Testnivå', tpl: 'eq-irrational', method: 'Kvadrer, løs andregradslikningen, og **sjekk** hver løsning i den opprinnelige likningen.' },
  ],
  traps: [
    { c: 'andregrad', title: 'Å dele på $x$', text: 'Fra $x^2 = 3x$ får du $x = 3$ hvis du deler på $x$, men du mister $x = 0$. Faktoriser i stedet.' },
    { c: 'andregrad', title: 'Glemt $\\pm$', text: '$x^2 = 9$ har to løsninger, $x = \\pm 3$.' },
    { c: 'lineaer', title: 'Minus foran parentes', text: '$5 - (x - 2) = 5 - x + 2$. Fortegnet skifter på **alle** leddene inni.' },
    { c: 'rotlikning', title: 'Falske løsninger', text: 'Ved rotlikninger er «begge røttene av andregradslikningen» nesten alltid et feilsvar.' },
    { c: 'diskriminant', title: 'Glemt den negative', text: '$k^2 = 36$ gir $k = \\pm 6$. Alternativet med bare $k = 6$ er et feilsvar.' },
  ],
  speed: [
    { title: 'Sett inn alternativene', text: 'Ved «løs likningen» går det ofte raskere å sette hvert alternativ inn i likningen enn å løse den. Start med det enkleste tallet.' },
    { title: 'Sum og produkt', text: 'For $x^2 + bx + c = 0$ må løsningene ha sum $-b$ og produkt $c$. Sjekk alternativene mot det.' },
    { title: 'Utelukk på fortegn', text: 'Er alle koeffisientene positive, kan ingen positiv $x$ være løsning av $ax^2 + bx + c = 0$.' },
  ],
  check: ['eq-linear', 'eq-quadratic', 'eq-discriminant', 'alg-param-root', 'word-ages'],
};

export const lesson4: Lesson = {
  id: 'l4',
  n: 4,
  title: 'Ulikheter, likningssystemer og absoluttverdi',
  intro: 'Ulikheter løses nesten som likninger, men du må passe på **fortegn**. Absoluttverdi er **avstand**, og et likningssystem er to linjer som krysser.',
  concepts: [
    {
      id: 'ulikheter',
      title: 'Ulikheter og fortegnslinje',
      gist: 'Ganger eller deler du med et negativt tall, snur ulikheten.',
      body: [
        'Hvorfor: $2 < 3$, men $-2 > -3$. Ganging med et negativt tall speiler tallinja.',
        'Andregradsulikhet: finn nullpunktene, og bruk at parabelen $x^2 + \\ldots$ er **negativ mellom** og **positiv utenfor** nullpunktene. Står det $-x^2$, ganger du først med $-1$ og snur tegnet.',
        '$\\le$ og $\\ge$ tar med endepunktene. $<$ og $>$ gjør det ikke.',
      ],
      tpls: ['eq-quad-ineq'],
    },
    {
      id: 'brokulikhet',
      title: 'Brøkulikheter',
      gist: 'Lag fortegnslinje for teller og nevner. Nevneren kan aldri være $0$.',
      body: [
        'Du kan **ikke** gange med nevneren, fordi du ikke vet om den er positiv eller negativ.',
        'Lag en fortegnslinje: nullpunktet til telleren og nullpunktet til nevneren deler tallinja i intervaller. Sjekk fortegnet i hvert intervall.',
        'Nullpunktet til nevneren er **alltid** åpent, også ved $\\ge$ og $\\le$.',
      ],
      tpls: ['eq-rational-ineq'],
    },
    {
      id: 'system',
      title: 'Likningssystemer',
      gist: 'Eliminer én variabel med addisjon eller innsetting.',
      body: [
        'Addisjonsmetoden: gang likningene slik at koeffisienten foran $y$ blir motsatt, og legg dem sammen. Da forsvinner $y$.',
        'Geometrisk er løsningen skjæringspunktet mellom to linjer. Parallelle linjer gir ingen løsning.',
        'Spør oppgaven om $x + y$, kan det noen ganger være raskest å bare legge sammen likningene.',
      ],
      tpls: ['eq-system'],
    },
    {
      id: 'absoluttverdi',
      title: 'Absoluttverdi',
      gist: '$|x - a|$ er avstanden mellom $x$ og $a$ på tallinja.',
      body: [
        '$|x - a| < b$ betyr «nærmere $a$ enn $b$»: $a - b < x < a + b$. $|x - a| > b$ betyr «lenger unna»: utenfor intervallet.',
        '$|f(x)| = c$ med $c > 0$ gir to tilfeller: $f(x) = c$ eller $f(x) = -c$. Er $c < 0$, finnes det **ingen** løsning, fordi en avstand aldri er negativ.',
        'Merk at $|x + 3| = |x - (-3)|$ er avstanden til $-3$.',
      ],
      tpls: ['eq-abs', 'eq-abs-ineq'],
    },
  ],
  formulas: [
    { c: 'ulikheter', no: 'Gange med negativt tall', en: 'multiplying by a negative flips the inequality', tex: 'a < b,\\; k < 0 \\Rightarrow ka > kb', verify: () => forAll(100, () => { const a = rnd(-9, 9), b = a + rnd(0.01, 9), k = -rnd(0.01, 9); return k * a > k * b; }) },
    { c: 'ulikheter', no: 'Andregradsulikhet', en: 'quadratic inequality', tex: '(x - x_1)(x - x_2) < 0 \\iff x_1 < x < x_2', verify: () => forAll(200, () => { const x1 = rnd(-9, 9), x2 = x1 + rnd(0.1, 9), x = rnd(-20, 20); return ((x - x1) * (x - x2) < 0) === (x > x1 && x < x2); }) },
    { c: 'absoluttverdi', no: 'Absoluttverdi', en: 'absolute value', tex: '|x| = \\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}', verify: () => forAll(100, () => { const x = rnd(-9, 9); return Math.abs(x) === (x >= 0 ? x : -x); }) },
    { c: 'absoluttverdi', no: 'Avstand mindre enn', en: 'distance less than', tex: '|x - a| < b \\iff a - b < x < a + b', verify: () => forAll(300, () => { const a = rnd(-9, 9), b = rnd(0.1, 9), x = rnd(-25, 25); return (Math.abs(x - a) < b) === (x > a - b && x < a + b); }) },
    { c: 'absoluttverdi', no: 'Avstand større enn', en: 'distance greater than', tex: '|x - a| > b \\iff x < a - b \\text{ eller } x > a + b', verify: () => forAll(300, () => { const a = rnd(-9, 9), b = rnd(0.1, 9), x = rnd(-25, 25); return (Math.abs(x - a) > b) === (x < a - b || x > a + b); }) },
    { c: 'absoluttverdi', no: 'Absoluttverdilikning', en: 'absolute value equation', tex: '|f(x)| = c\\; (c \\ge 0) \\iff f(x) = c \\text{ eller } f(x) = -c', verify: () => forAll(100, () => { const f = rnd(-9, 9), c = Math.abs(f); return close(Math.abs(f), c) && (close(f, c) || close(f, -c)); }) },
    { c: 'brokulikhet', no: 'Fortegn til en brøk', en: 'sign of a quotient', tex: '\\frac{A}{B} > 0 \\iff A, B \\text{ har samme fortegn},\\; B \\neq 0', verify: () => forAll(200, () => { const A = rnd(-9, 9), B = rnd(-9, 9); return (A / B > 0) === (A * B > 0); }) },
    { c: 'system', no: 'Entydig løsning', en: 'unique solution (2×2 system)', tex: '\\begin{cases} a_1x + b_1y = c_1 \\\\ a_2x + b_2y = c_2 \\end{cases},\\; a_1b_2 - a_2b_1 \\neq 0', verify: () => forAll(100, () => { const [a1, b1, a2, b2] = [rint(-5, 5), rint(-5, 5), rint(-5, 5), rint(-5, 5)]; const det = a1 * b2 - a2 * b1; if (det === 0) return true; const x0 = rnd(-5, 5), y0 = rnd(-5, 5); const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0; return close((c1 * b2 - b1 * c2) / det, x0, 1e-8) && close((a1 * c2 - a2 * c1) / det, y0, 1e-8); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'eq-system', method: 'Eliminer én variabel med addisjonsmetoden, finn den andre ved innsetting, og regn så ut det oppgaven spør om.' },
    { level: 'Middels', tpl: 'eq-abs-ineq', method: 'Tolk som avstand til sentrum $a$, og gå $b$ til hver side.' },
    { level: 'Testnivå', tpl: 'eq-rational-ineq', method: 'Fortegnslinje for teller og nevner. Ta med nullpunktet til telleren ved $\\ge$/$\\le$, men aldri nullpunktet til nevneren.' },
  ],
  traps: [
    { c: 'ulikheter', title: 'Glemt å snu', text: '$-2x < 6 \\Rightarrow x > -3$. Det er den vanligste feilen på ulikheter.' },
    { c: 'brokulikhet', title: 'Gange med nevneren', text: '$\\frac{x - 1}{x - 4} \\ge 0$: ganger du med $x - 4$, mister du informasjon om fortegnet. Bruk fortegnslinje.' },
    { c: 'brokulikhet', title: 'Nullpunktet til nevneren', text: 'Alternativer med $\\le 4$ når nevneren er $x - 4$, er alltid feil. Brøken er ikke definert der.' },
    { c: 'ulikheter', title: 'Strengt eller ikke', text: 'Alternativene skiller seg ofte bare på $<$ og $\\le$. Sjekk endepunktet ved å sette det inn.' },
    { c: 'absoluttverdi', title: 'Negativ høyreside', text: '$|x - 2| = -3$ har ingen løsning, og $|x| > -1$ gjelder for **alle** $x$.' },
  ],
  speed: [
    { title: 'Test ett tall i alternativene', text: 'Velg et tall (gjerne $0$ eller et endepunkt), sjekk om det oppfyller ulikheten, og stryk alternativene som tar det med eller utelater det feil.' },
    { title: 'Endepunktsjekk', text: 'Sett inn endepunktet: er uttrykket $0$, skal det med ved $\\le$/$\\ge$. Er det udefinert, skal det aldri med.' },
    { title: 'Spør oppgaven om $x + y$?', text: 'Legg sammen eller trekk fra likningene direkte. Noen ganger får du svaret uten å finne $x$ og $y$.' },
  ],
  check: ['eq-quad-ineq', 'eq-abs', 'eq-abs-ineq', 'eq-system', 'eq-rational-ineq'],
};
