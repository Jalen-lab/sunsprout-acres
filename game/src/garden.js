// Sunsprout Acres — garden.js
// The rules of the garden: planting, watering, harvesting, buying and selling, and what
// happens overnight — growth, drying soil, rain, and the calendar turning.

import {
  CROPS, DRY_AT_OR_BELOW, FLOWER_SHOW_FROM_DAY, FLOWER_SHOW_MULTIPLIER,
  STAMINA_PER_DAY, WEATHERS, WILT_AFTER_DRY_NIGHTS, cropById,
} from './config.js';
import { emptyPlot, isReady } from './state.js';
import { rollWeather } from './random.js';

function spendStamina(state, amount) {
  if (state.stamina < amount) {
    state.message = 'No stamina left today — end the day to rest.';
    return false;
  }
  state.stamina -= amount;
  return true;
}

// Plant one seed of cropId in plot i. The seed comes out of the pouch.
export function plantAt(state, i, cropId) {
  const plot = state.plots[i];
  const crop = cropById(cropId);
  if (!crop || plot.crop) return false;
  if (state.day + crop.growDays - 1 > state.seasonDays) {
    state.message = `${crop.name} needs ${crop.growDays} days — too late in the season now.`;
    return false;
  }
  if (state.seeds[cropId] <= 0) {
    state.message = `No ${crop.name} seeds left — buy more in the seed pouch.`;
    return false;
  }
  if (!spendStamina(state, 1)) return false;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.dryNights = 0;
  plot.wilted = false;
  state.message = `Planted ${crop.name}. It grows on watered nights — keep its soil moist.`;
  return true;
}

// Water plot i with the can: its soil goes back to fully moist.
export function waterAt(state, i) {
  const plot = state.plots[i];
  if (plot.moisture >= 100) {
    state.message = 'That bed is already soaked.';
    return false;
  }
  if (!spendStamina(state, 1)) return false;
  plot.moisture = 100;
  state.message = plot.crop ? 'Watered. The crop will grow tonight.' : 'Watered the empty bed.';
  return true;
}

// Harvest a ready plot into the basket. A wilted crop gives half (at least one if it gave any).
export function harvestAt(state, i) {
  const plot = state.plots[i];
  if (!plot.crop || !isReady(plot)) return false;
  if (!spendStamina(state, 1)) return false;
  const crop = cropById(plot.crop);
  let amount = crop.yieldPerHarvest;
  if (plot.wilted) amount = Math.max(1, Math.floor(amount / 2));
  state.harvest[plot.crop] += amount;
  state.totalHarvested += amount;
  state.message = plot.wilted
    ? `Harvested ${amount} ${crop.name} — the dry spell wilted it, so the yield is small.`
    : `Harvested ${amount} ${crop.name} into the basket.`;
  state.plots[i] = emptyPlot();
  state.plots[i].moisture = plot.moisture;
  return true;
}

// Buy one seed into the pouch.
export function buySeed(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (state.gold < crop.seedPrice) {
    state.message = `Not enough gold for a ${crop.name} seed (${crop.seedPrice}g).`;
    return false;
  }
  state.gold -= crop.seedPrice;
  state.seeds[cropId] += 1;
  state.message = `Bought a ${crop.name} seed for ${crop.seedPrice}g.`;
  return true;
}

// The price one produce of a crop sells for today (the flower show pays extra for sunflowers).
export function sellPriceToday(state, cropId) {
  const crop = cropById(cropId);
  if (!crop) return 0;
  if (cropId === 'sunflower' && state.day >= FLOWER_SHOW_FROM_DAY) {
    return Math.round(crop.sellPrice * FLOWER_SHOW_MULTIPLIER);
  }
  return crop.sellPrice;
}

export function sellOne(state, cropId) {
  if (state.harvest[cropId] <= 0) return false;
  const price = sellPriceToday(state, cropId);
  state.harvest[cropId] -= 1;
  state.gold += price;
  state.totalEarned += price;
  const crop = cropById(cropId);
  state.message = `Sold a ${crop.name} for ${price}g.`;
  return true;
}

export function sellAll(state) {
  let gained = 0;
  for (const crop of CROPS) {
    while (state.harvest[crop.id] > 0) {
      state.harvest[crop.id] -= 1;
      gained += sellPriceToday(state, crop.id);
    }
  }
  if (gained <= 0) {
    state.message = 'The basket is empty — nothing to sell.';
    return false;
  }
  state.gold += gained;
  state.totalEarned += gained;
  state.message = `Sold the whole basket for ${gained}g.`;
  return true;
}

// End the day: every crop in moist soil grows a night, dry soil stalls and eventually wilts,
// rain waters every bed, then the calendar turns and stamina refills. After the last day the
// season is over and the garden is rated on the gold banked.
export function endDay(state) {
  if (state.over) return;
  const weather = WEATHERS[state.weatherToday];
  for (const plot of state.plots) {
    if (weather.rain) plot.moisture = 100;
    if (plot.crop) {
      const crop = cropById(plot.crop);
      if (plot.moisture > DRY_AT_OR_BELOW) {
        if (!isReady(plot)) plot.progress += 1;
        plot.dryNights = 0;
      } else {
        plot.dryNights += 1;
        if (plot.dryNights >= WILT_AFTER_DRY_NIGHTS) plot.wilted = true;
      }
      plot.moisture = Math.max(0, plot.moisture - weather.evaporation * crop.thirst);
    } else {
      plot.moisture = Math.max(0, plot.moisture - weather.evaporation * 0.7);
    }
  }
  if (state.day >= state.seasonDays) {
    state.over = true;
    state.message = 'The season is over — the garden is judged on the gold you banked.';
    return;
  }
  state.day += 1;
  state.stamina = STAMINA_PER_DAY;
  state.weatherToday = state.weatherTomorrow;
  state.weatherTomorrow = rollWeather(state.rng);
  const today = WEATHERS[state.weatherToday];
  state.message = today.rain
    ? `Day ${state.day}. Rain today — every bed is watered for free.`
    : `Day ${state.day}. ${today.label} today, ${WEATHERS[state.weatherTomorrow].label.toLowerCase()} tomorrow.`;
}
