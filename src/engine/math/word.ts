import { Frac } from '../../lib/frac';
import { num, numPlain } from '../../lib/fmt';
import { F, N, st, w } from '../opt';
import { approx, sum } from '../mathutil';
import type { Template } from '../types';

const H = '\\text{ h}';
const KMH = '\\text{ km/h}';

export const word: Template[] = [
  {
    id: 'word-work-rate',
    topic: 'word',
    name: 'Arbeid sammen',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        // together T, A alone a  =>  B alone = aT/(a-T)
        const [T, a, b] = r.pick([[4, 6, 12], [2, 3, 6], [6, 10, 15], [3, 4, 12], [4, 5, 20], [6, 9, 18], [10, 15, 30]] as const);
        return {
          prompt: `Working together, two pumps empty a pool in ${T} hours. Pump A alone needs ${a} hours. How long does pump B need alone?`,
          correct: N(b, 2, H),
          distractors: [
            w(N(a - T, 2, H), `Du trakk tidene fra hverandre. Det er **ratene** (andel per time) som kan trekkes fra: $\\frac1{${T}} - \\frac1{${a}}$.`),
            w(N(2 * T, 2, H), `Det ville stemt hvis pumpene var like raske, men A bruker $${a}$ timer alene, ikke $${2 * T}$.`),
            w(N(a + T, 2, H), `Du la sammen tidene. Regn med rater i stedet.`),
            w(N((a * T) / (a + T), 2, H), `Du brukte «sammen»-formelen. Men ${T} t er allerede tiden sammen, og det er B alene vi leter etter.`),
          ],
          explanation: [
            st(`Sammen tømmer de $\\frac{1}{${T}}$ basseng per time. A alene klarer $\\frac{1}{${a}}$.`, `Ratene (hvor mye som gjøres per time) kan legges sammen og trekkes fra. Tidene kan ikke det.`),
            st(`B: $\\frac1{${T}} - \\frac1{${a}} = \\frac{${a - T}}{${a * T}} = \\frac{1}{${b}}$.`, `B sin rate er det som mangler når A sin rate trekkes fra den samlede.`),
            st(`B bruker $${b}$ timer.`, `En rate på $\\frac1{${b}}$ basseng per time betyr $${b}$ timer for ett basseng.`),
          ],
          check: () => approx(1 / a + 1 / b, 1 / T),
        };
      }
      let t1: number, t2: number;
      if (level === 1) [t1, t2] = r.pick([[2, 2], [4, 4], [6, 6], [3, 6], [2, 6], [4, 12], [6, 12]] as const);
      else [t1, t2] = r.pick([[2, 3], [3, 6], [4, 12], [2, 6], [3, 4], [4, 6], [6, 12], [5, 20], [10, 15], [6, 10], [12, 4], [9, 18]] as const);
      const ans = new Frac(t1 * t2, t1 + t2);
      return {
        prompt: `Pipe A fills a tank in ${t1} hours and pipe B in ${t2} hours. How long does it take with both pipes open?`,
        correct: F(ans, H),
        distractors: [
          w(F(new Frac(t1 + t2, 2), H), `Du tok gjennomsnittet av tidene. To rør sammen er **raskere** enn hvert av dem alene, så svaret må være under $${Math.min(t1, t2)}$ timer.`),
          w(N(t1 + t2, 2, H), `Du la sammen tidene. Med to rør går det raskere, ikke tregere.`),
          w(F(new Frac(t1 + t2, 4), H), `Du halverte gjennomsnittet. Det stemmer bare når rørene er like raske. Regn med rater.`),
          w(F(new Frac(t1 + t2, t1 * t2), H), `$\\frac{${t1 + t2}}{${t1 * t2}}$ er den samlede **raten** (tank per time). Tiden er det omvendte: $\\frac{${t1 * t2}}{${t1 + t2}}$.`),
          w(N(Math.abs(t1 - t2) || t1 + 1, 2, H), `Differansen mellom tidene har ingen mening her.`),
        ],
        explanation: [
          st(`A fyller $\\frac1{${t1}}$ tank per time, og B fyller $\\frac1{${t2}}$.`, `Når noe tar $t$ timer, gjøres $\\frac1t$ av jobben hver time.`),
          st(`Sammen: $\\frac1{${t1}} + \\frac1{${t2}} = \\frac{${t1 + t2}}{${t1 * t2}}$ tank per time.`, `Når begge jobber samtidig, legges det de gjør per time sammen.`),
          st(`Tid $= \\frac{${t1 * t2}}{${t1 + t2}} = ${ans.tex()}$ h $\\approx ${num(ans.value)}$ h.`, `Tid er $1$ delt på raten: hvor mange timer trengs for én hel tank.`),
        ],
        check: () => approx(ans.value * (1 / t1 + 1 / t2), 1),
      };
    },
  },
  {
    id: 'word-avg-speed',
    topic: 'word',
    name: 'Gjennomsnittsfart',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const v = r.pick([40, 50, 60, 70, 80, 90, 100]), t = r.pick([2, 3, 4, 1.5, 2.5]);
        const d = v * t;
        return {
          prompt: `A train travels ${d} km in ${num(t).replace('.', '.')} hours. What is its average speed?`,
          correct: N(v, 2, KMH),
          distractors: [
            w(N(d * t, 2, KMH), `Du ganget strekning med tid. Fart er strekning **delt på** tid.`),
            w(N(t / d, 4, KMH), `Du delte tid på strekning. Det er omvendt: $\\frac{\\text{strekning}}{\\text{tid}}$.`),
            w(N(d / 60, 2, KMH), `Tiden er oppgitt i timer, så du skal ikke dele på $60$.`),
            w(N(d - t, 2, KMH), `Fart er en brøk, ikke en differanse.`),
          ],
          explanation: [st(`Fart $= \\dfrac{\\text{strekning}}{\\text{tid}} = \\dfrac{${d}}{${num(t)}} = ${v}$ km/h.`, `km/h betyr kilometer **per** time, altså kilometer delt på timer.`)],
          check: () => approx(v * t, d),
        };
      }
      if (level === 3) {
        const [d1, v1, d2, v2] = r.pick([[60, 30, 90, 90], [100, 50, 60, 30], [120, 60, 120, 40], [90, 45, 150, 75], [40, 20, 200, 100], [150, 50, 50, 25]] as const);
        const T = d1 / v1 + d2 / v2;
        const ans = (d1 + d2) / T;
        return {
          prompt: `A cyclist rides ${d1} km at ${v1} km/h and then ${d2} km at ${v2} km/h. What is the average speed for the whole ride?`,
          correct: N(ans, 2, KMH),
          distractors: [
            w(N((v1 + v2) / 2, 2, KMH), `Du tok gjennomsnittet av fartene. Det gjelder bare hvis det kjøres like **lenge** med hver fart, men her er tidene forskjellige.`),
            w(N((d1 * v1 + d2 * v2) / (d1 + d2), 2, KMH), `Du vektet fartene med **strekningene**. Riktig er total strekning delt på total tid.`),
            w(N((2 * v1 * v2) / (v1 + v2), 2, KMH), `Tur-retur-formelen gjelder bare når strekningene er like lange.`),
            w(N(v1 + v2, 2, KMH), `Fartene kan ikke legges sammen.`),
            w(N(T, 2, KMH), `$${num(T)}$ er den totale **tiden** i timer, ikke farten. Del strekningen på den.`),
            w(N((d1 + d2) / (d1 / v1), 2, KMH), `Du tok bare med tiden for den første etappen.`),
          ],
          explanation: [
            st(`Tid 1: $\\frac{${d1}}{${v1}} = ${num(d1 / v1)}$ h. Tid 2: $\\frac{${d2}}{${v2}} = ${num(d2 / v2)}$ h.`, `tid $=$ strekning / fart for hver del.`),
            st(`Total: $${d1 + d2}$ km på $${num(T)}$ h.`, `Gjennomsnittsfart er alltid **total** strekning delt på **total** tid.`),
            st(`$\\frac{${d1 + d2}}{${num(T)}} = ${num(ans)}$ km/h.`, `Den tregeste delen tar lengst tid og trekker snittet ned.`),
          ],
          check: () => approx((d1 + d2) / (d1 / v1 + d2 / v2), ans),
        };
      }
      const [v1, v2] = r.pick([[40, 60], [30, 60], [60, 90], [50, 75], [20, 30], [60, 120], [45, 90], [80, 120], [36, 60]] as const);
      const ans = (2 * v1 * v2) / (v1 + v2);
      return {
        prompt: `A car drives from A to B at ${v1} km/h and returns along the same road at ${v2} km/h. What is its average speed for the whole trip?`,
        correct: N(ans, 2, KMH),
        distractors: [
          w(N((v1 + v2) / 2, 2, KMH), `Den klassiske fellen: vanlig snitt av fartene. Men bilen bruker **lengre tid** på den trege etappen, så snittet blir lavere.`),
          w(N(Math.sqrt(v1 * v2), 2, KMH), `Det geometriske snittet $\\sqrt{v_1v_2}$ brukes ikke her. Bruk total strekning / total tid.`),
          w(N(v1 + v2, 2, KMH), `Fartene kan ikke legges sammen.`),
          w(N((v1 * v2) / (v1 + v2), 2, KMH), `Du glemte faktoren $2$ (det kjøres to strekninger).`),
          w(N(v2 - v1, 2, KMH), `Differansen mellom fartene er ikke en fart for turen.`),
        ],
        explanation: [
          st(`La strekningen være $d$. Tid: $\\frac{d}{${v1}} + \\frac{d}{${v2}}$, og total strekning er $2d$.`, `Vi vet ikke $d$, men den forsvinner. Du kan også velge for eksempel $d = ${v1 * v2}$ km og regne med vanlige tall.`),
          st(`Snittfart $= \\dfrac{2d}{\\frac{d}{${v1}} + \\frac{d}{${v2}}} = \\dfrac{2\\cdot ${v1}\\cdot ${v2}}{${v1} + ${v2}} = ${num(ans)}$ km/h.`, `Del teller og nevner på $d$.`),
          st(`Sjekk: svaret er litt under det vanlige snittet $${(v1 + v2) / 2}$.`, `Mer tid brukes på den trege etappen, så snittet trekkes ned.`),
        ],
        check: () => {
          const d = 120;
          return approx((2 * d) / (d / v1 + d / v2), ans);
        },
      };
    },
  },
  {
    id: 'word-mixture',
    topic: 'word',
    name: 'Blandinger',
    levels: [1, 2, 3],
    gen(r, level) {
      const L = '\\text{ L}';
      if (level < 3) {
        const a = r.pick([5, 10, 20, 30]), b = r.pick([40, 50, 60, 80]);
        const [x, y] = level === 1 ? [r.int(1, 5), 0] : [r.int(1, 8), r.int(1, 8)];
        const yy = level === 1 ? x : y;
        const c = (a * x + b * yy) / (x + yy);
        return {
          prompt: `${x} litres of a ${a}% juice drink are mixed with ${yy} litres of a ${b}% juice drink. What is the juice percentage of the mixture?`,
          correct: N(c, 2, '\\%'),
          distractors: [
            ...(level === 2 ? [w(N((a + b) / 2, 2, '\\%'), `Du tok vanlig snitt. Det stemmer bare når mengdene er like. Her er det $${x}$ L og $${yy}$ L, så snittet må vektes.`)] : []),
            w(N(a + b, 2, '\\%'), `Prosentene kan ikke legges sammen. Blandingen kan ikke ha høyere konsentrasjon enn den sterkeste delen.`),
            w(N((a * yy + b * x) / (x + yy), 2, '\\%'), `Du har byttet om vektene: $${a}\\%$ hører til $${x}$ L, ikke $${yy}$ L.`),
            w(N(b - a, 2, '\\%'), `Differansen mellom prosentene er ikke konsentrasjonen.`),
            w(N((a * x + b * yy) / 100, 2, '\\%'), `$${num((a * x + b * yy) / 100)}$ er antall **liter** ren juice. Del på total mengde $${x + yy}$ L for å få prosent.`),
          ],
          fallback: (i) => w(N(c + i + 1, 2, '\\%'), `Regn ut liter ren juice og del på total mengde.`),
          explanation: [
            st(`Ren juice: $${a / 100}\\cdot ${x} + ${b / 100}\\cdot ${yy} = ${num((a * x + b * yy) / 100)}$ L.`, `Mengden rent stoff forsvinner ikke når vi blander. Vi kan legge sammen literne.`),
            st(`Konsentrasjon: $\\dfrac{${num((a * x + b * yy) / 100)}}{${x + yy}} = ${num(c / 100, 4)} = ${num(c)}\\%$.`, `Prosent er del / hele, og «hele» er den totale blandingen.`),
          ],
          check: () => approx(((a / 100) * x + (b / 100) * yy) / (x + yy), c / 100) && c >= Math.min(a, b) && c <= Math.max(a, b),
        };
      }
      let x, a, b, c, y;
      do {
        [x, a, b] = [r.int(2, 20), r.pick([5, 10, 15, 20, 25, 30]), r.pick([40, 50, 60, 70, 80])];
        c = r.int(a + 1, b - 1);
        y = (x * (c - a)) / (b - c);
      } while (!Number.isInteger(y * 2) || y > 60);
      return {
        prompt: `How many litres of a ${b}% salt solution must be added to ${x} litres of a ${a}% solution to obtain a ${c}% solution?`,
        correct: N(y, 2, L),
        distractors: [
          w(N((x * (c - a)) / (b - a), 2, L), `Du delte på $${b} - ${a}$. Riktig nevner er $${b} - ${c}$, altså hvor mye «sterkere» den nye løsningen er enn målet.`),
          w(N((x * (b - c)) / (c - a), 2, L), `Du har snudd brøken.`),
          w(N(x, 2, L), `Like mengder gir $${(a + b) / 2}\\%$, ikke $${c}\\%$.`),
          w(N((x * c) / b, 2, L), `Saltbalansen må ta med saltet som allerede er i de $${x}$ literne.`),
          w(N(y + x / 2, 2, L), `Sett opp saltbalansen og løs likningen nøyaktig.`),
        ],
        fallback: (i) => w(N(y + i + 1, 2, L), `Sett opp saltbalansen og løs for $y$.`),
        explanation: [
          st(`La $y$ være liter av den sterke løsningen. Salt før $=$ salt etter: $${a / 100}\\cdot ${x} + ${b / 100}\\,y = ${c / 100}(${x} + y)$.`, `Det finnes like mye salt før og etter blandingen. Det gir oss likningen.`),
          st(`Gang med $100$: $${a * x} + ${b}y = ${c * x} + ${c}y \\Rightarrow ${b - c}y = ${(c - a) * x}$.`, `Vi samler $y$-leddene på én side.`),
          st(`$y = ${num(y)}$ L.`, `Del på koeffisienten foran $y$.`),
        ],
        check: () => approx((a * x + b * y) / (x + y), c),
      };
    },
  },
  {
    id: 'word-arith-seq',
    topic: 'word',
    name: 'Aritmetisk følge',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 3) {
        const k = r.pick([3, 4, 5, 6, 7]), top = k * r.int(10, 40);
        const n = top / k, S = (k * n * (n + 1)) / 2;
        return {
          prompt: `What is the sum of all multiples of ${k} from ${k} to ${top}?`,
          correct: N(S, 0),
          distractors: [
            w(N(n * top, 0), `Du ganget antall ledd med det **største** leddet. Bruk snittet av første og siste ledd.`),
            w(N((n * (k + top)) / 2 + top, 0), `Du har talt med ett ledd for mye.`),
            w(N((top * (top + 1)) / 2, 0), `Dette er summen av **alle** tall fra $1$ til $${top}$, ikke bare multiplene av $${k}$.`),
            w(N(((n - 1) * (k + top)) / 2, 0), `Du har talt ett ledd for lite. Fra $${k}$ til $${top}$ i steg på $${k}$ er det $${top}/${k} = ${n}$ ledd.`),
          ],
          explanation: [
            st(`Antall ledd: $${top}/${k} = ${n}$.`, `Leddene er $${k}\\cdot 1, ${k}\\cdot 2, \\ldots, ${k}\\cdot ${n}$.`),
            st(`$S = \\dfrac{n(a_1 + a_n)}{2} = \\dfrac{${n}(${k} + ${top})}{2} = ${numPlain(S)}$.`, `Leddene er jevnt fordelt, så snittet er snittet av første og siste. Summen er antall ganger snittet.`),
          ],
          check: () => sum(Array.from({ length: n }, (_, i) => k * (i + 1))) === S,
        };
      }
      const a1 = level === 1 ? r.int(2, 10) : r.int(5, 30), d = level === 1 ? r.int(2, 5) : r.int(1, 6), n = level === 1 ? r.int(5, 12) : r.int(8, 25);
      const an = a1 + (n - 1) * d;
      const S = (n * (a1 + an)) / 2;
      const seats = (x: number) => `${x} more seat${x > 1 ? 's' : ''}`;
      if (level === 1)
        return {
          prompt: `A theatre has ${a1} seats in the first row, and each row has ${seats(d)} than the row before. How many seats are in row ${n}?`,
          correct: N(an),
          distractors: [
            w(N(a1 + n * d), `Du la til $${d}$ en gang for mye. Fra rad 1 til rad $${n}$ er det bare $${n - 1}$ steg.`),
            w(N(a1 * n), `Du ganget første rad med antall rader. Radene øker med $${d}$, de ganges ikke.`),
            w(N(a1 + (n - 2) * d), `Du har talt ett steg for lite.`),
            w(N(n * d), `Du glemte de $${a1}$ setene i første rad.`),
          ],
          explanation: [st(`$a_n = a_1 + (n - 1)d = ${a1} + ${n - 1}\\cdot ${d} = ${an}$.`, `Mellom rad 1 og rad $${n}$ er det $${n - 1}$ «hopp», hver på $${d}$ seter.`)],
          check: () => a1 + (n - 1) * d === an,
        };
      return {
        prompt: `A theatre has ${a1} seats in the first row, and each row has ${seats(d)} than the row before. There are ${n} rows. How many seats are there in total?`,
        correct: N(S),
        distractors: [
          w(N(n * an), `Du ganget antall rader med den **siste** (største) raden. Bruk snittet av første og siste.`),
          w(N(n * (a1 + an)), `Du glemte å dele på $2$: snittet er $\\frac{a_1 + a_n}{2}$.`),
          w(N((n * (2 * a1 + n * d)) / 2), `Du brukte $n$ i stedet for $n - 1$ for den siste raden.`),
          w(N(an), `Dette er antall seter i den siste raden, ikke totalen.`),
          w(N(n * a1), `Dette ville stemt hvis alle radene var like lange.`),
        ],
        explanation: [
          st(`Siste rad: $a_{${n}} = ${a1} + ${n - 1}\\cdot ${d} = ${an}$.`, `Vi trenger første og siste ledd for å bruke sumformelen.`),
          st(`Sum $= \\dfrac{n(a_1 + a_n)}{2} = \\dfrac{${n}(${a1} + ${an})}{2} = ${S}$.`, `Par første og siste, nest første og nest siste, og så videre. Hvert par har samme sum.`),
        ],
        check: () => sum(Array.from({ length: n }, (_, i) => a1 + i * d)) === S,
      };
    },
  },
  {
    id: 'word-geom-seq',
    topic: 'word',
    name: 'Geometrisk følge',
    levels: [1, 2, 3],
    gen(r, level) {
      const a1 = r.pick([1, 2, 3, 5]), q = r.pick([2, 3]), n = level === 1 ? r.int(4, 6) : r.int(5, q === 2 ? 9 : 6);
      const an = a1 * q ** (n - 1);
      const S = (a1 * (q ** n - 1)) / (q - 1);
      if (level === 3)
        return {
          prompt: `A rumour starts with ${a1} ${a1 === 1 ? 'person' : 'people'} on day 1, and each day ${q === 2 ? 'twice' : 'three times'} as many new people hear it as the day before. How many people in total have heard it after ${n} days?`,
          correct: N(S),
          distractors: [
            w(N(an), `Dette er bare de **nye** personene på dag $${n}$. Spørsmålet gjelder alle dagene til sammen.`),
            w(N(a1 * q ** n), `Du brukte $q^n$ i stedet for summen.`),
            w(N((a1 * (q ** (n - 1) - 1)) / (q - 1)), `Du summerte bare $${n - 1}$ dager.`),
            w(N(n * an), `Du ganget med antall dager, som om alle dagene var like store.`),
            w(N(a1 * q * n), `Dette er vekst med et fast antall per dag (aritmetisk), men her ganges antallet hver dag.`),
          ],
          explanation: [
            st(`Nye per dag: $${Array.from({ length: Math.min(n, 5) }, (_, i) => a1 * q ** i).join(', ')}${n > 5 ? ', \\ldots' : ''}$.`, `Hver dag ganges antallet med $${q}$. Det er en geometrisk følge.`),
            st(`$S_n = a_1\\dfrac{q^n - 1}{q - 1} = ${a1}\\cdot\\dfrac{${q}^{${n}} - 1}{${q - 1}} = ${numPlain(S)}$.`, `Formelen summerer alle leddene uten at du må skrive dem ut.`),
          ],
          check: () => sum(Array.from({ length: n }, (_, i) => a1 * q ** i)) === S,
        };
      return {
        prompt: `The sequence ${a1}, ${a1 * q}, ${a1 * q * q}, ... is geometric. What is the ${n}th term?`,
        correct: N(an),
        distractors: [
          w(N(a1 * q ** n), `Du opphøyde i $${n}$. Det første leddet har allerede eksponent $0$, så ledd nr. $${n}$ har eksponent $${n - 1}$.`),
          w(N(a1 + (n - 1) * q), `Du la til $${q}$ hver gang (aritmetisk). I en geometrisk følge **ganger** du med $${q}$.`),
          w(N(a1 * q * (n - 1)), `Du ganget med $${q}\\cdot${n - 1}$ i stedet for $${q}^{${n - 1}}$.`),
          w(N(an / q === a1 ? an * q : an / q), `Du er ett ledd unna. Tell nøye: ledd $n$ har $q^{n-1}$.`),
          w(N(q ** n), `Du glemte startverdien $${a1}$.`),
        ],
        fallback: (i) => w(N(an + i + 1), `Regn $a_1 q^{n-1}$ nøyaktig.`),
        explanation: [
          st(`Forholdet mellom leddene er $q = \\frac{${a1 * q}}{${a1}} = ${q}$.`, `I en geometrisk følge er forholdet mellom to naboledd alltid det samme.`),
          st(`$a_n = a_1 q^{n-1} = ${a1}\\cdot ${q}^{${n - 1}} = ${numPlain(an)}$.`, `Fra ledd 1 til ledd $${n}$ ganger vi med $${q}$ i alt $${n - 1}$ ganger.`),
        ],
        check: () => {
          let v = a1;
          for (let i = 1; i < n; i++) v *= q;
          return v === an;
        },
      };
    },
  },
  {
    id: 'word-ages',
    topic: 'word',
    name: 'Alder',
    levels: [1, 2, 3],
    gen(r, level) {
      if (level === 1) {
        const B = r.int(5, 30), dd = r.int(2, 25), A = B + dd, S = A + B;
        return {
          prompt: `The sum of Anna's and Ben's ages is ${S}. Anna is ${dd} years older than Ben. How old is Ben?`,
          correct: N(B),
          distractors: [
            w(N(A), `Dette er Annas alder. Spørsmålet gjelder Ben.`),
            w(N(S / 2), `Halvparten av summen ville stemt hvis de var like gamle.`),
            w(N(S - dd), `Du glemte å dele på $2$: $2b = ${S - dd}$.`),
            w(N((S + dd) / 2 === A ? B + 1 : (S + dd) / 2), `Du la til forskjellen i stedet for å trekke den fra.`),
          ],
          fallback: (i) => w(N(B + i + 2), `Sett opp $b + (b + ${dd}) = ${S}$.`),
          explanation: [
            st(`La Ben være $b$. Da er Anna $b + ${dd}$.`, `Vi gir den ukjente et navn og uttrykker alt med den.`),
            st(`$b + b + ${dd} = ${S} \\Rightarrow 2b = ${S - dd} \\Rightarrow b = ${B}$.`, `Summen av alderne er gitt, og det gir likningen.`),
          ],
          check: () => B + A === S && A - B === dd,
        };
      }
      if (level === 3) {
        // n years ago A = k*B ; in n years A = m*B
        let B, n, k, m, A;
        do {
          [B, n, k, m] = [r.int(8, 30), r.int(2, 10), r.int(3, 5), r.int(2, 3)];
          A = k * (B - n) + n;
        } while (!(m < k) || A + n !== m * (B + n) || B - n <= 0);
        return {
          prompt: `${n} years ago, a father was ${k} times as old as his son. In ${n} years he will be ${m} times as old as his son. How old is the son now?`,
          correct: N(B),
          distractors: [
            w(N(A), `Dette er farens alder.`),
            w(N(B - n), `Dette er sønnens alder for $${n}$ år siden.`),
            w(N(B + n), `Dette er sønnens alder om $${n}$ år.`),
            w(N(B + 2), `Sett opp begge likningene med samme ukjente $s$ (sønnens alder nå).`),
          ],
          explanation: [
            st(`La sønnen være $s$ og faren $f$ nå. For $${n}$ år siden: $f - ${n} = ${k}(s - ${n})$.`, `Begge var $${n}$ år yngre, så vi trekker fra $${n}$ på begge.`),
            st(`Om $${n}$ år: $f + ${n} = ${m}(s + ${n})$.`, `Begge blir $${n}$ år eldre.`),
            st(`Trekk likningene fra hverandre: $${2 * n} = ${m}(s + ${n}) - ${k}(s - ${n}) \\Rightarrow s = ${B}$.`, `Da forsvinner $f$, og vi får én likning med én ukjent.`),
          ],
          check: () => A - n === k * (B - n) && A + n === m * (B + n),
        };
      }
      let B, k, m, n;
      do {
        B = r.int(3, 20);
        k = r.int(3, 5);
        m = r.int(2, k - 1);
        n = ((k - m) * B) / (m - 1);
      } while (!Number.isInteger(n) || n < 1 || n > 30);
      const A = k * B;
      return {
        prompt: `A mother is now ${k} times as old as her son. In ${n} years she will be ${m} times as old as he is then. How old is the mother now?`,
        correct: N(A),
        distractors: [
          w(N(B), `Dette er sønnens alder. Spørsmålet gjelder moren.`),
          w(N(A + n), `Dette er morens alder **om** $${n}$ år.`),
          w(N(m * B), `Du brukte forholdet i framtiden ($${m}$) på dagens alder.`),
          w(N(k * (B + n)), `Du ganget sønnens framtidige alder med $${k}$.`),
          w(N(A - n), `Trekk ikke fra $${n}$. Spørsmålet gjelder alderen nå.`),
        ],
        fallback: (i) => w(N(A + i + 1), `Sett opp likningen $${k}x + ${n} = ${m}(x + ${n})$.`),
        explanation: [
          st(`Sønnen $= x$, moren $= ${k}x$.`, `«${k} ganger så gammel» oversettes direkte til $${k}x$.`),
          st(`Om ${n} år: $${k}x + ${n} = ${m}(x + ${n})$.`, `**Begge** blir ${n} år eldre. Den feilen er lett å gjøre.`),
          st(`$${k - m}x = ${(m - 1) * n} \\Rightarrow x = ${B}$, så moren er $${A}$.`, `Løs likningen, og svar på det som faktisk spørres om (moren).`),
        ],
        check: () => A + n === m * (B + n) && A === k * B,
      };
    },
  },
  {
    id: 'word-break-even',
    topic: 'word',
    name: 'Kostnad, inntekt, break-even',
    levels: [1, 2, 3],
    gen(r, level) {
      const c = r.int(2, 20), p = c + r.int(2, 15), q = level === 1 ? r.int(10, 80) * 10 : r.int(50, 800);
      const Fc = (p - c) * (level === 1 ? r.int(5, 40) * 10 : q);
      if (level === 1) {
        const prof = p * q - c * q - Fc;
        return {
          prompt: `A firm has fixed costs of €${numPlain(Fc)} and variable costs of €${c} per unit. It sells each unit for €${p}. What is its profit if it sells ${q} units? (negative = loss)`,
          correct: N(prof, 0, '\\text{ €}'),
          distractors: [
            w(N(p * q - Fc, 0, '\\text{ €}'), `Du glemte de variable kostnadene ($${c}$ € per enhet).`),
            w(N(p * q - c * q, 0, '\\text{ €}'), `Du glemte de faste kostnadene på $${numPlain(Fc)}$ €.`),
            w(N(p * q, 0, '\\text{ €}'), `Dette er inntekten. Profitt er inntekt minus kostnad.`),
            w(N(-prof, 0, '\\text{ €}'), `Feil fortegn.`),
          ],
          explanation: [
            st(`Inntekt: $${p}\\cdot ${q} = ${numPlain(p * q)}$. Kostnad: $${numPlain(Fc)} + ${c}\\cdot ${q} = ${numPlain(Fc + c * q)}$.`, `Kostnaden består av en fast del og en del per enhet.`),
            st(`Profitt $= ${numPlain(p * q)} - ${numPlain(Fc + c * q)} = ${numPlain(prof)}$ €.`, `Profitt er det som blir igjen av inntekten når kostnadene er betalt.`),
          ],
          check: () => p * q - (Fc + c * q) === prof,
        };
      }
      const target = level === 3 ? r.int(1, 20) * 100 : 0;
      const ans = (Fc + target) / (p - c);
      return {
        prompt: level === 3 ? `A firm has fixed costs of €${numPlain(Fc)} and variable costs of €${c} per unit, and sells each unit for €${p}. How many units must it sell to make a profit of €${numPlain(target)}?` : `A firm has fixed costs of €${numPlain(Fc)} and variable costs of €${c} per unit. It sells each unit for €${p}. How many units must it sell to break even?`,
        correct: N(ans, 2),
        distractors: [
          w(N(Fc / p, 2), `Du delte på prisen. Hver enhet koster også $${c}$ € å lage, så den bidrar bare med $${p} - ${c} = ${p - c}$ €.`),
          w(N((Fc + target) / (p + c), 2), `Du la sammen pris og kostnad. Bidraget per enhet er **differansen**.`),
          w(N(Fc / c, 2), `Du delte på den variable kostnaden. Det er bidraget ($p - c$) som skal dekke de faste kostnadene.`),
          ...(level === 3 ? [w(N(Fc / (p - c), 2), `Dette er break-even (profitt $0$). Du må også tjene inn de $${numPlain(target)}$ € i profitt.`)] : [w(N(ans * 2, 2), `Sett opp: profitt $= ${p}x - ${c}x - ${numPlain(Fc)} = 0$.`)]),
          w(N(target / (p - c) || ans + 10, 2), `Du glemte de faste kostnadene.`),
        ],
        fallback: (i) => w(N(ans + 10 * (i + 1), 2), `Sett opp profittlikningen og løs den.`),
        explanation: [
          st(`Hver solgte enhet gir et bidrag på $${p} - ${c} = ${p - c}$ €.`, `Prisen minus det enheten koster å lage er det som bidrar til å dekke faste kostnader og profitt.`),
          st(`Bidraget må dekke $${numPlain(Fc)}${target ? ` + ${numPlain(target)}` : ''} = ${numPlain(Fc + target)}$ €.`, level === 3 ? `Både de faste kostnadene og ønsket profitt må dekkes.` : `Ved break-even er profitten $0$: inntekt $=$ kostnad.`),
          st(`$x = ${numPlain(Fc + target)} / ${p - c} = ${num(ans)}$.`, `Antall enheter er det som trengs delt på bidraget per enhet.`),
        ],
        check: () => approx(p * ans - (Fc + c * ans), target),
      };
    },
  },
];
