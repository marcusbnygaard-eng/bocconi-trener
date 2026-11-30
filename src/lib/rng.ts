export interface Rng {
  next(): number;
  int(a: number, b: number): number;
  intNZ(a: number, b: number): number;
  pick<T>(arr: readonly T[]): T;
  shuffle<T>(arr: T[]): T[];
  bool(p?: number): boolean;
  sign(): 1 | -1;
}

export function makeRng(seed: number): Rng {
  let s = seed >>> 0 || 0x9e3779b9;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (a: number, b: number) => a + Math.floor(next() * (b - a + 1));
  return {
    next,
    int,
    intNZ(a, b) {
      for (;;) {
        const v = int(a, b);
        if (v !== 0) return v;
      }
    },
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    shuffle(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    },
    bool: (p = 0.5) => next() < p,
    sign: () => (next() < 0.5 ? 1 : -1),
  };
}

export const randomSeed = () => Math.floor(Math.random() * 2 ** 31);
