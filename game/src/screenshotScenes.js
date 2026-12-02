// screenshotScenes.js — builds the four deterministic scenes the maker's
// screenshots are taken from. Each scene is a real season state, set up
// bed by bed, so the pictures show the actual game exactly as it plays.

import { createNewSeason } from './gardenState.js';

function plantBed(state, index, cropId, ageDays, moisture, withered = false) {
  state.beds[index] = { cropId, ageDays, moisture, dryNights: withered ? 2 : 0, withered };
}

// A lush mid-season garden used behind the title card: every crop at
// several stages, sunflowers and pumpkins tall, the can already in hand.
function buildStartScene(seed) {
  const state = createNewSeason(seed);
  state.phase = 'title';
  state.day = 12;
  state.coins = 168;
  state.weather = 'sun';
  state.forecast = 'rain';
  const layout = [
    ['sunflower', 7, 3], ['tomato', 4, 2], ['pumpkin', 6, 2], ['cabbage', 5, 3], ['radish', 3, 2], ['carrot', 2, 1],
    ['tomato', 6, 3], ['pumpkin', 9, 2], ['radish', 1, 1], ['sunflower', 3, 2], ['cabbage', 2, 1], ['carrot', 4, 3],
    ['cabbage', 5, 2], ['radish', 3, 3], ['sunflower', 7, 3], ['tomato', 2, 1], ['pumpkin', 4, 1], ['carrot', 1, 2],
    ['pumpkin', 9, 3], ['carrot', 4, 2], ['tomato', 6, 2], ['radish', 0, 1], ['sunflower', 5, 2], ['cabbage', 3, 3],
  ];
  layout.forEach(([cropId, age, moisture], i) => plantBed(state, i, cropId, age, moisture));
  state.seedPouch = { radish: 4, carrot: 3, cabbage: 2, tomato: 2, sunflower: 1, pumpkin: 1 };
  state.harvestStock = { radish: 2, carrot: 1, cabbage: 1, tomato: 0, sunflower: 0, pumpkin: 0 };
  state.selectedTool = { kind: 'water' };
  state.gardenerBed = 6;
  state.ticker = 'Day 12: fast crops are paying off, and the slow vines are catching up.';
  state.stats = { planted: 38, harvested: 9, earned: 121, bestSale: 24 };
  return state;
}

// Day 9, mid-watering: the can is tilted over one bed, its soil dark and
// glistening while the beds around it are still pale and dry.
function buildPlayScene(seed) {
  const state = createNewSeason(seed);
  state.phase = 'playing';
  state.day = 9;
  state.coins = 96;
  state.stamina = 6;
  state.weather = 'sun';
  state.forecast = 'rain';
  const layout = [
    ['radish', 3, 2], ['carrot', 2, 1], null, ['tomato', 3, 2], ['cabbage', 1, 0], ['sunflower', 4, 2],
    ['pumpkin', 5, 1], ['radish', 0, 1], ['carrot', 4, 3], ['tomato', 6, 2], null, ['cabbage', 3, 1],
    ['sunflower', 2, 0], ['pumpkin', 9, 2], ['radish', 2, 1], ['carrot', 0, 3], ['tomato', 1, 1], ['cabbage', 5, 2],
    null, ['sunflower', 7, 3], ['pumpkin', 3, 1], ['radish', 3, 2], ['carrot', 3, 0], ['tomato', 4, 2],
  ];
  layout.forEach((cell, i) => {
    if (cell) plantBed(state, i, cell[0], cell[1], cell[2]);
  });
  plantBed(state, 8, 'carrot', 4, 3); // the bed being watered right now
  state.seedPouch = { radish: 2, carrot: 2, cabbage: 1, tomato: 1, sunflower: 1, pumpkin: 0 };
  state.harvestStock = { radish: 1, carrot: 0, cabbage: 0, tomato: 0, sunflower: 0, pumpkin: 0 };
  state.selectedTool = { kind: 'water' };
  state.gardenerBed = 8;
  state.wateringFx = { bedIndex: 8, ticksLeft: 14 };
  state.ticker = 'Rain is forecast tomorrow: save stamina, let the sky water tonight.';
  state.stats = { planted: 24, harvested: 3, earned: 43, bestSale: 11 };
  return state;
}

