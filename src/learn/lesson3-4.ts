import type { Lesson } from './types';
import { close, forAll, rint, rnd } from './verify';

export const lesson3: Lesson = {
  id: 'l3',
  n: 3,
  title: 'Likninger av 1. og 2. grad',
  intro: 'En likning er en **vekt i balanse**: begge sider veier like mye. Gjør du det samme på begge sider, holder balansen. Målet er å få $x$ alene.',
  concepts: [
    {
      id: 'lineaer',
      title: 'Førstegradslikninger',
      gist: 'Gang ut parenteser, samle $x$ på én side, og del på tallet foran $x$.',
      body: [
        'Gang ut parenteser først. Et minus foran gjelder **alle** leddene inni: $-(x - 3) = -x + 3$.',
        'Å «flytte over og skifte fortegn» er bare en snarvei for å trekke fra eller legge til det samme på begge sider.',
        'Tekstoppgaver som break-even blir også lineære: inntekt $= px$, kostnad $= F + cx$. Sett dem like og løs.',
      ],
      everyday: ['Du har en vekt med 3 like poser og 2 kg lodd på venstre side, og 11 kg på høyre side. Ta bort 2 kg på begge sider: 3 poser = 9 kg. Del i tre: én pose = 3 kg. Det er akkurat det du gjør med $3x + 2 = 11$.'],
      tpls: ['eq-linear', 'word-break-even'],
    },
    {
      id: 'formler',
      title: 'Snu en formel',
      gist: 'Behandle bokstavene som tall: gjør det samme på begge sider til den ønskede bokstaven står alene.',
      body: [
        'Fra $v = \\frac{s}{t}$ til $t$: gang med $t$ ($vt = s$) og del på $v$ ($t = \\frac{s}{v}$).',
        'Fjern det som står **ytterst** først (ledd som legges til), og så det som ganger. Å oppheve en operasjon betyr å gjøre den motsatte.',
      ],
      everyday: ['Du vet at 300 km ble kjørt i 60 km/h. Hvor lang tid tok det? Du tenker automatisk $300 / 60 = 5$ timer. Det er akkurat $t = \\frac{s}{v}$, bare uten bokstaver.'],
      tpls: ['eq-rearrange'],
    },
    {
      id: 'andregrad',
      title: 'Andregradslikninger',
      gist: 'Faktoriser (to tall med riktig sum og produkt) eller bruk abc-formelen.',
      body: [
        '$x^2 - 5x + 6 = (x - 2)(x - 3) = 0$ gir $x = 2$ eller $x = 3$. Et produkt er $0$ bare når en av faktorene er $0$.',
        'Mangler konstantleddet: $x^2 - 3x = x(x - 3) = 0$, så $x = 0$ eller $x = 3$. **Ikke del på $x$**, for da mister du $x = 0$.',
        'abc-formelen virker alltid: $x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$. Kjenner du én løsning, sett den inn for å finne en ukjent parameter.',
      ],
      everyday: ['Hvis $A\\cdot B = 0$, må $A$ eller $B$ være null. Hvis to tall ganget gir null, må ett av dem være null. Det finnes ingen annen måte å få null på ved ganging.'],
      tpls: ['eq-quadratic', 'alg-param-root'],
    },
    {
      id: 'diskriminant',
      title: 'Diskriminanten',
      gist: '$D = b^2 - 4ac$ forteller hvor mange løsninger det er.',
      body: [
        '$D$ er det som står under rota i abc-formelen. $D > 0$ gir to løsninger ($\\pm$), $D = 0$ gir én, og $D < 0$ gir ingen reelle løsninger, fordi du ikke kan ta roten av et negativt tall.',
        '«For hvilken $k$ er det nøyaktig én løsning?» Sett $D = 0$ og løs. Ofte blir det $k = \\pm$ noe.',
      ],
      everyday: ['Tenk på en ball som kastes opp. Spørsmålet «treffer den høyden $h$?» kan ha to svar (på vei opp og på vei ned), ett svar (akkurat på toppen) eller ingen (den når aldri så høyt). Diskriminanten sier hvilket av de tre tilfellene du har.'],
      tpls: ['eq-discriminant'],
    },
    {
      id: 'rotlikning',
      title: 'Rotlikninger og falske løsninger',
      gist: 'Kvadrering kan lage løsninger som ikke virker. Sett alltid prøve.',
      body: [
        'Fra $\\sqrt{x + 1} = x - 1$ kvadrerer du og får en andregradslikning. Men kvadrering kan ikke skille mellom $= 3$ og $= -3$, så én av løsningene kan være falsk.',
        'Regel: en kvadratrot er aldri negativ. Høyresiden må være $\\ge 0$. Sett hver løsning inn i den **opprinnelige** likningen.',
      ],
      everyday: ['Hvis noen sier «tallet mitt i andre er 9», kan tallet være 3 eller −3. Men sier de «roten av tallet mitt er positiv», passer bare det ene. Kvadrering mister den informasjonen, og derfor må du sjekke etterpå.'],
      tpls: ['eq-irrational'],
    },
    {
      id: 'tekst',
      title: 'Fra tekst til likning',
      gist: 'Gi den ukjente et navn, og oversett hver setning til matematikk.',
      body: ['«Mor er 3 ganger så gammel som sønnen» blir $M = 3x$. «Om 5 år er hun dobbelt så gammel» blir $3x + 5 = 2(x + 5)$. **Begge** blir 5 år eldre.'],
      everyday: ['Les oppgaven én setning om gangen, og skriv ned én likning per setning, som en oversettelse fra norsk til matte.'],
      tpls: ['word-ages'],
    },
  ],
  formulas: [
    { c: 'lineaer', no: 'Lineær likning', en: 'linear equation', tex: 'ax + b = c \\iff x = \\frac{c - b}{a}\\quad (a \\neq 0)', vars: '$a$: tallet foran $x$. $b$: konstantleddet. $c$: høyresiden.', when: 'Når $x$ bare står i første potens.', verify: () => forAll(50, () => { const a = rnd(0.5, 9) * (Math.random() < 0.5 ? -1 : 1), b = rnd(-9, 9), c = rnd(-9, 9); const x = (c - b) / a; return close(a * x + b, c, 1e-8); }) },
    { c: 'formler', no: 'Snu en formel', en: 'rearranging formulas', tex: 'v = \\frac{s}{t} \\iff s = vt \\iff t = \\frac{s}{v}', vars: 'Eksempel: $v$ fart, $s$ strekning, $t$ tid.', when: 'Når én størrelse skal uttrykkes ved de andre.', verify: () => forAll(50, () => { const s = rnd(1, 100), t = rnd(0.5, 10); const v = s / t; return close(v * t, s) && close(s / v, t); }) },
    { c: 'andregrad', no: 'abc-formelen', en: 'quadratic formula', tex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}', vars: '$a$: tallet foran $x^2$. $b$: tallet foran $x$. $c$: konstantleddet. Likningen må stå som $ax^2 + bx + c = 0$.', when: 'Alle andregradslikninger, spesielt når faktorisering er vanskelig.', verify: () => forAll(100, () => { const a = rnd(0.5, 5) * (Math.random() < 0.5 ? -1 : 1), b = rnd(-10, 10), c = rnd(-10, 10); const D = b * b - 4 * a * c; if (D < 0) return true; return [1, -1].every((s) => { const x = (-b + s * Math.sqrt(D)) / (2 * a); return close(a * x * x + b * x + c, 0, 1e-7); }); }) },
    { c: 'andregrad', no: 'Nullproduktregelen', en: 'zero product property', tex: 'A\\cdot B = 0 \\iff A = 0 \\text{ eller } B = 0', vars: '$A, B$: faktorer (tall eller uttrykk).', when: 'Når likningen er faktorisert og har $0$ på den ene siden.', verify: () => forAll(50, () => { const a = rnd(-5, 5), b = rnd(-5, 5); return (a * b === 0) === (a === 0 || b === 0) && 0 * b === 0; }) },
    { c: 'andregrad', no: 'Sum og produkt av røttene', en: "Vieta's formulas", tex: 'x_1 + x_2 = -\\frac{b}{a},\\quad x_1 x_2 = \\frac{c}{a}', vars: '$x_1, x_2$: løsningene.', when: 'For å sjekke alternativer raskt, eller finne den andre løsningen når én er kjent.', verify: () => forAll(50, () => { const a = rnd(0.5, 4), r1 = rnd(-9, 9), r2 = rnd(-9, 9); const b = -a * (r1 + r2), c = a * r1 * r2; return close(r1 + r2, -b / a) && close(r1 * r2, c / a); }) },
    { c: 'diskriminant', no: 'Diskriminant', en: 'discriminant', tex: 'D = b^2 - 4ac', vars: '$D > 0$: to løsninger. $D = 0$: én løsning. $D < 0$: ingen reelle løsninger.', when: 'Når spørsmålet gjelder **antall** løsninger, eller en parameter som gir et bestemt antall.', verify: () => forAll(200, () => { const a = rint(1, 3), b = rint(-8, 8), c = rint(-8, 8); const D = b * b - 4 * a * c; let min = Infinity; for (let x = -20; x <= 20; x += 0.001) min = Math.min(min, a * x * x + b * x + c); const exact = -D / (4 * a); return close(min, exact, 1e-4) && (D > 0 ? exact < 0 : D === 0 ? exact === 0 : exact > 0); }) },
    { c: 'rotlikning', no: 'Rotlikning', en: 'radical equation', tex: '\\sqrt{f(x)} = g(x) \\iff f(x) = g(x)^2 \\text{ og } g(x) \\ge 0', vars: '$f, g$: uttrykk i $x$.', when: 'Når $x$ står under en kvadratrot.', verify: () => forAll(100, () => { const g = rnd(-8, 8), f = g * g; return close(Math.sqrt(f), g) === (g >= 0); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'eq-linear', lvl: 1, method: 'Isoler $x$: fjern det som legges til, og del på tallet foran $x$.' },
    { level: 'Middels', tpl: 'eq-quadratic', lvl: 2, method: 'Finn to tall med riktig sum og produkt, og bruk nullproduktregelen.' },
    { level: 'Testnivå', tpl: 'eq-irrational', lvl: 2, method: 'Kvadrer, løs andregradslikningen, og **sjekk** hver løsning i den opprinnelige likningen.' },
  ],
  traps: [
    { c: 'andregrad', title: 'Å dele på $x$', text: 'Fra $x^2 = 3x$ får du bare $x = 3$ hvis du deler på $x$, og da mister du $x = 0$. Faktoriser i stedet.' },
    { c: 'andregrad', title: 'Glemt $\\pm$', text: '$x^2 = 9$ har to løsninger: $x = \\pm 3$.' },
    { c: 'lineaer', title: 'Minus foran parentes', text: '$5 - (x - 2) = 5 - x + 2$.' },
    { c: 'rotlikning', title: 'Falske løsninger', text: 'Ved rotlikninger er «begge røttene» nesten alltid et feilsvar.' },
    { c: 'diskriminant', title: 'Glemt den negative', text: '$k^2 = 36$ gir $k = \\pm 6$.' },
    { c: 'formler', title: 'Rekkefølge ved snuing', text: 'Fra $F = \\frac95 C + 32$: trekk fra $32$ **før** du ganger med $\\frac59$.' },
  ],
  speed: [
    { title: 'Sett inn alternativene', text: 'Ved «løs likningen» er det ofte raskere å sette hvert alternativ inn i likningen.' },
    { title: 'Sum og produkt', text: 'For $x^2 + bx + c = 0$ må løsningene ha sum $-b$ og produkt $c$.' },
    { title: 'Test formler med tall', text: 'Ved «express $t$ in terms of …»: velg enkle tall, og se hvilket alternativ som gir riktig svar.' },
  ],
  check: ['eq-linear', 'eq-quadratic', 'eq-discriminant', 'eq-rearrange', 'word-ages'],
};

export const lesson4: Lesson = {
  id: 'l4',
  n: 4,
  title: 'Ulikheter, likningssystemer og absoluttverdi',
  intro: 'En ulikhet løses nesten som en likning, men svaret er et **område** på tallinja, og fortegn kan snu den. Absoluttverdi er **avstand**. Et likningssystem er to linjer som krysser hverandre.',
  concepts: [
    {
      id: 'ulikheter',
      title: 'Ulikheter og fortegnslinje',
      gist: 'Ganger eller deler du med et negativt tall, snur ulikheten.',
      body: [
        'Hvorfor: $2 < 3$, men $-2 > -3$. Ganging med et negativt tall speiler tallinja.',
        'Andregradsulikhet: finn nullpunktene. En parabel med positivt $x^2$-ledd er **negativ mellom** og **positiv utenfor** nullpunktene.',
        '$\\le$ og $\\ge$ tar med endepunktene. $<$ og $>$ gjør det ikke. Del **aldri** på $x$, fordi du ikke vet om $x$ er negativ.',
      ],
      everyday: ['Det er kaldere på −10 °C enn på −5 °C. Men 10 er mer enn 5. Når du setter minus foran, snus «størst» og «minst», og derfor snus ulikhetstegnet.'],
      tpls: ['eq-quad-ineq'],
    },
    {
      id: 'brokulikhet',
      title: 'Brøkulikheter',
      gist: 'Lag fortegnslinje for teller og nevner. Nevneren kan aldri være $0$.',
      body: [
        'Du kan **ikke** gange med nevneren, fordi den kan være negativ.',
        'Nullpunktet til telleren og nullpunktet til nevneren deler tallinja i intervaller. Sjekk fortegnet i hvert av dem. Nullpunktet til nevneren er **alltid** åpent.',
      ],
      everyday: ['En brøk er positiv når teller og nevner har **samme** fortegn, som $\\frac{-6}{-2} = 3$. Fortegnslinja holder bare styr på når hver del er positiv eller negativ.'],
      tpls: ['eq-rational-ineq'],
    },
    {
      id: 'system',
      title: 'Likningssystemer',
      gist: 'Bli kvitt én ukjent: legg sammen likningene, eller sett inn.',
      body: [
        'Addisjonsmetoden: gang likningene slik at koeffisientene foran $y$ blir motsatte, og legg sammen. Da forsvinner $y$.',
        'Geometrisk er løsningen skjæringspunktet mellom to linjer. Parallelle linjer gir ingen løsning, og to like linjer gir uendelig mange.',
      ],
      everyday: ['2 kaffe og 1 bolle koster 70 kr. 1 kaffe og 1 bolle koster 45 kr. Forskjellen er nøyaktig én kaffe, altså 25 kr. Da er bollen 20 kr. Du trakk den ene likningen fra den andre.'],
      tpls: ['eq-system'],
    },
    {
      id: 'absoluttverdi',
      title: 'Absoluttverdi',
      gist: '$|x - a|$ er avstanden mellom $x$ og $a$ på tallinja.',
      body: [
        '$|x - a| < b$ betyr «nærmere $a$ enn $b$»: $a - b < x < a + b$. $|x - a| > b$ betyr «lenger unna», altså utenfor.',
        '$|f(x)| = c$ med $c > 0$ gir to tilfeller: $f(x) = c$ eller $f(x) = -c$. Er $c < 0$, er det ingen løsning.',
      ],
      everyday: ['«Bo mindre enn 3 km fra skolen» betyr et område på 3 km i hver retning. $|x - 5| < 3$ er akkurat det: alle punkter som er mindre enn 3 fra tallet 5.'],
      tpls: ['eq-abs', 'eq-abs-ineq'],
    },
  ],
  formulas: [
    { c: 'ulikheter', no: 'Ganging med negativt tall', en: 'multiplying by a negative flips the inequality', tex: 'a < b,\\; k < 0 \\Rightarrow ka > kb', vars: '$k$: et negativt tall.', when: 'Når du deler eller ganger begge sider med et negativt tall.', verify: () => forAll(100, () => { const a = rnd(-9, 9), b = a + rnd(0.01, 9), k = -rnd(0.01, 9); return k * a > k * b; }) },
    { c: 'ulikheter', no: 'Andregradsulikhet', en: 'quadratic inequality', tex: '(x - x_1)(x - x_2) < 0 \\iff x_1 < x < x_2', vars: '$x_1 < x_2$: nullpunktene.', when: 'Når ulikheten har $x^2$. Faktoriser og les av fortegnet.', verify: () => forAll(200, () => { const x1 = rnd(-9, 9), x2 = x1 + rnd(0.1, 9), x = rnd(-20, 20); return ((x - x1) * (x - x2) < 0) === (x > x1 && x < x2); }) },
    { c: 'brokulikhet', no: 'Fortegn til en brøk', en: 'sign of a quotient', tex: '\\frac{A}{B} > 0 \\iff A \\text{ og } B \\text{ har samme fortegn}', vars: '$A$: teller. $B$: nevner ($\\neq 0$).', when: 'Brøkulikheter: lag fortegnslinje for teller og nevner.', verify: () => forAll(200, () => { const A = rnd(-9, 9), B = rnd(-9, 9); return (A / B > 0) === (A * B > 0); }) },
    { c: 'system', no: 'Entydig løsning', en: 'unique solution (2×2)', tex: 'a_1b_2 - a_2b_1 \\neq 0', vars: 'Koeffisientene i $a_1x + b_1y = c_1$ og $a_2x + b_2y = c_2$.', when: 'For å avgjøre om systemet har én løsning. Er uttrykket $0$, er linjene parallelle.', verify: () => forAll(100, () => { const [a1, b1, a2, b2] = [rint(-5, 5), rint(-5, 5), rint(-5, 5), rint(-5, 5)]; const det = a1 * b2 - a2 * b1; if (det === 0) return true; const x0 = rnd(-5, 5), y0 = rnd(-5, 5); const c1 = a1 * x0 + b1 * y0, c2 = a2 * x0 + b2 * y0; return close((c1 * b2 - b1 * c2) / det, x0, 1e-8) && close((a1 * c2 - a2 * c1) / det, y0, 1e-8); }) },
    { c: 'absoluttverdi', no: 'Absoluttverdi', en: 'absolute value', tex: '|x| = \\begin{cases} x, & x \\ge 0 \\\\ -x, & x < 0 \\end{cases}', vars: '$|x|$: avstanden fra $x$ til $0$.', when: 'Når et uttrykk står mellom loddrette streker.', verify: () => forAll(100, () => { const x = rnd(-9, 9); return Math.abs(x) === (x >= 0 ? x : -x); }) },
    { c: 'absoluttverdi', no: 'Avstand mindre enn', en: 'distance less than', tex: '|x - a| < b \\iff a - b < x < a + b', vars: '$a$: sentrum. $b$: største tillatte avstand.', when: 'Når absoluttverdien skal være **mindre** enn et tall.', verify: () => forAll(300, () => { const a = rnd(-9, 9), b = rnd(0.1, 9), x = rnd(-25, 25); return (Math.abs(x - a) < b) === (x > a - b && x < a + b); }) },
    { c: 'absoluttverdi', no: 'Avstand større enn', en: 'distance greater than', tex: '|x - a| > b \\iff x < a - b \\text{ eller } x > a + b', vars: 'Samme som over.', when: 'Når absoluttverdien skal være **større** enn et tall.', verify: () => forAll(300, () => { const a = rnd(-9, 9), b = rnd(0.1, 9), x = rnd(-25, 25); return (Math.abs(x - a) > b) === (x < a - b || x > a + b); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'eq-system', lvl: 1, method: 'Legg sammen likningene, så forsvinner $y$.' },
    { level: 'Middels', tpl: 'eq-abs-ineq', lvl: 2, method: 'Tolk som avstand til sentrum $a$, og gå $b$ til hver side.' },
    { level: 'Testnivå', tpl: 'eq-rational-ineq', lvl: 2, method: 'Fortegnslinje. Nullpunktet til nevneren tas aldri med.' },
  ],
  traps: [
    { c: 'ulikheter', title: 'Glemt å snu', text: '$-2x < 6 \\Rightarrow x > -3$.' },
    { c: 'ulikheter', title: 'Dele på $x$', text: '$x^2 < 4x$ gir **ikke** $x < 4$. Flytt over: $x(x - 4) < 0$, altså $0 < x < 4$.' },
    { c: 'brokulikhet', title: 'Gange med nevneren', text: 'Du vet ikke fortegnet til nevneren, så du kan ikke gange med den.' },
    { c: 'brokulikhet', title: 'Nullpunktet til nevneren', text: 'Alternativer som tar med nullpunktet til nevneren, er alltid feil.' },
    { c: 'absoluttverdi', title: 'Negativ høyreside', text: '$|x - 2| = -3$ har ingen løsning, og $|x| > -1$ gjelder for alle $x$.' },
  ],
  speed: [
    { title: 'Test ett tall', text: 'Velg et tall (gjerne $0$ eller et endepunkt), sjekk om det oppfyller ulikheten, og stryk alternativene som ikke stemmer.' },
    { title: 'Endepunktsjekk', text: 'Er uttrykket $0$ i endepunktet, skal det med ved $\\le$/$\\ge$. Er det udefinert, skal det aldri med.' },
    { title: 'Bare $x + y$?', text: 'Legg sammen eller trekk fra likningene direkte. Ofte trenger du ikke $x$ og $y$ hver for seg.' },
  ],
  check: ['eq-quad-ineq', 'eq-abs', 'eq-abs-ineq', 'eq-system', 'eq-rational-ineq'],
};
