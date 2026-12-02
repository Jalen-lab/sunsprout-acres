// seededRandom.js — a tiny deterministic random generator (mulberry32).
// One seed makes one season: weather and screenshot scenes are reproducible.

export function createSeededRandom(seed) {
  let state = seed >>> 0;
  return {
    nextFloat() {
      state = (state + 0x6D2B79F5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    nextInt(limit) {
      return Math.floor(this.nextFloat() * limit);
    },
    pickWeighted(table) {
      const total = table.reduce((sum, row) => sum + row.weight, 0);
      let roll = this.nextFloat() * total;
      for (const row of table) {
        roll -= row.weight;
        if (roll <= 0) return row.kind;
      }
      return table[table.length - 1].kind;
    },
    snapshot() {
      return state;
    },
  };
}