// Day 26, Flower Show week, light rain: ripe crops glow across the garden,
// the harvest tray is full and the show-price sunflowers are selling.
function buildHarvestScene(seed) {
  const state = createNewSeason(seed);
  state.phase = 'playing';
  state.day = 26;
  state.coins = 232;
  state.stamina = 7;
  state.weather = 'rain';
  state.forecast = 'sun';
  const layout = [
    ['sunflower', 7, 3], ['pumpkin', 9, 3], ['tomato', 6, 3], ['sunflower', 5, 2], ['cabbage', 5, 3], ['radish', 3, 3],
    ['tomato', 3, 2], ['sunflower', 7, 3], ['pumpkin', 7, 2], ['carrot', 4, 3], ['cabbage', 2, 2], ['sunflower', 6, 3],
    ['pumpkin', 9, 3], ['radish', 1, 2], ['tomato', 6, 3], ['carrot', 2, 1], ['sunflower', 7, 3], ['cabbage', 5, 3],
    ['carrot', 4, 2], ['sunflower', 4, 2], ['pumpkin', 5, 1], ['tomato', 2, 2], ['radish', 3, 3], ['sunflower', 7, 3],
  ];
  layout.forEach(([cropId, age, moisture], i) => plantBed(state, i, cropId, age, moisture));
  state.seedPouch = { radish: 1, carrot: 0, cabbage: 1, tomato: 0, sunflower: 2, pumpkin: 0 };
  state.harvestStock = { radish: 1, carrot: 2, cabbage: 3, tomato: 4, sunflower: 3, pumpkin: 2 };
  state.selectedTool = { kind: 'harvest' };
  state.gardenerBed = 16;
  state.ticker = 'Flower Show week: sunflowers sell for x1.5 until day 28.';
  state.popups = [
    { x: 300, y: 210, text: '+36c SHOW PRICE', ticksLeft: 60 },
    { x: 560, y: 330, text: '+34c PUMPKIN', ticksLeft: 52 },
  ];
  state.stats = { planted: 57, harvested: 31, earned: 388, bestSale: 36 };
  return state;
}

// The season is over: a full calendar, a fat purse and the rating card,
// with the last ripe beds still glowing behind it at sunset.
function buildEndScene(seed) {
  const state = createNewSeason(seed);
  state.phase = 'finished';
  state.day = 28;
  state.coins = 342;
  state.stamina = 10;
  state.weather = 'sun';
  state.forecast = 'sun';
  const layout = [
    ['sunflower', 7, 3], ['pumpkin', 9, 2], ['tomato', 6, 3], ['cabbage', 5, 2], ['sunflower', 7, 3], ['pumpkin', 9, 3],
    ['carrot', 4, 2], ['sunflower', 7, 2], ['radish', 3, 3], ['tomato', 6, 2], ['pumpkin', 8, 1], ['cabbage', 5, 3],
    ['sunflower', 6, 3], ['tomato', 5, 2], ['carrot', 4, 3], ['sunflower', 7, 3], ['pumpkin', 9, 2], ['radish', 3, 2],
    ['cabbage', 4, 1], ['sunflower', 7, 3], ['tomato', 6, 3], ['carrot', 3, 2], ['pumpkin', 9, 3], ['sunflower', 5, 2],
  ];
  layout.forEach(([cropId, age, moisture], i) => plantBed(state, i, cropId, age, moisture));
  state.seedPouch = { radish: 0, carrot: 1, cabbage: 0, tomato: 0, sunflower: 1, pumpkin: 0 };
  state.harvestStock = { radish: 0, carrot: 1, cabbage: 0, tomato: 1, sunflower: 1, pumpkin: 0 };
  state.selectedTool = { kind: 'harvest' };
  state.gardenerBed = 13;
  state.ticker = 'The season is over. Time to count the harvest.';
  state.stats = { planted: 64, harvested: 49, earned: 547, bestSale: 51 };
  return state;
}

export function buildScreenshotScene(name, seed) {
  if (name === 'play') return buildPlayScene(seed);
  if (name === 'harvest') return buildHarvestScene(seed);
  if (name === 'end') return buildEndScene(seed);
  return buildStartScene(seed);
}
