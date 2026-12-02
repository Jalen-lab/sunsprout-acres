// soilAndWater.js — everything about soil moisture.
// Moisture is the game's memory: it is stored per bed, spent by the sun,
// restored by the watering can or the rain, and it carries across days.

import { WEATHER_KINDS } from './cropCatalog.js';

export const MAX_MOISTURE = 3;

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  bed.moisture = MAX_MOISTURE;
  state.wateringFx = { bedIndex, ticksLeft: 26 };
  state.gardenerBed = bedIndex;
}

export function rainSoaksEveryBed(state) {
  for (const bed of state.beds) bed.moisture = MAX_MOISTURE;
}

// Called once per night with the weather of the day that just ended.
export function evaporateOvernight(state, weatherKind) {
  const drying = WEATHER_KINDS[weatherKind].drying;
  if (drying === 0) return;
  for (const bed of state.beds) {
    bed.moisture = Math.max(0, bed.moisture - drying);
  }
}

export function moistureWord(moisture) {
  if (moisture >= 3) return 'soaked';
  if (moisture === 2) return 'moist';
  if (moisture === 1) return 'dry';
  return 'parched';
}

// Soil colour follows moisture, so a watered bed reads at a glance:
// pale and dusty when dry, deep and rich when soaked.
export function soilColorFor(moisture) {
  if (moisture >= 3) return '#4A3120';
  if (moisture === 2) return '#6B4A2E';
  if (moisture === 1) return '#8A6844';
  return '#A98A5F';
}
