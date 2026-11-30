import { num, numPlain } from '../../lib/fmt';
import { N, P, st, w } from '../opt';
import { approx } from '../mathutil';
import type { Template } from '../types';

const EUR = '\\text{ €}';
const f = (p: number) => num(1 + p / 100, 4); // growth factor as text

/** statements about a, b used by num-order */
const ORDER_STMTS: { tex: string; p: (a: number, b: number) => boolean }[] = [
  { tex: 'a^2 < b^2', p: (a, b) => a * a < b * b },
  { tex: 'a^2 > b^2', p: (a, b) => a * a > b * b },
  { tex: '\\dfrac{1}{a} > \\dfrac{1}{b}', p: (a, b) => 1 / a > 1 / b },
  { tex: '\\dfrac{1}{a} < \\dfrac{1}{b}', p: (a, b) => 1 / a < 1 / b },
  { tex: 'ab > 0', p: (a, b) => a * b > 0 },
  { tex: 'ab < 0', p: (a, b) => a * b < 0 },
  { tex: 'a + b > 0', p: (a, b) => a + b > 0 },
  { tex: 'a + b < 0', p: (a, b) => a + b < 0 },
  { tex: '-a > -b', p: (a, b) => -a > -b },
  { tex: '-a < -b', p: (a, b) => -a < -b },
  { tex: '\\dfrac{a}{b} > 1', p: (a, b) => a / b > 1 },
  { tex: '\\dfrac{a}{b} < 1', p: (a, b) => a / b < 1 },
  { tex: 'b - a < 0', p: (a, b) => b - a < 0 },
  { tex: 'a^3 > b^3', p: (a, b) => a ** 3 > b ** 3 },
];

