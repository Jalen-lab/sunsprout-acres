// cropGrowth.js — how crops grow, stall and wither overnight.
// A crop grows one night at a time, and only while its bed holds enough
// water for it. Two thirsty nights in a row and the crop withers.

import { cropById } from './cropCatalog.js';

// Growth stages the renderer draws: 0 seed, 1 sprout, 2 growing, 3 mature.
export function growthStageOf(bed) {
  if (!bed.cropId) return -1;
  const crop = cropById(bed.cropId);
  if (bed.ageDays >= crop.growDays) return 3;
  if (bed.ageDays === 0) return 0;
  const ratio = bed.ageDays / crop.growDays;
  return ratio < 0.45 ? 1 : 2;
}

export function isMature(bed) {
  return growthStageOf(bed) === 3;
}

export function nightsLeftFor(bed) {
  if (!bed.cropId) return 0;
  const crop = cropById(bed.cropId);
  return Math.max(0, crop.growDays - bed.ageDays);
}

// One night of growth for the whole garden. Returns a summary the season
// clock turns into the morning ticker line.
export function growCropsOvernight(state) {
  const summary = { grew: 0, becameReady: 0, withered: 0, stalled: 0 };
  for (const bed of state.beds) {
    if (!bed.cropId || bed.withered) continue;
    const crop = cropById(bed.cropId);
    const wasMature = bed.ageDays >= crop.growDays;
    if (wasMature) continue;
    const drinksEnough = bed.moisture >= crop.thirst || (crop.hardy && bed.moisture >= 1);
    if (drinksEnough) {
      bed.ageDays += 1;
      bed.dryNights = 0;
      summary.grew += 1;
      if (bed.ageDays >= crop.growDays) summary.becameReady += 1;
    } else {
      bed.dryNights += 1;
      summary.stalled += 1;
      if (bed.dryNights >= 2) {
        bed.withered = true;
        summary.withered += 1;
      }
    }
  }
  return summary;
}
