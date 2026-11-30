export function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

export class Frac {
  readonly n: number;
  readonly d: number;
  constructor(n: number, d = 1) {
    if (d === 0) throw new Error('Frac: zero denominator');
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error(`Frac: non-integer ${n}/${d}`);
    const g = gcd(n, d);
    const s = d < 0 ? -1 : 1;
    this.n = (s * n) / g || 0;
    this.d = (s * d) / g;
  }
  static of(n: number, d = 1) {
    return new Frac(n, d);
  }
  add(o: Frac | number) {
    const b = toF(o);
    return new Frac(this.n * b.d + b.n * this.d, this.d * b.d);
  }
  sub(o: Frac | number) {
    return this.add(toF(o).neg());
  }
  mul(o: Frac | number) {
    const b = toF(o);
    return new Frac(this.n * b.n, this.d * b.d);
  }
  div(o: Frac | number) {
    const b = toF(o);
    return new Frac(this.n * b.d, this.d * b.n);
  }
  neg() {
    return new Frac(-this.n, this.d);
  }
  abs() {
    return new Frac(Math.abs(this.n), this.d);
  }
  eq(o: Frac | number) {
    const b = toF(o);
    return this.n === b.n && this.d === b.d;
  }
  get value() {
    return this.n / this.d;
  }
  isInt() {
    return this.d === 1;
  }
  /** LaTeX, e.g. -\frac{3}{4} */
  tex(): string {
    if (this.d === 1) return String(this.n);
    const body = `\\frac{${Math.abs(this.n)}}{${this.d}}`;
    return this.n < 0 ? `-${body}` : body;
  }
  /** coefficient in front of a symbol: 1 -> '', -1 -> '-' */
  coefTex(): string {
    if (this.n === this.d) return '';
    if (this.n === -this.d) return '-';
    return this.tex();
  }
}
export const toF = (x: Frac | number) => (x instanceof Frac ? x : new Frac(x));