export const percent: Template[] = [
  {
    id: 'num-order',
    topic: 'percent',
    name: 'Regneregler for ulikheter (reelle tall)',
    levels: [1, 2, 3],
    gen(r, level) {
      const cond = [
        { tex: '0 < a < b', ok: (a: number, b: number) => 0 < a && a < b },
        { tex: 'a < b < 0', ok: (a: number, b: number) => a < b && b < 0 },
        { tex: 'a < 0 < b \\text{ and } |a| > |b|', ok: (a: number, b: number) => a < 0 && 0 < b && Math.abs(a) > Math.abs(b) },
      ][level - 1];
      const pts: [number, number][] = [];
      for (let a = -12; a <= 12; a++) for (let b = -12; b <= 12; b++) if (a !== 0 && b !== 0 && cond.ok(a, b)) pts.push([a, b]);
      const always = ORDER_STMTS.filter((s) => pts.every(([a, b]) => s.p(a, b)));
      const notAlways = ORDER_STMTS.filter((s) => !pts.every(([a, b]) => s.p(a, b)));
      const c = r.pick(always);
      const ds = r.shuffle([...notAlways]).slice(0, 4);
      const counter = (s: (typeof ORDER_STMTS)[0]) => pts.filter(([a, b]) => !s.p(a, b)).sort((x, y) => Math.abs(x[0]) + Math.abs(x[1]) - Math.abs(y[0]) - Math.abs(y[1]))[0];
      const ex = pts.find(([a, b]) => Math.abs(a) <= 4 && Math.abs(b) <= 4) ?? pts[0];
      return {
        prompt: `If $${cond.tex}$, which of the following must be true?`,
        correct: { text: `$${c.tex}$`, key: 'l:' + c.tex },
        distractors: ds.map((s) => {
          const [a, b] = counter(s);
          return w({ text: `$${s.tex}$`, key: 'l:' + s.tex }, `Moteksempel: $a = ${a}$, $b = ${b}$ oppfyller $${cond.tex}$, men $${s.tex}$ stemmer ikke da. Det er nok med ett moteksempel for å utelukke et «must be true»-alternativ.`);
        }),
        explanation: [
          st(`Velg konkrete tall som oppfyller betingelsen, for eksempel $a = ${ex[0]}$, $b = ${ex[1]}$.`, `Med tall i stedet for bokstaver ser du raskt hvilke påstander som feiler. På testen er dette ofte den raskeste metoden.`),
          st(`Test hvert alternativ med tallene. Et alternativ som feiler for ett tallpar, kan ikke være «alltid sant».`, `«Must be true» krever at påstanden holder for **alle** tall som passer betingelsen.`),
          st(`$${c.tex}$ holder alltid: ${level === 1 ? 'for positive tall bevares rekkefølgen ved kvadrering, mens den snus ved $\\frac1x$ og ved ganging med $-1$.' : level === 2 ? 'for negative tall snus rekkefølgen ved kvadrering (størst absoluttverdi gir størst kvadrat), og produktet av to negative tall er positivt.' : 'med ulike fortegn er produktet negativt, og når $|a| > |b|$, bestemmer $a$ fortegnet til summen.'}`, `Regel: ganging eller deling med et negativt tall snur ulikheten.`),
        ],
        check: () => {
          // re-sample with random reals
          for (let i = 0; i < 400; i++) {
            const a = (Math.random() - 0.5) * 40, b = (Math.random() - 0.5) * 40;
            if (!cond.ok(a, b)) continue;
            if (!c.p(a, b)) return false;
          }
          return ds.every((s) => !!counter(s));
        },
      };
    },
  },
  {
    id: 'pct-successive',
    topic: 'percent',
    name: 'Prosentvise endringer',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const X = r.pick([80, 120, 200, 250, 400, 500, 600, 1000]), p = r.pick([10, 20, 25, 50]);
        const up = r.bool();
        const s = up ? 1 : -1;
        const ans = X * (1 + (s * p) / 100);
        return {
          prompt: `A price of €${X} ${up ? 'increases' : 'decreases'} by ${p}%. What is the new price?`,
          correct: N(ans, 2, EUR),
          distractors: [
            w(N(X + s * p, 2, EUR), `Du har lagt til/trukket fra $${p}$ som et vanlig tall. Men $${p}\\%$ betyr $${p}$ hundredeler av $${X}$, altså $${num((X * p) / 100)}$.`),
            w(N((X * p) / 100, 2, EUR), `$${num((X * p) / 100)}$ er bare selve endringen ($${p}\\%$ av $${X}$). Du må ${up ? 'legge den til' : 'trekke den fra'} den gamle prisen.`),
            w(N(X * (1 - (s * p) / 100), 2, EUR), `Du har gått feil vei: prisen skal ${up ? 'øke' : 'synke'}, ikke ${up ? 'synke' : 'øke'}.`),
            w(N(X * (1 + (2 * s * p) / 100), 2, EUR), `Du har tatt med endringen to ganger.`),
          ],
          explanation: [
            st(`Finn endringen: $${p}\\%$ av $${X}$ er $\\frac{${p}}{100}\\cdot ${X} = ${num((X * p) / 100)}$.`, `«Prosent» betyr «per hundre», så $${p}\\%$ er $${p}$ hundredeler.`),
            st(`${up ? 'Legg til' : 'Trekk fra'}: $${X} ${up ? '+' : '-'} ${num((X * p) / 100)} = ${num(ans)}$.`, `Prisen ${up ? 'øker' : 'synker'}, så endringen skal ${up ? 'legges til' : 'trekkes fra'}.`),
            st(`Raskere: gang med vekstfaktoren $${f(s * p)}$: $${X}\\cdot ${f(s * p)} = ${num(ans)}$.`, `Den nye prisen er $${100 + s * p}\\%$ av den gamle. Det gir én multiplikasjon i stedet for to steg.`),
          ],
          check: () => approx(X + (s * X * p) / 100, ans),
        };
      }
      const changes = level === 2 ? 2 : 3;
      const pool = [10, 20, 25, 50];
      let ps: number[];
      do ps = Array.from({ length: changes }, () => r.pick(pool) * r.sign());
      while (level === 2 ? Math.sign(ps[0]) === Math.sign(ps[1]) : Math.abs(ps.reduce((a, b) => a + b, 0)) > 40);
      const factor = ps.reduce((a, p) => a * (1 + p / 100), 1);
      const net = (factor - 1) * 100;
      const sum = ps.reduce((a, b) => a + b, 0);
      const word = (p: number) => `${p > 0 ? 'increases' : 'decreases'} by ${Math.abs(p)}%`;
      const facts = ps.map((p) => f(p)).join('\\cdot ');
      return {
        prompt: `A price ${ps.map(word).join(', then ')}. What is the overall percentage change? (negative = decrease)`,
        correct: P(net, 2),
        distractors: [
          w(P(sum, 2), `Du har lagt sammen prosentene ($${ps.join(' + ').replace(/\+ -/g, '- ')} = ${sum}$). Det går ikke, fordi hver endring regnes av en **ny** verdi.`),
          w(P(-net, 2), `Riktig størrelse, men feil fortegn: produktet av faktorene er ${factor < 1 ? 'mindre' : 'større'} enn $1$, så prisen har ${factor < 1 ? 'sunket' : 'økt'}.`),
          w(P(ps.reduce((a, b) => a + Math.abs(b), 0), 2), `Du har lagt sammen alle prosentene uten fortegn. Både økninger og nedganger må med, og de må ganges, ikke legges sammen.`),
          w(P(2 * sum - net, 2), `Du har fått med «kryssleddet» (prosent av prosent), men med feil fortegn. Gang vekstfaktorene direkte, så unngår du det.`),
          w(P(net + 10, 2), `Sjekk multiplikasjonen av vekstfaktorene igjen.`),
        ],
        fallback: (i) => w(P(net + (i + 1) * 5, 2), `Et tall i nærheten av riktig svar. Gang vekstfaktorene for å få det eksakte.`),
        explanation: [
          st(`Gjør hver endring om til en vekstfaktor: ${ps.map((p) => `$${p > 0 ? '+' : '-'}${Math.abs(p)}\\% \\to ${f(p)}$`).join(', ')}.`, `Etter en økning på $p\\%$ har du $(100 + p)\\%$ av det du hadde. Det er det samme som å gange med $1 + \\frac{p}{100}$.`),
          st(`Gang faktorene: $${facts} = ${num(factor, 4)}$.`, `Den andre endringen regnes av den nye prisen, ikke den opprinnelige. Derfor ganger vi faktorene i stedet for å legge sammen prosentene.`),
          st(`$${num(factor, 4)} - 1 = ${num(factor - 1, 4)}$, altså $${num(net, 2)}\\%$.`, `En faktor under $1$ betyr nedgang, og en over $1$ betyr økning.`),
        ],
        check: () => {
          let v = 100;
          for (const p of ps) v += (v * p) / 100;
          return approx(v - 100, net);
        },
      };
    },
  },
  {
    id: 'pct-reverse',
    topic: 'percent',
    name: 'Baklengs prosent',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const orig = r.int(2, 20) * 100;
        const a = r.pick([10, 20, 25, 50]), b = r.pick([10, 20, 25]);
        const X = (orig * (100 + a) * (100 - b)) / 10000;
        const F = ((100 + a) * (100 - b)) / 10000;
        return {
          prompt: `A jacket's price was raised by ${a}% and then reduced by ${b}% in a sale. It now costs €${numPlain(X)}. What was the original price?`,
          correct: N(orig, 2, EUR),
          distractors: [
            w(N((X * 100) / (100 + a - b), 2, EUR), `Du slo sammen endringene til $${a - b}\\%$. Prosentendringer kan ikke legges sammen, de må ganges: $${f(a)}\\cdot ${f(-b)} = ${num(F, 4)}$.`),
            w(N(X * (1 - a / 100) * (1 + b / 100), 2, EUR), `Du har snudd endringene ved å ta prosentene av den **nye** prisen. Baklengs skal du **dele** på vekstfaktorene.`),
            w(N(X, 2, EUR), `Dette er dagens pris. Spørsmålet gjelder prisen før begge endringene.`),
            w(N(X / (1 + a / 100), 2, EUR), `Du har bare tatt hensyn til økningen og glemt rabatten.`),
          ],
          explanation: [
            st(`Total vekstfaktor: $${f(a)}\\cdot ${f(-b)} = ${num(F, 4)}$.`, `Først ganges prisen med $${f(a)}$, så med $${f(-b)}$.`),
            st(`$x\\cdot ${num(F, 4)} = ${num(X)}$.`, `Vi kaller den ukjente originalprisen $x$.`),
            st(`$x = ${num(X)} / ${num(F, 4)} = ${num(orig)}$ €.`, `Å dele er det motsatte av å gange. Slik går vi baklengs.`),
          ],
          check: () => approx(orig * (1 + a / 100) * (1 - b / 100), X),
        };
      }
      const p = level === 1 ? r.pick([10, 20, 25, 50]) : r.pick([10, 20, 25, 40, 50, 60, 15, 30]);
      const up = level === 1 ? false : r.bool(0.4);
      const orig = level === 1 ? r.int(2, 20) * 20 : r.int(4, 40) * 20;
      const s = up ? 1 : -1;
      const X = (orig * (100 + s * p)) / 100;
      return {
        prompt: up ? `After a ${p}% price increase, a jacket costs €${numPlain(X)}. What did it cost before the increase?` : `After a ${p}% discount, a jacket costs €${numPlain(X)}. What was the original price?`,
        correct: N(orig, 2, EUR),
        distractors: [
          w(N((X * (100 - s * p)) / 100, 2, EUR), `Du tok $${p}\\%$ av den **nye** prisen og ${up ? 'trakk det fra' : 'la det til'}. Men $${p}\\%$ var regnet av den **gamle** prisen, så du må dele på vekstfaktoren.`),
          w(N(X - s * p, 2, EUR), `Du har ${up ? 'trukket fra' : 'lagt til'} $${p}$ kroner/euro. Prosent er en andel, ikke et fast beløp.`),
          w(N(X / (1 - (s * p) / 100), 2, EUR), `Du har delt på feil vekstfaktor. Det skal være $${f(s * p)}$, ikke $${f(-s * p)}$.`),
          w(N(X, 2, EUR), `Dette er prisen **etter** endringen.`),
        ],
        explanation: [
          st(`Den nye prisen er $${100 + s * p}\\%$ av den opprinnelige: $x\\cdot ${f(s * p)} = ${num(X)}$.`, `${up ? 'En økning' : 'En rabatt'} på $${p}\\%$ gir $${100 + s * p}\\%$ igjen. Det er utgangspunktet for likningen.`),
          st(`Del på vekstfaktoren: $x = ${num(X)} / ${f(s * p)} = ${num(orig)}$ €.`, `Vi vil finne $x$, og deling opphever gangingen.`),
          st(`Sjekk: $${num(orig)}\\cdot ${f(s * p)} = ${num(X)}$ ✓.`, `Det tar to sekunder å sette svaret inn i oppgaven og se at det stemmer.`),
        ],
        check: () => approx((orig * (100 + s * p)) / 100, X),
      };
    },
  },
  {
    id: 'pct-points',
    topic: 'percent',
    name: 'Prosent og prosentpoeng',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const a = r.pick([4, 5, 8, 10, 12, 20]), q = r.pick([25, 50, 20, 10]);
        const b = a * (1 + q / 100);
        return {
          prompt: `An unemployment rate of ${a}% rises by ${q}% (relative increase). What is the new rate?`,
          correct: P(b, 2),
          distractors: [
            w(P(a + q, 2), `Du har lagt $${q}$ prosentpoeng til raten. «Øker med $${q}\\%$» er en **relativ** økning: raten skal ganges med $${f(q)}$.`),
            w(P(a * q / 100, 2), `$${num(a * q / 100)}$ er bare selve økningen i prosentpoeng. Du må legge den til den gamle raten.`),
            w(P(a + q / 10, 2), `Her er det regnet med feil andel av $${q}$.`),
            w(P(a * (1 - q / 100), 2), `Du har latt raten synke i stedet for å øke.`),
          ],
          explanation: [
            st(`En relativ økning på $${q}\\%$ betyr å gange med $${f(q)}$.`, `Det står «rises by $${q}\\%$», ikke «by $${q}$ percentage points».`),
            st(`$${a}\\% \\cdot ${f(q)} = ${num(b)}\\%$.`, `Økningen er $${q}\\%$ **av** $${a}\\%$, altså $${num(b - a)}$ prosentpoeng.`),
          ],
          check: () => approx(a + (a * q) / 100, b),
        };
      }
      let a, b;
      do [a, b] = level === 1 ? [r.int(1, 10) * 2, r.int(1, 10) * 2] : [r.int(2, 30), r.int(2, 40)];
      while (a === b || Math.abs(b - a) < 2 || (level === 1 && (100 * (b - a)) % a !== 0));
      const askPct = level === 1 ? r.bool(0.4) : r.bool();
      const pp = b - a, rel = ((b - a) / a) * 100;
      const PP = '\\text{ p.p.}';
      return {
        prompt: `An interest rate changes from ${a}% to ${b}%. By how much has it changed in ${askPct ? 'percent (relative change)' : 'percentage points'}?`,
        correct: askPct ? P(rel, 2) : N(pp, 2, PP),
        distractors: askPct
          ? [
              w(P(pp, 2), `$${pp}$ er endringen i **prosentpoeng** (vanlig differanse). Prosentvis endring skal sammenlignes med startverdien $${a}$.`),
              w(P(((b - a) / b) * 100, 2), `Du delte på den **nye** verdien $${b}$. Prosentvis endring deler på den **gamle** verdien.`),
              w(P((b / a) * 100, 2), `$\\frac{${b}}{${a}}$ forteller hvor mange prosent den nye er **av** den gamle. Endringen er dette minus $100\\%$.`),
              w(P(-rel, 2), `Feil fortegn: raten gikk ${b > a ? 'opp' : 'ned'}.`),
            ]
          : [
              w(N(rel, 2, PP), `Dette er den **relative** endringen i prosent. Prosentpoeng er bare differansen $${b} - ${a}$.`),
              w(N(-pp, 2, PP), `Feil fortegn: raten gikk ${b > a ? 'opp' : 'ned'}.`),
              w(N(((b - a) / b) * 100, 2, PP), `Du har regnet ut en relativ endring (og delt på den nye verdien). Prosentpoeng er bare differansen.`),
              w(N(b + a, 2, PP), `Du har lagt sammen ratene i stedet for å trekke dem fra hverandre.`),
            ],
        explanation: [
          st(`Prosentpoeng: $${b} - ${a} = ${pp}$.`, `Når to tall begge er prosenter, kalles den vanlige differansen prosentpoeng.`),
          st(`Prosentvis endring: $\\dfrac{${b} - ${a}}{${a}}\\cdot 100\\% \\approx ${num(rel)}\\%$.`, `Relativ endring sammenlignes alltid med startverdien.`),
          st(`Spørsmålet ber om ${askPct ? 'prosent (relativ endring)' : 'prosentpoeng'}, så svaret er $${askPct ? num(rel) + '\\%' : pp + '\\text{ p.p.}'}$.`, `Testen skiller nøye mellom «percent» og «percentage points».`),
        ],
        check: () => approx(a * (1 + rel / 100), b) && a + pp === b,
      };
    },
  },
  {
    id: 'unit-conversion',
    topic: 'percent',
    name: 'Enhetsomregning',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const v = r.int(0, 1);
        if (v === 0) {
          const cm = r.int(5, 400) * 5;
          return {
            prompt: `How many metres is ${cm} cm?`,
            correct: N(cm / 100, 2, '\\text{ m}'),
            distractors: [
              w(N(cm / 10, 2, '\\text{ m}'), `Du delte på $10$. Det er $100$ cm i en meter.`),
              w(N(cm / 1000, 3, '\\text{ m}'), `Du delte på $1000$ (som fra mm eller fra m til km). Det er $100$ cm i en meter.`),
              w(N(cm * 100, 2, '\\text{ m}'), `Du ganget i stedet for å dele. Meter er en **større** enhet, så tallet må bli **mindre**.`),
              w(N(cm, 2, '\\text{ m}'), `Du glemte å gjøre om enheten.`),
            ],
            explanation: [st(`$1 \\text{ m} = 100 \\text{ cm}$, så del på $100$: $${cm}/100 = ${num(cm / 100)}$ m.`, `Når enheten blir større, blir tallet mindre.`)],
            check: () => approx((cm / 100) * 100, cm),
          };
        }
        const min = r.pick([15, 30, 45, 90, 120, 150, 180, 75, 105]);
        const h = min / 60;
        return {
          prompt: `How many hours is ${min} minutes?`,
          correct: N(h, 2, '\\text{ h}'),
          distractors: [
            w(N(Math.floor(min / 60) + (min % 60) / 100, 2, '\\text{ h}'), `${Math.floor(min / 60)} t ${min % 60} min er ikke $${Math.floor(min / 60)}{,}${String(min % 60).padStart(2, '0')}$ t. En time har $60$ minutter, ikke $100$.`),
            w(N(min / 100, 2, '\\text{ h}'), `Du delte på $100$. En time er $60$ minutter.`),
            w(N(min * 60, 0, '\\text{ h}'), `Du ganget med $60$. Timer er en større enhet, så tallet skal bli mindre.`),
            w(N(h + 0.25, 2, '\\text{ h}'), `Del på $60$ og sjekk regningen.`),
          ],
          explanation: [st(`Del på $60$: $${min}/60 = ${num(h)}$ h.`, `Det er $60$ minutter i en time.`)],
          check: () => approx(h * 60, min),
        };
      }
      if (level === 3) {
        const lpm = r.pick([5, 10, 12, 15, 20, 25, 30, 40, 50]);
        const m3h = (lpm * 60) / 1000;
        return {
          prompt: `A tap delivers ${lpm} litres of water per minute. How many cubic metres is that per hour?`,
          correct: N(m3h, 3, '\\text{ m}^3/\\text{h}'),
          distractors: [
            w(N(lpm * 60, 3, '\\text{ m}^3/\\text{h}'), `$${lpm * 60}$ er antall **liter** per time. Du glemte å gjøre om til m³: $1\\text{ m}^3 = 1000$ L.`),
            w(N(lpm / 60, 3, '\\text{ m}^3/\\text{h}'), `Du delte på $60$. På en time renner det **mer** enn på et minutt, så du skal gange med $60$.`),
            w(N((lpm * 60) / 100, 3, '\\text{ m}^3/\\text{h}'), `Du delte på $100$. Det er $1000$ liter i en m³ ($10\\cdot 10\\cdot 10$ dm³).`),
            w(N(lpm / 1000, 3, '\\text{ m}^3/\\text{h}'), `Du gjorde om til m³, men glemte å gå fra per minutt til per time ($\\times 60$).`),
          ],
          explanation: [
            st(`Per time: $${lpm}\\cdot 60 = ${lpm * 60}$ L.`, `En time har $60$ minutter, så mengden blir $60$ ganger større.`),
            st(`Til m³: $${lpm * 60} / 1000 = ${num(m3h, 3)}$ m³.`, `$1\\text{ m}^3 = 1000\\text{ L}$, fordi en kube på $10\\times10\\times10$ dm har volum $1000$ dm³, og $1$ dm³ er $1$ L.`),
          ],
          check: () => approx(((lpm / 1000) * 3600) / 60, m3h),
        };
      }
      const v = r.int(0, 2);
      if (v === 0) {
        const ms = r.int(2, 40) * 5;
        const kmh = ms * 3.6;
        const toMs = r.bool();
        const u = toMs ? '\\text{ m/s}' : '\\text{ km/h}';
        return toMs
          ? {
              prompt: `Convert $${num(kmh)}$ km/h to m/s.`,
              correct: N(ms, 2, u),
              distractors: [
                w(N(kmh * 3.6, 2, u), `Du ganget med $3{,}6$. Fra km/h til m/s skal du **dele** på $3{,}6$, fordi m/s er den største enheten (1 m/s er raskere enn 1 km/h).`),
                w(N(kmh / 60, 2, u), `Du delte bare på $60$. En time har $3600$ sekunder, og en km har $1000$ m.`),
                w(N(kmh / 36, 2, u), `Du delte på $36$ i stedet for $3{,}6$. Tallet ble ti ganger for lite.`),
                w(N((kmh * 1000) / 60, 2, u), `Du regnet om til meter per **minutt**, ikke per sekund.`),
              ],
              explanation: [
                st(`$1\\text{ km/h} = \\dfrac{1000\\text{ m}}{3600\\text{ s}} = \\dfrac{1}{3{,}6}\\text{ m/s}$.`, `Skriv km som meter og timer som sekunder. Da ser du faktoren.`),
                st(`$${num(kmh)} / 3{,}6 = ${ms}$ m/s.`, `Fra km/h til m/s deler vi på $3{,}6$.`),
              ],
              check: () => approx((kmh * 1000) / 3600, ms),
            }
          : {
              prompt: `Convert $${ms}$ m/s to km/h.`,
              correct: N(kmh, 2, u),
              distractors: [
                w(N(ms / 3.6, 2, u), `Du delte på $3{,}6$. Fra m/s til km/h skal du **gange** med $3{,}6$.`),
                w(N(ms * 60, 2, u), `Du ganget bare med $60$. Du må både gå fra sekunder til timer ($\\times 3600$) og fra meter til km ($/1000$).`),
                w(N(ms * 36, 2, u), `Du ganget med $36$ i stedet for $3{,}6$.`),
                w(N(ms * 3600, 2, u), `Du glemte å gjøre meter om til kilometer ($/1000$).`),
              ],
              explanation: [st(`$1\\text{ m/s} = 3600\\text{ m/h} = 3{,}6\\text{ km/h}$.`, `Det går $3600$ sekunder på en time, og $1000$ m er én km.`), st(`$${ms}\\cdot 3{,}6 = ${num(kmh)}$ km/h.`, `Gang med $3{,}6$ fra m/s til km/h.`)],
              check: () => approx((ms / 1000) * 3600, kmh),
            };
      }
      if (v === 1) {
        const m2 = r.int(2, 90) / 10;
        const cm2 = m2 * 10000;
        const u = '\\text{ cm}^2';
        return {
          prompt: `How many cm² are there in $${num(m2)}$ m²?`,
          correct: N(cm2, 2, u),
          distractors: [
            w(N(m2 * 100, 2, u), `Du ganget med $100$ som for lengder. For areal må faktoren kvadreres: $100^2 = 10\\,000$.`),
            w(N(m2 * 1000, 2, u), `Du ganget med $1000$. For areal er faktoren $100\\cdot 100 = 10\\,000$.`),
            w(N(m2 * 1000000, 2, u), `Du ganget med $10^6$, som er faktoren for **volum** (cm³). For areal er den $10^4$.`),
            w(N(m2 / 100, 2, u), `Du delte. cm² er en mindre enhet, så tallet skal bli **større**.`),
          ],
          explanation: [st(`$1\\text{ m}^2 = 100\\text{ cm}\\cdot 100\\text{ cm} = 10\\,000\\text{ cm}^2$.`, `Et areal har to lengder, så lengdefaktoren $100$ brukes to ganger.`), st(`$${num(m2)}\\cdot 10\\,000 = ${num(cm2)}$ cm².`, `Mindre enhet gir større tall.`)],
          check: () => approx(m2 * 100 * 100, cm2),
        };
      }
      const L = r.int(2, 80) / 4;
      const u = '\\text{ cm}^3';
      return {
        prompt: `How many cm³ are there in $${num(L)}$ litres?`,
        correct: N(L * 1000, 2, u),
        distractors: [
          w(N(L * 100, 2, u), `Du ganget med $100$. $1$ L $= 1$ dm³ $= 10\\cdot10\\cdot10 = 1000$ cm³.`),
          w(N(L * 10, 2, u), `Du ganget med $10$, faktoren for lengde. For volum må den kubes.`),
          w(N(L * 1000000, 2, u), `$10^6$ er antall cm³ i en **m³**, ikke i en liter.`),
          w(N(L / 1000, 4, u), `Du delte. cm³ er en mindre enhet, så tallet skal bli større.`),
        ],
        explanation: [st(`$1\\text{ L} = 1\\text{ dm}^3 = 1000\\text{ cm}^3$.`, `$1$ dm $= 10$ cm, og volum har tre lengder: $10^3 = 1000$.`), st(`$${num(L)}\\cdot 1000 = ${num(L * 1000)}$ cm³.`, `Mindre enhet gir større tall.`)],
        check: () => approx(L * 10 ** 3, L * 1000),
      };
    },
  },
  {
    id: 'pct-relative',
    topic: 'percent',
    name: '«Mer enn» og «mindre enn»',
    levels: [1, 2, 3],
    gen(r, level) {
      const name = r.pick([['Anna', 'Ben'], ['Firm A', 'Firm B'], ['Milan', 'Turin']] as const);
      if (level === 1) {
        const B = r.int(2, 20) * 20, p = r.pick([10, 20, 25, 50, 75]);
        const A = (B * (100 + p)) / 100;
        return {
          prompt: `${name[1]} earns €${B} per day. ${name[0]} earns ${p}% more than ${name[1]}. How much does ${name[0]} earn per day?`,
          correct: N(A, 2, EUR),
          distractors: [
            w(N(B + p, 2, EUR), `Du la til $${p}$ euro. «$${p}\\%$ mer» betyr $${p}$ hundredeler av $${B}$ mer.`),
            w(N((B * p) / 100, 2, EUR), `Dette er bare tillegget. Det må legges til $${B}$.`),
            w(N((B * (100 - p)) / 100, 2, EUR), `Du regnet $${p}\\%$ **mindre** i stedet for mer.`),
            w(N(B / (1 - p / 100), 2, EUR), `Du delte i stedet for å gange med vekstfaktoren $${f(p)}$.`),
          ],
          explanation: [st(`$${B}\\cdot ${f(p)} = ${num(A)}$ €.`, `$${p}\\%$ mer betyr $${100 + p}\\%$ av ${name[1]} sitt beløp.`)],
          check: () => approx(B + (B * p) / 100, A),
        };
      }
      if (level === 3) {
        const [a, b] = r.pick([[20, 25], [25, 20], [50, 40], [10, 10], [20, 50], [60, 25], [25, 40]] as const);
        // A is a% more than B, B is b% less than C  =>  A = C(1+a)(1-b)
        const ratio = (1 + a / 100) * (1 - b / 100);
        const ans = (ratio - 1) * 100;
        return {
          prompt: `A is ${a}% more than B, and B is ${b}% less than C. By what percentage does A differ from C? (negative = A is less)`,
          correct: P(ans, 2),
          distractors: [
            w(P(a - b, 2), `Du trakk prosentene fra hverandre ($${a} - ${b}$). Prosentendringer må ganges: $${f(a)}\\cdot ${f(-b)}$.`),
            w(P(-ans, 2), `Riktig størrelse, men feil fortegn: $A = ${num(ratio, 4)}\\cdot C$.`),
            w(P(a + b, 2), `Du la sammen prosentene. Den ene endringen er en nedgang, og endringene må ganges.`),
            w(P(ratio * 100, 2), `$${num(ratio * 100)}\\%$ er hvor mye $A$ er **av** $C$. Forskjellen er dette minus $100\\%$.`),
          ],
          fallback: (i) => w(P(ans + (i + 1) * 3, 2), `Gang faktorene $${f(a)}$ og $${f(-b)}$ for å finne riktig svar.`),
          explanation: [
            st(`Sett $C = 100$. Da er $B = 100\\cdot ${f(-b)} = ${100 - b}$.`, `Med $100$ som start blir prosentregning hoderegning.`),
            st(`$A = ${100 - b}\\cdot ${f(a)} = ${num(100 * ratio)}$.`, `«A er $${a}\\%$ mer enn B» betyr at vi ganger B med $${f(a)}$.`),
            st(`$A$ er $${num(100 * ratio)}$ når $C = 100$, altså $${num(ans)}\\%$ i forhold til C.`, `Endringen sammenlignes med C, som vi satte til 100.`),
          ],
          check: () => approx(100 * (1 - b / 100) * (1 + a / 100) - 100, ans),
        };
      }
      const p = r.pick([20, 25, 50, 60, 100, 150, 300, 400, 10, 40]);
      const ans = (p / (100 + p)) * 100;
      return {
        prompt: `${name[0]}'s income is ${p}% higher than ${name[1]}'s. By what percentage is ${name[1]}'s income lower than ${name[0]}'s?`,
        correct: P(ans, 2),
        distractors: [
          w(P(p, 2), `Fellen: «$${p}\\%$ høyere» blir ikke «$${p}\\%$ lavere» andre veien, fordi grunnlaget byttes. Nå deler vi på ${name[0]} sitt (større) beløp.`),
          w(P(100 - p > 0 ? 100 - p : p / 2, 2), `Du trakk $${p}$ fra $100$. Det gir ikke prosentforskjellen.`),
          w(P((100 / (100 + p)) * 100, 2), `$\\frac{100}{${100 + p}}$ er hvor stor ${name[1]} sin inntekt er **av** ${name[0]} sin. Forskjellen er $100\\%$ minus dette.`),
          w(P(p / 2, 2), `Halvering av prosenten gir ikke riktig svar. Sett ${name[1]} $= 100$ og regn.`),
          w(P(100 - p > 0 ? (p / (100 - p)) * 100 : p * 2, 2), `Du delte på $100 - ${p}$. Riktig grunnlag er ${name[0]} sin inntekt, altså $100 + ${p}$.`),
        ],
        fallback: (i) => w(P(ans + (i + 1) * 3, 2), `Sett ${name[1]} $= 100$ for å regne det ut eksakt.`),
        explanation: [
          st(`Sett ${name[1]} $= 100$. Da er ${name[0]} $= ${100 + p}$.`, `Vi kan velge et praktisk tall fordi svaret er en prosent, altså et forhold.`),
          st(`Forskjell: $${p}$. Grunnlaget er nå ${name[0]}: $\\dfrac{${p}}{${100 + p}}\\cdot 100\\% \\approx ${num(ans)}\\%$.`, `«Lavere enn ${name[0]}» betyr at vi sammenligner med ${name[0]} sitt beløp, så vi deler på det.`),
        ],
        check: () => approx(((100 + p - 100) / (100 + p)) * 100, ans),
      };
    },
  },
  {
    id: 'pct-compound',
    topic: 'percent',
    name: 'Renters rente',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const [rate, tot] = r.pick([[10, 21], [20, 44], [50, 125], [30, 69]] as const);
        const Cap = r.int(2, 20) * 100;
        return {
          prompt: `An investment of €${numPlain(Cap)} grows to €${numPlain((Cap * (100 + tot)) / 100)} in 2 years with yearly compounding at a fixed rate. What is the annual interest rate?`,
          correct: P(rate, 2),
          distractors: [
            w(P(tot / 2, 2), `Du delte den totale økningen på $${tot}\\%$ på to år. Med renters rente vokser også renten, så riktig rente er litt **lavere**: $(1 + r)^2 = ${num(1 + tot / 100)}$.`),
            w(P(tot, 2), `$${tot}\\%$ er økningen over **to** år. Spørsmålet gjelder renten per år.`),
            w(P(Math.sqrt(tot), 2), `Du tok kvadratroten av $${tot}$. Det er vekstfaktoren $${num(1 + tot / 100)}$ du skal ta roten av.`),
            w(P(rate + 5, 2), `Sjekk: $(1 + r)^2$ må bli $${num(1 + tot / 100)}$.`),
          ],
          explanation: [
            st(`Vekstfaktor over 2 år: $\\dfrac{${(Cap * (100 + tot)) / 100}}{${Cap}} = ${num(1 + tot / 100)}$.`, `Sluttbeløp delt på startbeløp gir den samlede vekstfaktoren.`),
            st(`$(1 + r)^2 = ${num(1 + tot / 100)} \\Rightarrow 1 + r = \\sqrt{${num(1 + tot / 100)}} = ${num(1 + rate / 100)}$.`, `Med renters rente ganges det med $1 + r$ hvert år, og to år gir kvadratet.`),
            st(`$r = ${rate}\\%$.`, `Trekk fra $1$ og skriv som prosent.`),
          ],
          check: () => approx(Cap * (1 + rate / 100) ** 2, (Cap * (100 + tot)) / 100),
        };
      }
      const Cap = level === 1 ? r.int(1, 10) * 1000 : r.int(2, 50) * 100;
      const rate = level === 1 ? 10 : r.pick([5, 10, 20, 4, 2]);
      const n = level === 1 ? 2 : r.int(2, 3);
      const ans = Cap * (1 + rate / 100) ** n;
      return {
        prompt: `€${numPlain(Cap)} is invested at ${rate}% annual interest, compounded yearly. What is the value after ${n} years?`,
        correct: N(ans, 2, EUR),
        distractors: [
          w(N(Cap * (1 + (n * rate) / 100), 2, EUR), `Dette er **enkel** rente (bare rente av startbeløpet). Med renters rente får du også rente av rentene.`),
          w(N(ans - Cap, 2, EUR), `Dette er bare rentene. Spørsmålet gjelder hele verdien.`),
          w(N(Cap * (1 + (rate / 100) ** n), 2, EUR), `Du opphøyde bare renten, ikke hele vekstfaktoren $(1 + r)$.`),
          w(N(Cap * (1 + rate / 100) ** (n + 1), 2, EUR), `Du regnet ett år for mye.`),
          w(N((Cap * rate * n) / 100, 2, EUR), `Dette er bare enkel rente for ${n} år, uten startbeløpet.`),
        ],
        explanation: [
          st(`Hvert år ganges beløpet med $${f(rate)}$.`, `En rente på $${rate}\\%$ gjør at du har $${100 + rate}\\%$ av fjorårets beløp.`),
          st(`Etter ${n} år: $${numPlain(Cap)}\\cdot ${f(rate)}^{${n}} = ${num(ans)}$ €.`, `Å gange med samme tall $${n}$ ganger er det samme som å opphøye i $${n}$.`),
          st(`Enkel rente hadde gitt $${num(Cap * (1 + (n * rate) / 100))}$ €, som er mindre.`, `Forskjellen er «rente på renten». Det er det testen ofte prøver å lure deg på.`),
        ],
        check: () => {
          let v = Cap;
          for (let i = 0; i < n; i++) v += (v * rate) / 100;
          return approx(v, ans);
        },
      };
    },
  },
];
