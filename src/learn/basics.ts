/** Grunnkurs: the foundations (ungdomsskole/1P level) explained like a teacher would, one small screen at a time. */
export interface Screen { t: string; p: string[] }
export interface QuizQ { q: string; o: [string, string, string, string]; c: number; why: string; wrong: string }
export interface BasicModule { id: string; title: string; goal: string; screens: Screen[]; quiz: QuizQ[] }

export const BASICS: BasicModule[] = [
  {
    id: 'g1',
    title: 'Negative tall',
    goal: 'Regne med minus uten å bli forvirret.',
    screens: [
      { t: 'Tenk på et termometer', p: ['Tallinja er som et termometer. Over null er det varmt (positive tall), og under null er det kaldt (negative tall).', '$-5$ er **kaldere** enn $-2$. Derfor er $-5$ mindre enn $-2$: $-5 < -2$.'] },
      { t: 'Pluss og minus', p: ['$+$ betyr at du går **opp** på termometeret, og $-$ betyr at du går **ned**.', '$-3 + 5$: start på $-3$ og gå 5 opp. Da havner du på $2$.', '$2 - 7$: start på $2$ og gå 7 ned. Da havner du på $-5$.'] },
      { t: 'To minus etter hverandre', p: ['$5 - (-3)$: å trekke fra et negativt tall er det samme som å legge til.', 'Tenk: å fjerne en gjeld på 3 kr er det samme som å få 3 kr. $5 - (-3) = 5 + 3 = 8$.'] },
      { t: 'Gange og dele med minus', p: ['Én regel er nok: **like fortegn gir pluss, ulike fortegn gir minus.**', '$(-3)\\cdot(-4) = 12$ (like fortegn). $(-3)\\cdot 4 = -12$ (ulike fortegn). $\\frac{-12}{-3} = 4$ og $\\frac{-12}{3} = -4$.'] },
      { t: 'Kvadrat av et negativt tall', p: ['$(-3)^2$ betyr $(-3)\\cdot(-3) = 9$. Det er **positivt**.', 'Men $-3^2$ uten parentes betyr $-(3\\cdot 3) = -9$. Parentesen avgjør om minuset blir med.'] },
    ],
    quiz: [
      { q: 'Hva er $-4 + 9$?', o: ['$5$', '$-13$', '$13$', '$-5$'], c: 0, why: 'Start på $-4$ og gå 9 opp: $-4 \\to 0$ er 4 steg, og 5 steg til gir $5$.', wrong: 'Tenk termometer: start på $-4$ og gå 9 grader opp.' },
      { q: 'Hva er $3 - (-6)$?', o: ['$-3$', '$9$', '$-9$', '$3$'], c: 1, why: 'Minus minus blir pluss: $3 + 6 = 9$.', wrong: 'Å trekke fra et negativt tall er det samme som å legge til.' },
      { q: 'Hva er $(-5)\\cdot(-2)$?', o: ['$-10$', '$-7$', '$10$', '$7$'], c: 2, why: 'Like fortegn gir pluss: $5\\cdot 2 = 10$.', wrong: 'To minus ganget med hverandre blir pluss.' },
      { q: 'Hva er $(-4)^2$?', o: ['$-16$', '$-8$', '$8$', '$16$'], c: 3, why: '$(-4)\\cdot(-4) = 16$. Like fortegn gir pluss.', wrong: 'Kvadrat betyr tallet ganger seg selv, og minus ganger minus er pluss.' },
    ],
  },
  {
    id: 'g2',
    title: 'Brøk',
    goal: 'Forstå hva en brøk er, og regne med den.',
    screens: [
      { t: 'En brøk er en pizza', p: ['$\\frac{3}{4}$ betyr: del en pizza i **4** like biter (tallet under), og ta **3** av dem (tallet over).', 'Tallet over heter **teller**, og tallet under heter **nevner**. Brøkstreken betyr også «delt på»: $\\frac{3}{4} = 3 : 4 = 0{,}75$.'] },
      { t: 'Forkorte', p: ['$\\frac{6}{8}$: del både teller og nevner på samme tall (her 2): $\\frac{6}{8} = \\frac{3}{4}$.', 'Det er like mye pizza, bare delt i færre og større biter.'] },
      { t: 'Gange brøker', p: ['Gang teller med teller og nevner med nevner: $\\frac{2}{3}\\cdot\\frac{4}{5} = \\frac{2\\cdot 4}{3\\cdot 5} = \\frac{8}{15}$.', 'Helt tall ganger brøk: $3\\cdot\\frac{2}{7} = \\frac{6}{7}$ (bare telleren ganges).'] },
      { t: 'Dele brøker', p: ['Å dele med en brøk = å gange med den **snudde** brøken.', '$\\frac{2}{3} : \\frac{4}{5} = \\frac{2}{3}\\cdot\\frac{5}{4} = \\frac{10}{12} = \\frac{5}{6}$.'] },
      { t: 'Legge sammen brøker', p: ['Du kan bare legge sammen biter av **samme størrelse**, altså samme nevner.', '$\\frac{1}{2} + \\frac{1}{3}$: gjør begge om til sjettedeler. $\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}$.', 'Feil: $\\frac{1}{2} + \\frac{1}{3} \\neq \\frac{2}{5}$. Du kan ikke legge sammen nevnerne.'] },
    ],
    quiz: [
      { q: 'Forkort $\\frac{10}{15}$.', o: ['$\\frac{2}{3}$', '$\\frac{1}{5}$', '$\\frac{5}{3}$', '$\\frac{10}{3}$'], c: 0, why: 'Del både teller og nevner på 5: $\\frac{10 : 5}{15 : 5} = \\frac{2}{3}$.', wrong: 'Finn et tall som går opp i både 10 og 15, og del begge på det.' },
      { q: 'Hva er $\\frac{3}{4}\\cdot\\frac{2}{5}$?', o: ['$\\frac{5}{9}$', '$\\frac{6}{20}$ som er $\\frac{3}{10}$', '$\\frac{15}{8}$', '$\\frac{6}{9}$'], c: 1, why: 'Teller ganger teller ($3\\cdot2 = 6$) og nevner ganger nevner ($4\\cdot5 = 20$): $\\frac{6}{20} = \\frac{3}{10}$.', wrong: 'Ved ganging: teller med teller, nevner med nevner. Ikke pluss.' },
      { q: 'Hva er $\\frac{1}{4} + \\frac{1}{2}$?', o: ['$\\frac{2}{6}$', '$\\frac{1}{6}$', '$\\frac{3}{4}$', '$\\frac{2}{4}$'], c: 2, why: '$\\frac{1}{2} = \\frac{2}{4}$, så $\\frac{1}{4} + \\frac{2}{4} = \\frac{3}{4}$.', wrong: 'Gjør nevnerne like først. Nevnerne legges ikke sammen.' },
      { q: 'Hva er $6 : \\frac{1}{2}$?', o: ['$3$', '$\\frac{1}{12}$', '$6{,}5$', '$12$'], c: 3, why: 'Dele med $\\frac12$ = gange med $2$: $6\\cdot 2 = 12$. (Hvor mange halve pizzaer er det i 6 pizzaer? 12.)', wrong: 'Å dele med en brøk er å gange med den snudde brøken.' },
    ],
  },
  {
    id: 'g3',
    title: 'Regnerekkefølge og parenteser',
    goal: 'Vite hva som skal regnes først.',
    screens: [
      { t: 'Rekkefølgen', p: ['Regn i denne rekkefølgen: **1. Parenteser, 2. Potenser og røtter, 3. Gange og dele, 4. Pluss og minus.**', '$2 + 3\\cdot 4 = 2 + 12 = 14$, ikke $20$. Gangingen kommer før plusset.'] },
      { t: 'Gange inn i en parentes', p: ['$3(x + 2)$ betyr at **hvert** ledd inni skal ganges med 3: $3\\cdot x + 3\\cdot 2 = 3x + 6$.', 'Tenk: 3 poser med et eple og 2 pærer i hver gir 3 epler og 6 pærer.'] },
      { t: 'Minus foran parentes', p: ['$-(x - 4)$ betyr $-1\\cdot(x - 4)$. Alle fortegnene inni snus: $-x + 4$.', 'Den vanligste feilen er å bare snu det første leddet.'] },
      { t: 'Gange to parenteser', p: ['$(x + 2)(x + 3)$: alle ledd i den første ganges med alle i den andre.', '$x\\cdot x + x\\cdot 3 + 2\\cdot x + 2\\cdot 3 = x^2 + 5x + 6$.'] },
    ],
    quiz: [
      { q: 'Hva er $10 - 2\\cdot 3$?', o: ['$4$', '$24$', '$16$', '$6$'], c: 0, why: 'Ganging først: $2\\cdot 3 = 6$. Deretter $10 - 6 = 4$.', wrong: 'Gange og dele kommer før pluss og minus.' },
      { q: 'Gang ut $4(x - 3)$.', o: ['$4x - 3$', '$4x - 12$', '$4x + 12$', '$x - 12$'], c: 1, why: 'Både $x$ og $-3$ ganges med 4: $4x - 12$.', wrong: 'Hvert ledd inni parentesen skal ganges med 4.' },
      { q: 'Forenkle $10 - (x + 2)$.', o: ['$12 - x$', '$8 + x$', '$8 - x$', '$10 - x + 2$'], c: 2, why: 'Minus foran snur begge fortegnene: $10 - x - 2 = 8 - x$.', wrong: 'Minus foran parentesen snur fortegnet på **alle** ledd inni.' },
      { q: 'Hva er $(2 + 3)^2$?', o: ['$13$', '$10$', '$11$', '$25$'], c: 3, why: 'Parentes først: $2 + 3 = 5$, og så $5^2 = 25$.', wrong: 'Regn ut parentesen før du kvadrerer.' },
    ],
  },
  {
    id: 'g4',
    title: 'Hva betyr bokstavene? (x, y, a, b …)',
    goal: 'Slutte å være redd for bokstaver i matte.',
    screens: [
      { t: 'En bokstav er bare et tall', p: ['En bokstav, som $x$, er et **tall vi ikke vet ennå**, eller et tall som kan variere. Tenk på den som en tom eske med et tall inni.', 'Når det står $x + 3$, betyr det «et tall pluss 3». Er $x = 5$, er $x + 3 = 8$.'] },
      { t: 'Usynlige gangetegn', p: ['I matte skriver vi ikke gangetegnet mellom tall og bokstav: $3x$ betyr $3\\cdot x$, og $ab$ betyr $a\\cdot b$.', '$x^2$ betyr $x\\cdot x$. $2x^2$ betyr $2\\cdot x\\cdot x$, og bare $x$ er i andre.'] },
      { t: 'Like ledd kan slås sammen', p: ['$2x + 3x = 5x$: 2 epler + 3 epler = 5 epler.', 'Men $2x + 3y$ kan **ikke** slås sammen. Epler og pærer er forskjellige ting. Heller ikke $x + x^2$.'] },
      { t: 'Sette inn tall', p: ['«Regn ut $2x^2 - x$ når $x = -3$»: bytt hver $x$ med $(-3)$, **i parentes**.', '$2\\cdot(-3)^2 - (-3) = 2\\cdot 9 + 3 = 21$. Parentesen sørger for at minuset blir med.'] },
      { t: 'Bokstavene på testen', p: ['$a, b, c$ brukes ofte om **kjente** tall (koeffisienter), og $x, y$ om **ukjente**. $n$ er ofte «antall», $r$ «radius» eller «rente», $p$ «prosent» eller «sannsynlighet».', 'Hver formel i leksjonene har en egen linje som forklarer hva bokstavene betyr.'] },
    ],
    quiz: [
      { q: 'Hva er $3x + 4$ når $x = 2$?', o: ['$10$', '$34$', '$9$', '$7$'], c: 0, why: '$3x$ betyr $3\\cdot x = 3\\cdot 2 = 6$. $6 + 4 = 10$.', wrong: '$3x$ betyr 3 **ganger** $x$, ikke «3 og 2 ved siden av hverandre».' },
      { q: 'Forenkle $4a + 2a - a$.', o: ['$6a$', '$5a$', '$7a$', '$5$'], c: 1, why: '$4 + 2 - 1 = 5$ stykker av $a$: $5a$.', wrong: 'Tell hvor mange $a$-er du har: $a$ alene betyr $1a$.' },
      { q: 'Kan $2x + 3y$ forenkles?', o: ['Ja, til $5xy$', 'Ja, til $5x$', 'Nei', 'Ja, til $6xy$'], c: 2, why: '$x$ og $y$ er forskjellige ukjente, som epler og pærer. De kan ikke slås sammen.', wrong: 'Bare like ledd (samme bokstav og samme potens) kan slås sammen.' },
      { q: 'Hva er $x^2$ når $x = -5$?', o: ['$-25$', '$-10$', '$10$', '$25$'], c: 3, why: '$(-5)\\cdot(-5) = 25$.', wrong: 'Sett inn $(-5)$ med parentes: $(-5)^2$.' },
    ],
  },
  {
    id: 'g5',
    title: 'Slik bruker du en formel',
    goal: 'Kunne ta en hvilken som helst formel og sette inn tall.',
    screens: [
      { t: 'En formel er en oppskrift', p: ['En formel sier hvordan du regner ut noe. $A = l\\cdot b$ (areal = lengde ganger bredde) er en oppskrift: «ta lengden, gang med bredden».', 'Venstre side (før $=$) er **det du får ut**. Høyre side er **hvordan du regner det**.'] },
      { t: 'Fire steg for å bruke en formel', p: ['**1.** Finn ut hva hver bokstav betyr (se «Bokstavene» under hver formel i leksjonene).', '**2.** Skriv opp hvilke tall du har: for eksempel $l = 5$ og $b = 3$.', '**3.** Bytt bokstavene med tallene, i parentes: $A = (5)\\cdot(3)$.', '**4.** Regn ut i riktig rekkefølge: $A = 15$.'] },
      { t: 'Eksempel: renters rente', p: ['Formel: $K = K_0(1 + r)^n$. Bokstavene: $K_0$ = startbeløp, $r$ = rente som desimaltall, $n$ = antall år, $K$ = sluttbeløp.', 'Du setter inn 1000 kr med 10 % rente i 2 år: $K_0 = 1000$, $r = 0{,}10$, $n = 2$.', '$K = 1000\\cdot(1 + 0{,}10)^2 = 1000\\cdot 1{,}1^2 = 1000\\cdot 1{,}21 = 1210$ kr.'] },
      { t: 'Symbolene du møter', p: ['$\\cdot$ = gange. Brøkstrek = dele. $x^2$ = $x$ ganger seg selv. $\\sqrt{\\ }$ = kvadratrot (hvilket tall ganget med seg selv gir dette?). $\\pm$ = «både pluss og minus» (to svar).', '$<$ «mindre enn», $\\le$ «mindre enn eller lik». $\\pi \\approx 3{,}14$.'] },
      { t: 'Når du skal finne en annen bokstav', p: ['Noen ganger vet du svaret og leter etter et av tallene på høyre side. Sett inn alt du vet, og løs likningen.', '$A = l\\cdot b$, $A = 20$, $l = 4$: $20 = 4\\cdot b$, så $b = 20 : 4 = 5$.'] },
    ],
    quiz: [
      { q: 'Formelen for fart er $v = \\dfrac{s}{t}$ ($s$ = strekning, $t$ = tid). En bil kjører 150 km på 3 timer. Hva er $v$?', o: ['$50$ km/h', '$450$ km/h', '$153$ km/h', '$147$ km/h'], c: 0, why: '$v = \\frac{150}{3} = 50$. Brøkstreken betyr «delt på».', wrong: 'Brøkstreken betyr dele: strekning **delt på** tid.' },
      { q: 'Arealet av en trekant er $A = \\dfrac{g\\cdot h}{2}$. Hva er $A$ når $g = 6$ og $h = 4$?', o: ['$24$', '$12$', '$10$', '$48$'], c: 1, why: '$\\frac{6\\cdot 4}{2} = \\frac{24}{2} = 12$.', wrong: 'Gang $g$ med $h$ først, og del så på 2.' },
      { q: 'Sirkelens areal er $A = \\pi r^2$. Hva er $A$ når $r = 3$? (Svar med $\\pi$.)', o: ['$6\\pi$', '$3\\pi$', '$9\\pi$', '$\\pi^2 \\cdot 3$'], c: 2, why: '$r^2 = 3\\cdot 3 = 9$, så $A = 9\\pi$.', wrong: 'Bare $r$ er i andre: $3^2 = 9$, ikke $3\\cdot 2$.' },
      { q: '$v = \\dfrac{s}{t}$. Du kjører i 60 km/h i 2 timer. Hvor langt kjører du?', o: ['$30$ km', '$62$ km', '$58$ km', '$120$ km'], c: 3, why: 'Sett inn: $60 = \\frac{s}{2}$. Gang begge sider med 2: $s = 120$.', wrong: 'Sett inn tallene du vet, og løs for $s$. Hvis $s$ delt på 2 er 60, hva er da $s$?' },
    ],
  },
  {
    id: 'g6',
    title: 'Likninger steg for steg',
    goal: 'Finne $x$ i enkle likninger.',
    screens: [
      { t: 'En likning er en vekt', p: ['Likhetstegnet $=$ betyr at begge sider veier like mye. Vi vil finne hva $x$ veier.', 'Regelen: **gjør det samme på begge sider**, så holder vekta balansen.'] },
      { t: 'Fjern det som er lagt til', p: ['$x + 5 = 12$: trekk fra 5 på begge sider. $x = 12 - 5 = 7$.', '$x - 4 = 10$: legg til 4 på begge sider. $x = 14$.'] },
      { t: 'Fjern det som er ganget', p: ['$3x = 12$: $x$ er ganget med 3, så del begge sider på 3. $x = 4$.', '$\\frac{x}{2} = 6$: $x$ er delt på 2, så gang begge sider med 2. $x = 12$.'] },
      { t: 'To steg', p: ['$3x + 2 = 11$. Først: trekk fra 2 på begge sider, så $3x = 9$. Deretter: del på 3, så $x = 3$.', 'Huskeregel: fjern først det som er **lagt til** (pluss og minus), så det som er **ganget**.'] },
      { t: 'Sjekk alltid svaret', p: ['Sett $x = 3$ inn i den opprinnelige likningen: $3\\cdot 3 + 2 = 11$ ✓.', 'Det tar 5 sekunder. På testen kan du ofte bare sette hvert alternativ inn og se hvilket som stemmer.'] },
    ],
    quiz: [
      { q: 'Løs $x + 8 = 15$.', o: ['$7$', '$23$', '$-7$', '$8$'], c: 0, why: 'Trekk fra 8 på begge sider: $x = 15 - 8 = 7$.', wrong: 'Hvilket tall pluss 8 blir 15? Trekk 8 fra begge sider.' },
      { q: 'Løs $4x = 20$.', o: ['$16$', '$5$', '$80$', '$24$'], c: 1, why: 'Del begge sider på 4: $x = 5$.', wrong: '$4x$ betyr 4 ganger $x$. Det motsatte av å gange er å dele.' },
      { q: 'Løs $2x - 3 = 7$.', o: ['$2$', '$10$', '$5$', '$4$'], c: 2, why: 'Legg til 3: $2x = 10$. Del på 2: $x = 5$. Sjekk: $2\\cdot 5 - 3 = 7$ ✓.', wrong: 'Fjern først $-3$ (legg til 3 på begge sider), og del så på 2.' },
      { q: 'Løs $\\dfrac{x}{3} = 4$.', o: ['$\\frac43$', '$1$', '$7$', '$12$'], c: 3, why: 'Gang begge sider med 3: $x = 12$.', wrong: '$x$ er delt på 3, og det motsatte er å gange med 3.' },
    ],
  },
  {
    id: 'g7',
    title: 'Prosent fra bunnen',
    goal: 'Regne prosent i hodet.',
    screens: [
      { t: 'Prosent = hundredeler', p: ['$1\\% = \\frac{1}{100} = 0{,}01$. $25\\% = 0{,}25$. $100\\%$ er «alt».', 'Gjør prosent om til desimaltall: flytt kommaet to plasser til venstre.'] },
      { t: 'Finn $p\\%$ av et tall', p: ['$20\\%$ av $150$: $0{,}20\\cdot 150 = 30$.', '10 %-trikset: 10 % av 150 er 15 (flytt komma én plass). Da er 20 % det dobbelte, altså 30.'] },
      { t: 'Øke og minke', p: ['Øke 150 med 20 %: $150 + 30 = 180$. Eller raskere: $150\\cdot 1{,}20 = 180$.', 'Minke 150 med 20 %: $150\\cdot 0{,}80 = 120$. Tallet du ganger med ($1{,}20$ eller $0{,}80$), heter **vekstfaktor**.'] },
      { t: 'Hvor mange prosent?', p: ['«30 av 120, hvor mange prosent er det?» $\\frac{30}{120} = 0{,}25 = 25\\%$.', 'Del på **helheten**, altså det du sammenligner med.'] },
    ],
    quiz: [
      { q: 'Hva er $10\\%$ av $80$?', o: ['$8$', '$0{,}8$', '$800$', '$90$'], c: 0, why: 'Flytt kommaet én plass: $80 \\to 8$.', wrong: '10 % er en tiendedel: del på 10.' },
      { q: 'Hva er $25\\%$ av $60$?', o: ['$25$', '$15$', '$35$', '$2{,}4$'], c: 1, why: '$25\\% = \\frac14$, og $\\frac{60}{4} = 15$.', wrong: '25 % er en fjerdedel. Del på 4.' },
      { q: 'En vare til 200 kr settes ned 30 %. Ny pris?', o: ['$170$', '$230$', '$140$', '$60$'], c: 2, why: '30 % av 200 er 60. $200 - 60 = 140$. Eller $200\\cdot 0{,}70 = 140$.', wrong: 'Finn først 30 % av 200, og trekk det fra. 30 kr er ikke det samme som 30 %.' },
      { q: '18 av 72 elever sykler. Hvor mange prosent er det?', o: ['$18\\%$', '$54\\%$', '$40\\%$', '$25\\%$'], c: 3, why: '$\\frac{18}{72} = \\frac{1}{4} = 25\\%$.', wrong: 'Del delen på helheten: $\\frac{18}{72}$.' },
    ],
  },
  {
    id: 'g8',
    title: 'Potenser og kvadratrøtter',
    goal: 'Forstå $2^5$, $10^3$ og $\\sqrt{49}$.',
    screens: [
      { t: 'Potens = gjentatt ganging', p: ['$2^5 = 2\\cdot 2\\cdot 2\\cdot 2\\cdot 2 = 32$. Det lille tallet (eksponenten) sier **hvor mange ganger** du ganger.', '$10^3 = 1000$ (tre nuller). $x^1 = x$ og $x^0 = 1$.'] },
      { t: 'Kvadratrot = «baklengs kvadrat»', p: ['$\\sqrt{49}$ spør: hvilket tall ganget med seg selv gir 49? Svaret er $7$.', 'Kvadrattall du bør kunne: $1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144$.'] },
      { t: 'Når roten ikke går opp', p: ['$\\sqrt{50}$: $50 = 25\\cdot 2$, og $\\sqrt{25} = 5$. Derfor er $\\sqrt{50} = 5\\sqrt2$.', 'Overslag: $\\sqrt{50}$ er litt over 7, fordi $7^2 = 49$.'] },
      { t: 'Negativ eksponent', p: ['$2^{-3} = \\frac{1}{2^3} = \\frac18$. Minus i eksponenten betyr «1 delt på».', 'Det er ikke et negativt tall. $2^{-3}$ er positivt, bare lite.'] },
    ],
    quiz: [
      { q: 'Hva er $3^4$?', o: ['$81$', '$12$', '$64$', '$7$'], c: 0, why: '$3\\cdot3\\cdot3\\cdot3 = 81$.', wrong: '$3^4$ betyr 3 ganget med seg selv **fire** ganger. Det er ikke $3\\cdot 4$.' },
      { q: 'Hva er $\\sqrt{64}$?', o: ['$32$', '$8$', '$16$', '$6$'], c: 1, why: '$8\\cdot 8 = 64$.', wrong: 'Hvilket tall ganger seg selv gir 64? Kvadratrot er ikke å halvere.' },
      { q: 'Hva er $5^0$?', o: ['$0$', '$5$', '$1$', '$\\frac{1}{5}$'], c: 2, why: 'Alt (unntatt 0) opphøyd i 0 er 1.', wrong: 'Regelen er $a^0 = 1$, fordi $\\frac{a^n}{a^n} = 1$.' },
      { q: 'Hva er $2^{-2}$?', o: ['$-4$', '$-\\frac{1}{4}$', '$4$', '$\\frac{1}{4}$'], c: 3, why: '$2^{-2} = \\frac{1}{2^2} = \\frac14$.', wrong: 'Negativ eksponent betyr «1 delt på». Svaret er positivt.' },
    ],
  },
];

const KEY = 'bt.basics';
export function loadBasicsDone(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
}
export function markBasicDone(id: string) {
  const d = loadBasicsDone();
  d[id] = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
  } catch {
    /* ignore */
  }
}
export const nextBasic = () => BASICS.find((b) => !loadBasicsDone()[b.id]);
