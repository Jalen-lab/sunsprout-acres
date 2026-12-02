// farmActions.js — everything the player can do with a click or a key.
// Planting, watering, harvesting, buying seed and selling the harvest:
// each action checks its cost, mutates the season state and leaves a note.

import { SEASON_GOAL_COINS, cropById, sellPriceOnDay } from './cropCatalog.js';
import { createEmptyBed } from './gardenState.js';
import { waterBed } from './soilAndWater.js';
import { isMature } from './cropGrowth.js';
import { advanceDay, isLastDay } from './seasonClock.js';

export function selectSeedTool(state, cropId) {
  state.selectedTool = { kind: 'seed', cropId };
}

export function selectWaterTool(state) {
  state.selectedTool = { kind: 'water' };
}

export function selectHarvestTool(state) {
  state.selectedTool = { kind: 'harvest' };
}

export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (state.coins < crop.seedPrice) {
    state.ticker = `Not enough coins for ${crop.name} seed (${crop.seedPrice}c). Sell some harvest first.`;
    return false;
  }
  state.coins -= crop.seedPrice;
  state.seedPouch[cropId] += 1;
  state.ticker = `Bought 1 ${crop.name} seed for ${crop.seedPrice}c.`;
  return true;
}

export function plantSeed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  const cropId = state.selectedTool.cropId;
  if (bed.cropId) { state.ticker = 'That bed is already planted. Pick an empty bed.'; return; }
  if (state.seedPouch[cropId] <= 0) {
    state.ticker = `No ${cropById(cropId).name} seeds left. Click the seed card price to buy one.`;
    return;
  }
  if (state.stamina <= 0) { state.ticker = 'Out of stamina. End the day to rest.'; return; }
  state.seedPouch[cropId] -= 1;
  state.stamina -= 1;
  state.beds[bedIndex] = { ...createEmptyBed(), cropId, moisture: bed.moisture };
  state.gardenerBed = bedIndex;
  state.stats.planted += 1;
  state.ticker = `Planted ${cropById(cropId).name}. It needs ${cropById(cropId).growDays} watered nights.`;
}

export function waterSelectedBed(state, bedIndex) {
  if (state.stamina <= 0) { state.ticker = 'Out of stamina. End the day to rest.'; return; }
  state.stamina -= 1;
  waterBed(state, bedIndex);
  state.ticker = 'Watered deep. This bed will grow tonight.';
}

export function harvestCrop(state, bedIndex, bedCenter) {
  const bed = state.beds[bedIndex];
  if (!bed.cropId) { state.ticker = 'Nothing planted in that bed yet.'; return; }
  if (bed.withered) {
    state.beds[bedIndex] = { ...createEmptyBed(), moisture: bed.moisture };
    state.gardenerBed = bedIndex;
    state.ticker = 'Cleared the withered crop. Keep beds watered to avoid this.';
    return;
  }
  if (!isMature(bed)) { state.ticker = 'Not ripe yet. The pill on the bed counts the nights left.'; return; }
  if (state.stamina <= 0) { state.ticker = 'Out of stamina. End the day to rest.'; return; }
  state.stamina -= 1;
  state.harvestStock[bed.cropId] += 1;
  state.stats.harvested += 1;
  state.gardenerBed = bedIndex;
  state.beds[bedIndex] = { ...createEmptyBed(), moisture: bed.moisture };
  state.ticker = `Harvested ${cropById(bed.cropId).name}. Sell it from the harvest tray.`;
  return bedCenter;
}

export function sellOneHarvest(state, cropId) {
  if (state.harvestStock[cropId] <= 0) return;
  const price = sellPriceOnDay(cropById(cropId), state.day);
  state.harvestStock[cropId] -= 1;
  state.coins += price;
  state.stats.earned += price;
  state.stats.bestSale = Math.max(state.stats.bestSale, price);
  state.ticker = `Sold ${cropById(cropId).name} for ${price}c.`;
}

export function sellAllHarvest(state) {
  let total = 0;
  let count = 0;
  for (const cropId of Object.keys(state.harvestStock)) {
    while (state.harvestStock[cropId] > 0) {
      const price = sellPriceOnDay(cropById(cropId), state.day);
      state.harvestStock[cropId] -= 1;
      total += price;
      count += 1;
    }
  }
  if (count === 0) { state.ticker = 'The harvest tray is empty. Grow something first.'; return; }
  state.coins += total;
  state.stats.earned += total;
  state.stats.bestSale = Math.max(state.stats.bestSale, total);
  state.ticker = `Sold ${count} item(s) for ${total}c.`;
}

export function useToolOnBed(state, bedIndex, bedCenter) {
  state.gardenerBed = bedIndex;
  if (state.selectedTool.kind === 'seed') plantSeed(state, bedIndex);
  else if (state.selectedTool.kind === 'water') waterSelectedBed(state, bedIndex);
  else harvestCrop(state, bedIndex, bedCenter);
}

export function endDay(state) {
  if (state.phase !== 'playing') return;
  if (isLastDay(state)) {
    state.phase = 'finished';
    state.ticker = 'The season is over. Time to count the harvest.';
    return;
  }
  advanceDay(state);
}

export function gardenerRating(coins) {
  if (coins >= SEASON_GOAL_COINS) return 'Master Gardener';
  if (coins >= 200) return 'Green Thumb';
  if (coins >= 120) return 'Gardener';
  return 'Novice Gardener';
}

export function startSeason(state) {
  if (state.phase === 'title') state.phase = 'playing';
}

export function restartSeason(state, freshState) {
  Object.assign(state, freshState);
}
