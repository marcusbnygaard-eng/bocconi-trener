import { Frac } from './frac';

/** Number formatted for KaTeX (English style: 1{,}250.5) */
export function num(v: number, dp = 2): string {
  const r = Math.round(v * 10 ** dp) / 10 ** dp;
  const neg = r < 0;
  const [i, f] = Math.abs(r).toString().split('.');
  const withSep = i.replace(/\B(?=(\d{3})+(?!\d))/g, '{,}');
  return (neg ? '-' : '') + withSep + (f ? '.' + f : '');
}
/** Plain-text number (for tables/charts) */
export function numPlain(v: number, dp = 2): string {
  const r = Math.round(v * 10 ** dp) / 10 ** dp;
  return r.toLocaleString('en-US', { maximumFractionDigits: dp });
}

/** Polynomial from coefficients (highest degree first) */
export function poly(coeffs: (number | Frac)[], x = 'x'): string {
  const deg = coeffs.length - 1;
  let out = '';
  coeffs.forEach((c0, idx) => {
    const c = c0 instanceof Frac ? c0 : new Frac(c0);
    if (c.n === 0) return;
    const p = deg - idx;
    const neg = c.n < 0;
    const a = c.abs();
    let term: string;
    if (p === 0) term = a.tex();
    else {
      const coef = a.n === a.d ? '' : a.tex();
      term = coef + (p === 1 ? x : `${x}^{${p}}`);
    }
    if (out === '') out = (neg ? '-' : '') + term;
    else out += (neg ? ' - ' : ' + ') + term;
  });
  return out || '0';
}
/** "+ 3" / "- 3" for appending a constant */
export function signed(c: number | Frac): string {
  const f = c instanceof Frac ? c : new Frac(c);
  if (f.n === 0) return '';
  return f.n < 0 ? ` - ${f.abs().tex()}` : ` + ${f.tex()}`;
}
/** x - a rendered nicely: x - 3 / x + 2 / x */
export const xMinus = (a: number, x = 'x') => (a === 0 ? x : `${x}${signed(-a)}`);
/** wrap a negative number in parentheses */
export const par = (v: number) => (v < 0 ? `(${v})` : String(v));

/** simplify sqrt(n) = k*sqrt(r) */
export function sqrtParts(n: number): [number, number] {
  let k = 1;
  let r = n;
  for (let f = 2; f * f <= r; f++) {
    while (r % (f * f) === 0) {
      r /= f * f;
      k *= f;
    }
  }
  return [k, r];
}
/** LaTeX of coef * sqrt(n), simplified */
export function sqrtTex(n: number, coef: number | Frac = 1): string {
  if (n === 0) return '0';
  const [k, r] = sqrtParts(n);
  const c = (coef instanceof Frac ? coef : new Frac(coef)).mul(k);
  if (r === 1) return c.tex();
  if (c.d === 1) return `${c.coefTex()}\\sqrt{${r}}`;
  const top = Math.abs(c.n) === 1 ? `\\sqrt{${r}}` : `${Math.abs(c.n)}\\sqrt{${r}}`;
  return `${c.n < 0 ? '-' : ''}\\frac{${top}}{${c.d}}`;
}

export const pct = (v: number, dp = 1) => `${num(v, dp)}\\%`;
export const m = (s: string) => `$${s}$`;
export const setTex = (vals: (number | Frac)[]) =>
  vals.length === 0
    ? '\\varnothing'
    : `\\{${vals.map((v) => (v instanceof Frac ? v.tex() : String(v))).join(',\\ ')}\\}`;

/** degrees -> radian LaTeX, e.g. 150 -> \frac{5\pi}{6} */
export function radTex(deg: number): string {
  const f = new Frac(deg, 180);
  if (f.n === 0) return '0';
  const top = (Math.abs(f.n) === 1 ? '' : Math.abs(f.n)) + '\\pi';
  const s = f.n < 0 ? '-' : '';
  return f.d === 1 ? s + top : `${s}\\frac{${top}}{${f.d}}`;
}

/** Linear expression a x + b as LaTeX */
export const lin = (a: number | Frac, b: number | Frac, x = 'x') => poly([a, b], x);
