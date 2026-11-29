// Seeded RNG (mulberry32). All game randomness must go through an Rng instance.
// fork(name) gives an independent, deterministic stream per system (dungeon-gen,
// loot, combat...) so one system consuming numbers never shifts another's results.

export function hashSeed(str) {
  // FNV-1a, 32-bit
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Only used to pick a new game's seed. The seed is internal (never shown to the player).
export function randomSeedString() {
  try {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return String(a[0]);
  } catch (e) {
    return String(Math.floor(Math.random() * 4294967296));
  }
}

export class Rng {
  constructor(seedStr) {
    this.seedStr = String(seedStr);
    this.s = hashSeed(this.seedStr);
  }

  next() {
    this.s = (this.s + 0x6d2b79f5) >>> 0;
    let t = this.s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min, max) { return min + Math.floor(this.next() * (max - min + 1)); } // inclusive
  chance(p) { return this.next() < p; }
  pick(arr) { return arr[this.int(0, arr.length - 1)]; }

  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.int(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  fork(name) { return new Rng(this.seedStr + ':' + name); }
}
