// Sunsprout Acres — random.js
// A small seeded random number generator (mulberry32), so a season — and every screenshot
// scene — plays out exactly the same way from the same seed.

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Roll one day's weather: half the days sunny, a third cloudy, the rest rain.
export function rollWeather(rng) {
  const roll = rng();
  if (roll < 0.5) return 'sunny';
  if (roll < 0.82) return 'cloudy';
  return 'rain';
}
