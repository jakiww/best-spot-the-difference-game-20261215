// Deterministic seeded random: both panels must paint the exact
// same stars, crowds and clutter, so every scene reseeds before it
// draws and the two pictures differ only where a difference says so.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pick(rand, list) {
  return list[Math.floor(rand() * list.length)];
}

// Inclusive integer in [lo, hi], for star counts and crowd heights.
export function intRange(rand, lo, hi) {
  return lo + Math.floor(rand() * (hi - lo + 1));
}

// Float in [lo, hi), the shape most painter jitter wants.
export function range(rand, lo, hi) {
  return lo + rand() * (hi - lo);
}
