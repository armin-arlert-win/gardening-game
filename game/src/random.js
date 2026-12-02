// Golden Trowel — small seeded random number generator.
// One job: deterministic randomness so a ?seed=N run (and every staged
// screenshot) plays out exactly the same way every time.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    // Mulberry32: tiny, fast, and stable across engines.
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickIndex(rng, count) {
  return Math.floor(rng() * count);
}

export function rollChance(rng, chance) {
  return rng() < chance;
}
