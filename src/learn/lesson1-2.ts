import { polyDivide } from '../engine/mathutil';
import type { Lesson } from './types';
import { close, forAll, rint, rnd } from './verify';

export const lesson1: Lesson = {
  id: 'l1',
  n: 1,
  title: 'Tall, prosent og enheter',
  intro: 'Prosent er brøker med nevner 100. Nesten alt i dette temaet blir enkelt hvis du tenker på **vekstfaktorer**: én multiplikasjon per endring.',
  concepts: [
    {
      id: 'prosent',
      title: 'Prosent og vekstfaktor',
      gist: 'Øke med $p\\%$ = gange med $1 + \\frac{p}{100}$.',
      body: [
        'Den nye verdien er de opprinnelige $100\\%$ pluss (eller minus) $p\\%$. Øker du med $20\\%$, har du $120\\% = 1{,}2$ ganger så mye.',
        'Flere endringer etter hverandre: **gang faktorene**. $+10\\%$ og så $-10\\%$ gir $1{,}1 \\cdot 0{,}9 = 0{,}99$, altså $-1\\%$, ikke $0\\%$.',
        'Baklengs (finne opprinnelig verdi): **del** på vekstfaktoren. Pris etter $20\\%$ rabatt er $400$: $400 / 0{,}8 = 500$.',
      ],
      tpls: ['pct-successive', 'pct-reverse'],
    },
    {
      id: 'prosentpoeng',
      title: 'Prosentpoeng og relative sammenligninger',
      gist: 'Fra $2\\%$ til $3\\%$ er $1$ prosentpoeng, men $50\\%$ økning.',
      body: [
        '**Prosentpoeng** er en vanlig differanse mellom to prosenttall. **Prosentvis endring** sammenligner med utgangsverdien: $\\frac{3 - 2}{2} = 50\\%$.',
        '«A er $25\\%$ høyere enn B»: sett B $= 100$, da er A $= 125$. B er da $\\frac{25}{125} = 20\\%$ lavere enn A. Grunnlaget (det du deler på) har byttet.',
      ],
      tpls: ['pct-points', 'pct-relative'],
    },
    {
      id: 'rente',
      title: 'Renters rente',
      gist: 'Samme vekstfaktor hvert år: $K_n = K_0(1 + r)^n$.',
      body: [
        'Hvert år ganges beløpet med $1 + r$. Etter $n$ år er det ganget $n$ ganger, derfor potensen.',
        'Enkel rente (bare rente av startbeløpet) gir $K_0(1 + nr)$, som er mindre. Det er et typisk feilsvar.',
      ],
      tpls: ['pct-compound'],
    },
    {
      id: 'enheter',
      title: 'Enhetsomregning',
      gist: 'Gang med «1» i smart form, og kvadrer/kub faktoren for areal/volum.',
      body: [
        '$1 \\text{ m} = 100 \\text{ cm}$, så $1 \\text{ m}^2 = 100 \\cdot 100 = 10\\,000 \\text{ cm}^2$ og $1 \\text{ m}^3 = 10^6 \\text{ cm}^3$.',
        'Fart: $1 \\text{ m/s} = \\frac{3600 \\text{ m}}{1 \\text{ h}} = 3{,}6 \\text{ km/h}$. Fra km/h til m/s: del på $3{,}6$.',
        '$1 \\text{ L} = 1 \\text{ dm}^3 = 1000 \\text{ cm}^3$, og $1 \\text{ m}^3 = 1000 \\text{ L}$.',
      ],
      tpls: ['unit-conversion'],
    },
    {
      id: 'rater',
      title: 'Fart og arbeid',
      gist: 'Snittfart = total strekning / total tid. Arbeidsrater legges sammen.',
      body: [
        'Kjører du like langt med to farter, bruker du **lengst tid** på den laveste farten. Derfor er snittfarten lavere enn vanlig snitt: $\\frac{2v_1v_2}{v_1 + v_2}$.',
        'Arbeid: fyller A en tank på $3$ t, fyller A $\\frac13$ tank per time. Sammen fyller A og B $\\frac1{t_1} + \\frac1{t_2}$ per time, og tiden er det inverse.',
      ],
      tpls: ['word-avg-speed', 'word-work-rate'],
    },
    {
      id: 'blanding',
      title: 'Blandinger',
      gist: 'Mengden rent stoff før blanding = mengden etter.',
      body: ['Still opp: $\\frac{a}{100}x + \\frac{b}{100}y = \\frac{c}{100}(x + y)$ og løs for den ukjente. Konsentrasjonen etter ligger alltid mellom de to du blander.'],
      tpls: ['word-mixture'],
    },
    {
      id: 'folger',
      title: 'Tallfølger',
      gist: 'Aritmetisk: legg til $d$. Geometrisk: gang med $q$.',
      body: [
        'Aritmetisk: $a_n = a_1 + (n - 1)d$. Fra ledd 1 til ledd $n$ tar du $n - 1$ steg. Sum: antall ledd ganger snittet av første og siste.',
        'Geometrisk: $a_n = a_1 q^{n-1}$, og summen er $S_n = a_1\\frac{q^n - 1}{q - 1}$.',
      ],
      tpls: ['word-arith-seq', 'word-geom-seq'],
    },
  ],
  formulas: [
    { c: 'prosent', no: 'Prosent av', en: 'percentage of', tex: 'p\\% \\text{ av } x = \\frac{p}{100}\\,x', verify: () => close((25 / 100) * 80, 20) },
    { c: 'prosent', no: 'Vekstfaktor', en: 'growth factor', tex: 'x_{\\text{ny}} = x\\left(1 \\pm \\frac{p}{100}\\right)', verify: () => forAll(50, () => { const x = rnd(1, 1000), p = rnd(0, 90); return close(x + (p / 100) * x, x * (1 + p / 100)) && close(x - (p / 100) * x, x * (1 - p / 100)); }) },
    { c: 'prosent', no: 'Prosentvis endring', en: 'percentage change', tex: '\\frac{\\text{ny} - \\text{gammel}}{\\text{gammel}}\\cdot 100\\%', verify: () => forAll(50, () => { const g = rnd(1, 100), p = rnd(-50, 50); return close(((g * (1 + p / 100) - g) / g) * 100, p); }) },
    { c: 'prosent', no: 'Flere endringer', en: 'successive changes', tex: 'x\\,(1 + r_1)(1 + r_2)', verify: () => forAll(50, () => { const x = rnd(1, 100), a = rnd(-0.5, 0.5), b = rnd(-0.5, 0.5); let v = x; v += v * a; v += v * b; return close(v, x * (1 + a) * (1 + b)); }) },
    { c: 'prosentpoeng', no: 'Omvendt sammenligning', en: '"p % more" ⇒ "less by"', tex: 'A = B(1 + p) \\Rightarrow B = A\\left(1 - \\frac{p}{1 + p}\\right)', verify: () => forAll(50, () => { const B = rnd(1, 100), p = rnd(0, 3); const A = B * (1 + p); return close(A * (1 - p / (1 + p)), B); }) },
    { c: 'rente', no: 'Renters rente', en: 'compound interest', tex: 'K_n = K_0(1 + r)^n', verify: () => forAll(30, () => { const K = rnd(1, 1000), r = rnd(0, 0.3), n = rint(1, 10); let v = K; for (let i = 0; i < n; i++) v *= 1 + r; return close(v, K * (1 + r) ** n); }) },
    { c: 'enheter', no: 'Fart', en: 'speed conversion', tex: '1 \\text{ m/s} = 3{,}6 \\text{ km/h}', verify: () => close((1 / 1000) * 3600, 3.6) },
    { c: 'enheter', no: 'Areal og volum', en: 'area & volume units', tex: '1 \\text{ m}^2 = 10^4 \\text{ cm}^2,\\quad 1 \\text{ m}^3 = 10^6 \\text{ cm}^3', verify: () => 100 ** 2 === 1e4 && 100 ** 3 === 1e6 },
    { c: 'enheter', no: 'Liter', en: 'litre', tex: '1 \\text{ L} = 1 \\text{ dm}^3 = 1000 \\text{ cm}^3', verify: () => 10 ** 3 === 1000 },
    { c: 'rater', no: 'Snittfart tur–retur', en: 'average speed (round trip)', tex: '\\bar v = \\frac{2v_1v_2}{v_1 + v_2}', verify: () => forAll(50, () => { const d = rnd(1, 100), a = rnd(1, 100), b = rnd(1, 100); return close((2 * d) / (d / a + d / b), (2 * a * b) / (a + b)); }) },
    { c: 'rater', no: 'Arbeid sammen', en: 'combined work rate', tex: '\\frac{1}{t} = \\frac{1}{t_1} + \\frac{1}{t_2} \\;\\Rightarrow\\; t = \\frac{t_1t_2}{t_1 + t_2}', verify: () => forAll(50, () => { const a = rnd(0.5, 20), b = rnd(0.5, 20); return close(1 / (1 / a + 1 / b), (a * b) / (a + b)); }) },
    { c: 'blanding', no: 'Blanding', en: 'mixture', tex: 'c = \\frac{a\\,x + b\\,y}{x + y}', verify: () => forAll(50, () => { const a = rnd(0, 100), b = rnd(0, 100), x = rnd(0.1, 50), y = rnd(0.1, 50); const c = (a * x + b * y) / (x + y); return c >= Math.min(a, b) - 1e-9 && c <= Math.max(a, b) + 1e-9; }) },
    { c: 'folger', no: 'Aritmetisk følge', en: 'arithmetic sequence', tex: 'a_n = a_1 + (n - 1)d,\\quad S_n = \\frac{n(a_1 + a_n)}{2}', verify: () => forAll(30, () => { const a = rint(-20, 20), d = rint(-5, 5), n = rint(1, 30); let s = 0; for (let i = 0; i < n; i++) s += a + i * d; return close(s, (n * (a + a + (n - 1) * d)) / 2); }) },
    { c: 'folger', no: 'Geometrisk følge', en: 'geometric sequence', tex: 'a_n = a_1 q^{n-1},\\quad S_n = a_1\\frac{q^n - 1}{q - 1}', verify: () => forAll(30, () => { const a = rnd(-5, 5), q = rnd(1.1, 3), n = rint(1, 12); let s = 0; for (let i = 0; i < n; i++) s += a * q ** i; return close(s, (a * (q ** n - 1)) / (q - 1), 1e-8); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'unit-conversion', method: 'Skriv om én enhet om gangen, og tenk på om svaret skal bli større eller mindre tall.' },
    { level: 'Middels', tpl: 'pct-reverse', method: 'Ny pris = opprinnelig · vekstfaktor. Baklengs: del på vekstfaktoren.' },
    { level: 'Testnivå', tpl: 'pct-relative', method: 'Sett den ene verdien til 100, regn ut den andre, og del på riktig grunnlag.' },
  ],
  traps: [
    { c: 'prosent', title: 'Prosenter kan ikke legges sammen', text: '$+20\\%$ og så $-20\\%$ gir $1{,}2 \\cdot 0{,}8 = 0{,}96$, altså $-4\\%$.' },
    { c: 'prosent', title: 'Baklengs prosent', text: 'Etter $25\\%$ økning koster noe $500$. Det opprinnelige er **ikke** $500 - 25\\%$ av $500$, men $500 / 1{,}25 = 400$.' },
    { c: 'prosentpoeng', title: 'Prosent vs. prosentpoeng', text: 'Spørsmål om «percentage points» vil ha differansen. «Percent» vil ha den relative endringen.' },
    { c: 'rater', title: 'Snittfart', text: 'Snittfart tur–retur er aldri det vanlige snittet av fartene. Snittet er et ferdiglaget feilsvar.' },
    { c: 'enheter', title: 'Areal- og volumenheter', text: 'Faktoren må kvadreres eller kubes: $1\\text{ m}^2$ er $10\\,000\\text{ cm}^2$, ikke $100$.' },
    { c: 'enheter', title: 'Timer og minutter', text: '$1$ t $30$ min $= 1{,}5$ t, ikke $1{,}3$ t.' },
  ],
  speed: [
    { title: 'Start med 100', text: 'Ukjent startverdi? Sett den til $100$. Da blir prosentregningen hoderegning.' },
    { title: 'Test alternativene baklengs', text: 'Ved «hva var prisen før?» tar du hvert alternativ, gjør endringen og ser hvilket som gir tallet i oppgaven.' },
    { title: 'Størrelsesorden', text: 'Ved enhetsomregning kan du ofte utelukke 3 av 5 alternativer bare ved å spørre om svaret skal være større eller mindre.' },
    { title: 'Snittfart ligger under snittet', text: 'Svaret må ligge litt under det vanlige snittet av fartene. Det utelukker ofte alle alternativer unntatt ett.' },
  ],
  check: ['pct-successive', 'pct-points', 'word-avg-speed', 'pct-compound', 'word-work-rate'],
};

export const lesson2: Lesson = {
  id: 'l2',
  n: 2,
  title: 'Potenser, røtter og polynomer',
  intro: 'Potensreglene er bare **telling av faktorer**. Røtter er potenser med brøk som eksponent. Polynomer er summer av potenser.',
  concepts: [
    {
      id: 'potenser',
      title: 'Potensregler',
      gist: '$a^m \\cdot a^n = a^{m+n}$ fordi du teller faktorer.',
      body: [
        '$a^3 \\cdot a^2 = (a\\cdot a\\cdot a)(a\\cdot a) = a^5$. Ganger du, legger du sammen eksponentene. Deler du, trekker du fra. $(a^3)^2 = a^3\\cdot a^3 = a^6$: her ganger du eksponentene.',
        '$a^0 = 1$ fordi $\\frac{a^n}{a^n} = a^{n-n}$. På samme måte er $a^{-n} = \\frac{1}{a^n}$.',
        'Fortegn: $(-2)^3 = -8$ (odde potens), $(-2)^4 = 16$ (jevn potens). Men $-2^4 = -16$, fordi potensen regnes før minus.',
      ],
      tpls: ['alg-exponents'],
    },
    {
      id: 'rotter',
      title: 'Røtter',
      gist: '$\\sqrt{a} = a^{1/2}$. Trekk ut kvadrattall for å forenkle.',
      body: [
        '$\\sqrt{ab} = \\sqrt{a}\\sqrt{b}$, så $\\sqrt{72} = \\sqrt{36\\cdot 2} = 6\\sqrt{2}$. Når røttene har samme radikand, kan de adderes: $6\\sqrt2 + \\sqrt2 = 7\\sqrt2$.',
        'Men $\\sqrt{a + b} \\neq \\sqrt{a} + \\sqrt{b}$. Prøv med $\\sqrt{9 + 16} = 5$, mens $3 + 4 = 7$.',
        'Rot i nevneren? Gang over og under med **konjugatet**: $(\\sqrt p - \\sqrt q)(\\sqrt p + \\sqrt q) = p - q$, og da forsvinner rota.',
      ],
      tpls: ['alg-radicals', 'alg-rationalize'],
    },
    {
      id: 'kvadratsetninger',
      title: 'Kvadratsetningene',
      gist: '$(a + b)^2 = a^2 + 2ab + b^2$. Ikke glem midtleddet.',
      body: [
        'Gang ut: $(a+b)(a+b) = a^2 + ab + ba + b^2$. Konjugatsetningen: $(a+b)(a-b) = a^2 - b^2$.',
        'Brukt baklengs: kjenner du $x + y$ og $xy$, er $x^2 + y^2 = (x+y)^2 - 2xy$ og $(x - y)^2 = (x+y)^2 - 4xy$. Du trenger ikke finne $x$ og $y$.',
      ],
      tpls: ['alg-identity'],
    },
    {
      id: 'polynomer',
      title: 'Polynomer og forkorting',
      gist: 'Faktoriser teller og nevner. Bare felles **faktorer** kan strykes.',
      body: [
        'Et polynom er en sum av ledd $ax^n$. Graden er høyeste eksponent. Å evaluere betyr å sette inn tallet i **parentes**: $p(-2)$ med $x^3$ gir $(-2)^3 = -8$.',
        'Faktorisering av $x^2 + sx + p$: finn to tall med sum $s$ og produkt $p$. For eksempel $x^2 + 5x + 6 = (x+2)(x+3)$.',
        'Forkorting: $\\frac{(x-1)(x+1)}{(x+1)(x+7)} = \\frac{x-1}{x+7}$ (for $x \\neq -1, -7$). Ledd i en sum kan aldri strykes.',
      ],
      tpls: ['alg-poly-eval', 'alg-rational-simplify'],
    },
    {
      id: 'restsetning',
      title: 'Restsetningen',
      gist: 'Resten når $p(x)$ deles på $x - a$, er $p(a)$.',
      body: [
        'Divisjon gir $p(x) = (x - a)q(x) + R$. Setter du inn $x = a$, blir første ledd $0$, så $R = p(a)$.',
        'Er $p(a) = 0$, går divisjonen opp, og da er $(x - a)$ en **faktor**. Merk at $x + 2 = x - (-2)$, så der er $a = -2$.',
      ],
      tpls: ['alg-remainder'],
    },
  ],
  formulas: [
    { c: 'potenser', no: 'Produkt og kvotient', en: 'product / quotient rule', tex: 'a^m a^n = a^{m+n},\\quad \\frac{a^m}{a^n} = a^{m-n}', verify: () => forAll(50, () => { const a = rnd(0.5, 3), m = rint(-5, 5), n = rint(-5, 5); return close(a ** m * a ** n, a ** (m + n)) && close(a ** m / a ** n, a ** (m - n)); }) },
    { c: 'potenser', no: 'Potens av potens', en: 'power of a power', tex: '(a^m)^n = a^{mn}', verify: () => forAll(50, () => { const a = rnd(0.5, 2), m = rint(-4, 4), n = rint(-4, 4); return close((a ** m) ** n, a ** (m * n)); }) },
    { c: 'potenser', no: 'Null og negativ eksponent', en: 'zero / negative exponent', tex: 'a^0 = 1,\\quad a^{-n} = \\frac{1}{a^n}', verify: () => forAll(50, () => { const a = rnd(0.1, 9), n = rint(1, 6); return a ** 0 === 1 && close(a ** -n, 1 / a ** n); }) },
    { c: 'potenser', no: 'Produkt i grunntallet', en: 'power of a product', tex: '(ab)^n = a^n b^n,\\quad \\left(\\frac{a}{b}\\right)^n = \\frac{a^n}{b^n}', verify: () => forAll(50, () => { const a = rnd(0.2, 4), b = rnd(0.2, 4), n = rint(-4, 4); return close((a * b) ** n, a ** n * b ** n) && close((a / b) ** n, a ** n / b ** n); }) },
    { c: 'rotter', no: 'Rot som potens', en: 'radical as exponent', tex: '\\sqrt[n]{a^m} = a^{m/n}', verify: () => forAll(50, () => { const a = rnd(0.1, 20), m = rint(1, 5), n = rint(2, 4); return close(Math.pow(a ** m, 1 / n), a ** (m / n)); }) },
    { c: 'rotter', no: 'Rot av produkt', en: 'product of radicals', tex: '\\sqrt{ab} = \\sqrt{a}\\,\\sqrt{b}\\quad (a, b \\ge 0)', verify: () => forAll(50, () => { const a = rnd(0, 100), b = rnd(0, 100); return close(Math.sqrt(a * b), Math.sqrt(a) * Math.sqrt(b)); }) },
    { c: 'rotter', no: 'Konjugat', en: 'conjugate', tex: '\\frac{1}{\\sqrt p - \\sqrt q} = \\frac{\\sqrt p + \\sqrt q}{p - q}', verify: () => forAll(50, () => { const p = rnd(2, 50), q = rnd(0.1, 1.9); return close(1 / (Math.sqrt(p) - Math.sqrt(q)), (Math.sqrt(p) + Math.sqrt(q)) / (p - q)); }) },
    { c: 'kvadratsetninger', no: 'Kvadratsetningene', en: 'square of a sum / difference', tex: '(a \\pm b)^2 = a^2 \\pm 2ab + b^2', verify: () => forAll(50, () => { const a = rnd(-9, 9), b = rnd(-9, 9); return close((a + b) ** 2, a * a + 2 * a * b + b * b) && close((a - b) ** 2, a * a - 2 * a * b + b * b); }) },
    { c: 'kvadratsetninger', no: 'Konjugatsetningen', en: 'difference of squares', tex: '(a + b)(a - b) = a^2 - b^2', verify: () => forAll(50, () => { const a = rnd(-9, 9), b = rnd(-9, 9); return close((a + b) * (a - b), a * a - b * b); }) },
    { c: 'kvadratsetninger', no: 'Sum og produkt', en: 'identities with $x + y$, $xy$', tex: 'x^2 + y^2 = (x+y)^2 - 2xy,\\quad (x - y)^2 = (x+y)^2 - 4xy', verify: () => forAll(50, () => { const x = rnd(-9, 9), y = rnd(-9, 9); return close(x * x + y * y, (x + y) ** 2 - 2 * x * y) && close((x - y) ** 2, (x + y) ** 2 - 4 * x * y); }) },
    { c: 'kvadratsetninger', no: 'Kubiske identiteter', en: 'sum of cubes', tex: 'x^3 + y^3 = (x + y)^3 - 3xy(x + y)', verify: () => forAll(50, () => { const x = rnd(-5, 5), y = rnd(-5, 5); return close(x ** 3 + y ** 3, (x + y) ** 3 - 3 * x * y * (x + y), 1e-8); }) },
    { c: 'polynomer', no: 'Faktorisering', en: 'factoring a quadratic', tex: 'x^2 + (p + q)x + pq = (x + p)(x + q)', verify: () => forAll(50, () => { const x = rnd(-9, 9), p = rnd(-9, 9), q = rnd(-9, 9); return close(x * x + (p + q) * x + p * q, (x + p) * (x + q)); }) },
    { c: 'restsetning', no: 'Restsetningen', en: 'remainder theorem', tex: 'p(x) = (x - a)\\,q(x) + p(a)', verify: () => forAll(50, () => { const c = [rint(1, 5), rint(-5, 5), rint(-5, 5), rint(-5, 5)], a = rint(-4, 4); const p = (x: number) => ((c[0] * x + c[1]) * x + c[2]) * x + c[3]; const [q, rem] = polyDivide(c, [1, -a]); const x = rnd(-3, 3); const qx = (q[0] * x + q[1]) * x + q[2]; return close(rem[0], p(a)) && close(p(x), (x - a) * qx + p(a)); }) },
  ],
  examples: [
    { level: 'Lett', tpl: 'alg-exponents', method: 'Samle alt til én potens av $x$ og hold styr på eksponentene: gange, legge sammen eller trekke fra.' },
    { level: 'Middels', tpl: 'alg-radicals', method: 'Finn største kvadrattall i hver rot, trekk det ut, og legg sammen like røtter.' },
    { level: 'Testnivå', tpl: 'alg-rational-simplify', method: 'Faktoriser teller (konjugatsetningen) og nevner (sum/produkt), og stryk felles faktor.' },
  ],
  traps: [
    { c: 'potenser', title: 'Minus og potens', text: '$-3^2 = -9$, men $(-3)^2 = 9$. Sett negative tall i parentes når du setter inn.' },
    { c: 'potenser', title: 'Legge sammen potenser', text: '$x^2 + x^3$ kan **ikke** slås sammen. Eksponentreglene gjelder bare ved gange og dele.' },
    { c: 'rotter', title: 'Rot av en sum', text: '$\\sqrt{a^2 + b^2} \\neq a + b$. Rota av en sum kan ikke deles opp.' },
    { c: 'polynomer', title: 'Stryke ledd', text: '$\\frac{x + 2}{x} \\neq 2$. Du kan bare stryke faktorer som står ganget med hele telleren og hele nevneren.' },
    { c: 'restsetning', title: 'Fortegn i restsetningen', text: 'Ved deling på $x + 3$ setter du inn $x = -3$, ikke $3$.' },
  ],
  speed: [
    { title: 'Sett inn et tall', text: 'Ved «forenkle uttrykket»: sett $x = 2$ (eller $x = 0{,}5$) i oppgaven og i alternativene. Det alternativet som gir samme verdi, er riktig.' },
    { title: 'Overslag på røtter', text: '$\\sqrt{2} \\approx 1{,}41$, $\\sqrt{3} \\approx 1{,}73$. Regn ut omtrentlig verdi og sammenlign med alternativene.' },
    { title: 'Restsetningen er raskere enn polynomdivisjon', text: 'Skal du bare ha resten, setter du inn ett tall. Du trenger aldri å dele ut polynomet.' },
  ],
  check: ['alg-poly-eval', 'alg-remainder', 'alg-identity', 'alg-rationalize', 'alg-exponents'],
};
