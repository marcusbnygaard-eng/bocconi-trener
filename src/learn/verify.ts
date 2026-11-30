/** Helpers for numerically verifying formulas with random values. */
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const rint = (a: number, b: number) => Math.floor(rnd(a, b + 1));
export const close = (x: number, y: number, eps = 1e-9) => Math.abs(x - y) <= eps * Math.max(1, Math.abs(x), Math.abs(y));
/** run a property `n` times */
export const forAll = (n: number, f: () => boolean) => {
  for (let i = 0; i < n; i++) if (!f()) return false;
  return true;
};
/** identity in one variable: f(x) == g(x) for random x in [a, b] */
export const id1 = (f: (x: number) => number, g: (x: number) => number, a = -5, b = 5, eps = 1e-9) => forAll(60, () => { const x = rnd(a, b); return close(f(x), g(x), eps); });
/** identity in two variables */
export const id2 = (f: (x: number, y: number) => number, g: (x: number, y: number) => number, a = -5, b = 5, eps = 1e-9) => forAll(60, () => { const x = rnd(a, b), y = rnd(a, b); return close(f(x, y), g(x, y), eps); });
