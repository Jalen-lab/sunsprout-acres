// gardenState.js — builds the state of one season and holds its shape.
// A season state is plain data: beds, purse, inventories, calendar, weather.
// Every other module reads or mutates this object; nothing hides elsewhere.

import { BED_COUNT, DAILY_STAMINA, STARTING_COINS } from './cropCatalog.js';
import { createSeededRandom } from './seededRandom.js';

export function createEmptyBed() {
  return {
    cropId: null,     // which crop is planted here, if any
    ageDays: 0,       // nights of successful growth so far
    moisture: 1,      // soil moisture 0 (bone dry) .. 3 (soaked)
    dryNights: 0,     // consecutive nights the crop went thirsty
    withered: false,  // two dry nights in a row ruin the crop
  };
}

export function createNewSeason(seed) {
  const random = createSeededRandom(seed);
  const beds = [];
  for (let i = 0; i < BED_COUNT; i += 1) beds.push(createEmptyBed());
  return {
    phase: 'title', // 'title' | 'playing' | 'finished'
    day: 1,
    coins: STARTING_COINS,
    stamina: DAILY_STAMINA,
    weather: 'sun',
    forecast: 'cloud',
    random,
    beds,
    seedPouch: { radish: 3, carrot: 2, cabbage: 1, tomato: 0, sunflower: 0, pumpkin: 0 },
    harvestStock: { radish: 0, carrot: 0, cabbage: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    selectedTool: { kind: 'seed', cropId: 'radish' },
    hoverBed: -1,
    gardenerBed: 7, // the bed the gardener is standing at
    wateringFx: null, // { bedIndex, ticksLeft } while the can is pouring
    popups: [], // floating notes: { x, y, text, ticksLeft }
    ticker: 'A new season. Plant fast crops first, save sunflowers for show week.',
    stats: { planted: 0, harvested: 0, earned: 0, bestSale: 0 },
  };
}

export function totalHarvestCount(state) {
  return Object.values(state.harvestStock).reduce((sum, n) => sum + n, 0);
}

export function addPopup(state, x, y, text) {
  state.popups.push({ x, y, text, ticksLeft: 70 });
  if (state.popups.length > 6) state.popups.shift();
}

export function tickEffects(state) {
  if (state.wateringFx) {
    state.wateringFx.ticksLeft -= 1;
    if (state.wateringFx.ticksLeft <= 0) state.wateringFx = null;
  }
  for (const popup of state.popups) popup.ticksLeft -= 1;
  state.popups = state.popups.filter((popup) => popup.ticksLeft > 0);
}
