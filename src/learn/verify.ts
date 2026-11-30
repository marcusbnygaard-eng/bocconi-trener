/** Helpers for numerically verifying formulas with random values. */
export const rnd = (a: number, b: number) => a + Math.random() * (b - a);
export const rint = (a: number, b: number) => Math.floor(rnd(a, b + 1));
export const close = (x: number, y: number, eps = 1e-9) => Math.abs(x - y) <= eps * Math.max(1, Math.abs(x), Math.abs(y));
/** run a property `n` times */
export const forAll = (n: number, f: () => boolean) => {
  for (let i = 0; i < n; i++) if (!f()) return false;
  return true;
};
