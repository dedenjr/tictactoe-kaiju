export interface SeededRng {
  next: () => number;
  range: (min: number, max: number) => number;
  int: (min: number, max: number) => number;
  pick: <T>(items: readonly T[]) => T;
  chance: (probability: number) => boolean;
}

/**
 * Deterministic Mulberry32 PRNG so procedural buildings, trees, and debris
 * stay consistent across React re-renders.
 */
export function createSeededRandom(seed: number): SeededRng {
  let state = seed >>> 0;

  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const range = (min: number, max: number): number => min + next() * (max - min);

  const int = (min: number, max: number): number =>
    Math.floor(range(min, max + 1));

  const pick = <T,>(items: readonly T[]): T => {
    const idx = Math.floor(next() * items.length);
    return items[idx] as T;
  };

  const chance = (probability: number): boolean => next() < probability;

  return { next, range, int, pick, chance };
}
