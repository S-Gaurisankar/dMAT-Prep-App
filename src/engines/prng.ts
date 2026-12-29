/**
 * Deterministic, seedable PRNG (Mulberry32 with FNV-1a string hashing).
 * Pure TypeScript, zero DOM or framework dependencies.
 */

export function normalizeSeed(seed?: number | string): number {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    return (Math.floor(seed) >>> 0) || 0x9e3779b9;
  }
  if (typeof seed === 'string' && seed.length > 0) {
    // FNV-1a 32-bit hash
    let hash = 0x811c9dc5;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0) || 0x9e3779b9;
  }
  // Fallback non-deterministic seed when omitted
  return ((Math.random() * 0xffffffff) >>> 0) || 0x9e3779b9;
}

export class SeededRng {
  private state: number;
  readonly seed: number;

  constructor(seed?: number | string) {
    this.seed = normalizeSeed(seed);
    this.state = this.seed;
  }

  /** Returns a float in [0, 1). */
  next(): number {
    let t = (this.state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Returns an integer in [min, max] inclusive. */
  int(min: number, max: number): number {
    const lo = Math.ceil(Math.min(min, max));
    const hi = Math.floor(Math.max(min, max));
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  /** Returns true with probability p. */
  chance(p: number): boolean {
    return this.next() < p;
  }

  /** Picks one random item from a non-empty array. */
  pick<T>(items: readonly T[]): T {
    if (items.length === 0) {
      throw new Error('Cannot pick from empty array');
    }
    return items[Math.floor(this.next() * items.length)];
  }

  /** Returns a shuffled copy of the array using Fisher-Yates. */
  shuffle<T>(items: readonly T[]): T[] {
    const out = items.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  /** Picks k distinct items from an array without replacement. */
  sample<T>(items: readonly T[], k: number): T[] {
    if (k > items.length) {
      throw new Error(`Cannot sample ${k} items from length ${items.length}`);
    }
    return this.shuffle(items).slice(0, k);
  }
}

/** Derive a deterministic child seed from a base seed and string tag. */
export function deriveSeed(baseSeed: number | string, tag: string): number {
  const b = normalizeSeed(baseSeed);
  return normalizeSeed(`${b}:${tag}`);
}
