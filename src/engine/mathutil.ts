export const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
export const C = (n: number, k: number): number => {
  if (k < 0 || k > n) return 0;
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return Math.round(r);
};
export const P = (n: number, k: number): number => {
  let r = 1;
  for (let i = 0; i < k; i++) r *= n - i;
  return r;
};

/** Polynomial long division (coefficients highest first). Returns [quotient, remainder]. */
export function polyDivide(num: number[], den: number[]): [number[], number[]] {
  const out = [...num];
  const q: number[] = [];
  const dl = den.length;
  for (let i = 0; i <= num.length - dl; i++) {
    const coef = out[i] / den[0];
    q.push(coef);
    for (let j = 0; j < dl; j++) out[i + j] -= coef * den[j];
  }
  return [q, out.slice(num.length - dl + 1)];
}

/** all permutations of an array (small n only) */
export function permutations<T>(arr: T[]): T[][] {
  if (arr.length <= 1) return [arr.slice()];
  const res: T[][] = [];
  arr.forEach((x, i) => {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of permutations(rest)) res.push([x, ...p]);
  });
  return res;
}

/** count subsets of {0..n-1} matching a predicate on the bitmask */
export function countSubsets(n: number, pred: (mask: number) => boolean): number {
  let c = 0;
  for (let m = 0; m < 1 << n; m++) if (pred(m)) c++;
  return c;
}
export const popcount = (m: number) => {
  let c = 0;
  while (m) {
    c += m & 1;
    m >>>= 1;
  }
  return c;
};

export const approx = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));

export const sum = (a: number[]) => a.reduce((s, x) => s + x, 0);
