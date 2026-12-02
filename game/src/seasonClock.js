// seasonClock.js — the turning of days.
// Ending a day runs the night in a fixed order: rain soaks the beds, crops
// grow or go thirsty, the sun and wind dry the soil, then tomorrow arrives
// with its weather already forecast the day before.

import { DAILY_STAMINA, SEASON_DAYS, WEATHER_DRAW_TABLE } from './cropCatalog.js';
import { evaporateOvernight, rainSoaksEveryBed } from './soilAndWater.js';
import { growCropsOvernight } from './cropGrowth.js';

export function rollNextWeather(state) {
  return state.random.pickWeighted(WEATHER_DRAW_TABLE);
}

export function advanceDay(state) {
  const endedWeather = state.weather;
  if (endedWeather === 'rain') rainSoaksEveryBed(state);
  const growth = growCropsOvernight(state);
  evaporateOvernight(state, endedWeather);

  state.day += 1;
  state.weather = state.forecast;
  state.forecast = rollNextWeather(state);
  state.stamina = DAILY_STAMINA;

  const notes = [];
  if (endedWeather === 'rain') notes.push('Rain soaked every bed for free');
  if (growth.becameReady > 0) notes.push(`${growth.becameReady} crop(s) ready to harvest`);
  if (growth.withered > 0) notes.push(`${growth.withered} crop(s) withered from thirst`);
  if (growth.stalled > 0 && growth.withered === 0) {
    notes.push(`${growth.stalled} crop(s) stalled, too dry to grow`);
  }
  if (state.day === SEASON_DAYS - 2) notes.push('Last planting days: only fast crops still pay off');
  if (state.day >= 25 && state.day <= SEASON_DAYS) notes.push('Flower Show week: sunflowers sell for x1.5');
  state.ticker = notes.length > 0 ? notes.join(' · ') : 'A quiet night in the garden.';
  return growth;
}

export function isLastDay(state) {
  return state.day >= SEASON_DAYS;
}
