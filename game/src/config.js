// Sunsprout Acres — config.js
// The season's constants: crops with their own schedules and prices, weather, and the rules
// of the 28-day season. Everything the other modules need to agree on lives here.

// The season lasts 28 days of spring; the garden is judged on the gold banked by its end.
export const SEASON_DAYS = 28;
export const START_GOLD = 40;
export const STAMINA_PER_DAY = 12;
export const GOLD_TARGET = 300;

// The garden grid: 6 columns by 4 rows of soil beds.
export const GRID_COLS = 6;
export const GRID_ROWS = 4;
export const PLOT_COUNT = GRID_COLS * GRID_ROWS;

// Six crops, each on its own schedule. seedPrice buys one seed; growDays is the number of
// watered days it needs; yieldPerHarvest is how many produce one bed gives; sellPrice is the
// gold for one produce. thirst is how fast the bed dries out while this crop grows in it.
export const CROPS = [
  { id: 'radish',    name: 'Radish',    seedPrice: 3, growDays: 3, yieldPerHarvest: 2, sellPrice: 4,  thirst: 0.8, leaf: '#4da34d', fruit: '#e2492f' },
  { id: 'carrot',    name: 'Carrot',    seedPrice: 4, growDays: 4, yieldPerHarvest: 2, sellPrice: 5,  thirst: 0.9, leaf: '#57a639', fruit: '#f07f1a' },
  { id: 'cabbage',   name: 'Cabbage',   seedPrice: 5, growDays: 5, yieldPerHarvest: 1, sellPrice: 12, thirst: 0.6, leaf: '#79c25f', fruit: '#a5d98d' },
  { id: 'tomato',    name: 'Tomato',    seedPrice: 6, growDays: 6, yieldPerHarvest: 3, sellPrice: 5,  thirst: 1.3, leaf: '#3e8e41', fruit: '#d92b1f' },
  { id: 'sunflower', name: 'Sunflower', seedPrice: 7, growDays: 7, yieldPerHarvest: 1, sellPrice: 16, thirst: 1.0, leaf: '#4c9a4c', fruit: '#f7b731' },
  { id: 'pumpkin',   name: 'Pumpkin',   seedPrice: 8, growDays: 9, yieldPerHarvest: 1, sellPrice: 22, thirst: 1.1, leaf: '#458b45', fruit: '#e67e22' },
];

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) || null;
}

// Sunflowers sold during the flower show (the last four days) fetch a bonus price.
export const FLOWER_SHOW_FROM_DAY = 25;
export const FLOWER_SHOW_MULTIPLIER = 1.5;

// Weather for a day: how much moisture every bed loses, and whether rain waters them all.
// Rain sets every bed's moisture to full; the gardener still spends the day as usual.
export const WEATHERS = {
  sunny:  { id: 'sunny',  label: 'Sunny',  icon: 'sun',   evaporation: 46, rain: false },
  cloudy: { id: 'cloudy', label: 'Cloudy', icon: 'cloud', evaporation: 30, rain: false },
  rain:   { id: 'rain',   label: 'Rain',   icon: 'rain',  evaporation: 0,  rain: true },
};

// A bed at or below this moisture is dry: the crop in it does not grow that night.
export const DRY_AT_OR_BELOW = 20;
// A crop left dry this many nights in a row wilts and its harvest is halved (rounded down, min 0... but never below 1 if it was going to give any).
export const WILT_AFTER_DRY_NIGHTS = 2;

// Season-end ratings by gold banked.
export const RATINGS = [
  { minGold: 300, title: 'Master Gardener' },
  { minGold: 200, title: 'Green Thumb' },
  { minGold: 120, title: 'Gardener' },
  { minGold: 0,   title: 'Novice Gardener' },
];

export function ratingForGold(gold) {
  return RATINGS.find((rating) => gold >= rating.minGold) || RATINGS[RATINGS.length - 1];
}
