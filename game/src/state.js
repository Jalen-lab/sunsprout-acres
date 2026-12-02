// Sunsprout Acres — state.js
// The whole state of one season, and nothing else: beds, purse, seed pouch, harvest basket,
// the calendar and the weather. Rules that change it live in garden.js; this file only makes it.

import { CROPS, PLOT_COUNT, SEASON_DAYS, STAMINA_PER_DAY, START_GOLD } from './config.js';
import { makeRng, rollWeather } from './random.js';

// One soil bed. crop is a crop id or null; progress counts watered nights of growth;
// moisture is 0..100 and carries between days; dryNights counts nights spent dry in a row;
// wilted halves the harvest once it has suffered too many dry nights.
export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 55, dryNights: 0, wilted: false };
}

export function createGame(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(emptyPlot());

  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] = 0;
    harvest[crop.id] = 0;
  }
  // The season opens with a small gift pouch: a few quick seeds to get the first beds going.
  seeds.radish = 4;
  seeds.carrot = 2;

  return {
    seed,
    rng,
    day: 1,
    seasonDays: SEASON_DAYS,
    gold: START_GOLD,
    stamina: STAMINA_PER_DAY,
    maxStamina: STAMINA_PER_DAY,
    weatherToday: rollWeather(rng),
    weatherTomorrow: rollWeather(rng),
    plots,
    seeds,
    harvest,
    totalHarvested: 0,
    totalEarned: 0,
    started: false,
    over: false,
    message: 'Pick a seed, then click a bed to plant it.',
  };
}

// Growth stage of a plot for drawing and rules: 0 empty, 1 seed in the soil, 2 sprout,
// 3 growing plant, 4 ready to harvest.
export function plotStage(plot) {
  if (!plot.crop) return 0;
  const crop = CROPS.find((c) => c.id === plot.crop);
  if (!crop) return 0;
  if (plot.progress <= 0) return 1;
  if (plot.progress >= crop.growDays) return 4;
  if (plot.progress >= crop.growDays / 2) return 3;
  return 2;
}

export function isReady(plot) {
  return plotStage(plot) === 4;
}
