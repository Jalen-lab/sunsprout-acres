// cropCatalog.js — the data table for Sunsprout Acres.
// Every crop, weather kind and season constant lives here and nowhere else,
// so the balance of the game can be read (and tuned) from this one file.

export const SEASON_DAYS = 28;
export const STARTING_COINS = 40;
export const DAILY_STAMINA = 10;
export const SEASON_GOAL_COINS = 300;
export const FLOWER_SHOW_FIRST_DAY = 25; // sunflower show week: days 25..28
export const FLOWER_SHOW_MULTIPLIER = 1.5;
export const BED_COUNT = 24;
export const GRID_COLUMNS = 6;

// thirst: soil moisture (0..3) a bed must hold overnight for the crop to grow.
// hardy crops keep growing in dry soil that would stall the others.
export const CROP_CATALOG = [
  {
    id: 'radish', name: 'Radish', seedPrice: 3, sellPrice: 8, growDays: 3,
    thirst: 1, hardy: false, blurb: 'Fast money, ready in 3 days',
    leafColor: '#3FA34D', fruitColor: '#E5484D', accentColor: '#F6C6C8',
  },
  {
    id: 'carrot', name: 'Carrot', seedPrice: 4, sellPrice: 11, growDays: 4,
    thirst: 1, hardy: false, blurb: 'Steady earner, feathery tops',
    leafColor: '#4CAF50', fruitColor: '#F08A24', accentColor: '#FFD9A0',
  },
  {
    id: 'cabbage', name: 'Cabbage', seedPrice: 5, sellPrice: 14, growDays: 5,
    thirst: 1, hardy: true, blurb: 'Drought-hardy rosette',
    leafColor: '#7FB069', fruitColor: '#B7D99A', accentColor: '#E3F0D2',
  },
  {
    id: 'tomato', name: 'Tomato', seedPrice: 7, sellPrice: 20, growDays: 6,
    thirst: 2, hardy: false, blurb: 'Thirsty, pays well at day 6',
    leafColor: '#2E7D43', fruitColor: '#D93636', accentColor: '#FFB3A7',
  },
  {
    id: 'sunflower', name: 'Sunflower', seedPrice: 8, sellPrice: 24, growDays: 7,
    thirst: 2, hardy: false, blurb: 'Show week pays x1.5 (days 25-28)',
    leafColor: '#3E9B4F', fruitColor: '#F7B731', accentColor: '#8A5A2B',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', seedPrice: 10, sellPrice: 34, growDays: 9,
    thirst: 1, hardy: false, blurb: 'Slow vine, biggest payout',
    leafColor: '#4E9A51', fruitColor: '#E8720C', accentColor: '#F7C873',
  },
];

export const WEATHER_KINDS = {
  sun:   { id: 'sun',   name: 'Sunny',  icon: 'SUN',  drying: 2 },
  cloud: { id: 'cloud', name: 'Cloudy', icon: 'CLD',  drying: 1 },
  rain:  { id: 'rain',  name: 'Rain',   icon: 'RAN',  drying: 0 },
};

// Weighted draw for tomorrow's weather: dry spells and wet spells both happen.
export const WEATHER_DRAW_TABLE = [
  { kind: 'sun', weight: 45 },
  { kind: 'cloud', weight: 35 },
  { kind: 'rain', weight: 20 },
];

export function cropById(cropId) {
  return CROP_CATALOG.find((crop) => crop.id === cropId) || null;
}

export function sellPriceOnDay(crop, day) {
  if (crop.id === 'sunflower' && day >= FLOWER_SHOW_FIRST_DAY) {
    return Math.round(crop.sellPrice * FLOWER_SHOW_MULTIPLIER);
  }
  return crop.sellPrice;
}
