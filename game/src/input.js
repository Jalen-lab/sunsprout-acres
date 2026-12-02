// Sunsprout Acres — input.js
// Mouse and keyboard: clicks on beds, tools, the seed pouch, the basket and the End Day
// button, mapped onto the rules in garden.js. Hit areas come from render.js's layout, so
// what you see is exactly what you can click.

import { CROPS } from './config.js';
import { buySeed, endDay, harvestAt, plantAt, sellAll, sellOne, waterAt } from './garden.js';
import {
  END_DAY_RECT, SELL_ALL_RECT, TOOL_RECTS, basketCellRect, plotRect, seedBuyRect, seedRowRect,
} from './render.js';
import { isReady } from './state.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function plotAtPoint(x, y, plotCount) {
  for (let i = 0; i < plotCount; i += 1) {
    if (inside(x, y, plotRect(i))) return i;
  }
  return -1;
}

// Handle one click at canvas coordinates (x, y). game holds { state, ui, restart }.
export function handleClick(game, x, y) {
  const { state, ui } = game;
  if (!state.started) {
    game.start();
    return;
  }
  if (state.over) {
    game.restart();
    return;
  }
  for (const tool of Object.keys(TOOL_RECTS)) {
    if (inside(x, y, TOOL_RECTS[tool])) {
      ui.tool = tool;
      state.message = tool === 'plant' ? 'Planting: pick a seed row, then click an empty bed.'
        : tool === 'water' ? 'Watering: click a bed to soak its soil.'
          : 'Harvesting: click a glowing ready crop.';
      return;
    }
  }
  for (let idx = 0; idx < CROPS.length; idx += 1) {
    if (inside(x, y, seedBuyRect(idx))) {
      buySeed(state, CROPS[idx].id);
      return;
    }
    if (inside(x, y, seedRowRect(idx))) {
      ui.tool = 'plant';
      ui.seedId = CROPS[idx].id;
      state.message = `${CROPS[idx].name} selected — click an empty bed to plant.`;
      return;
    }
    if (inside(x, y, basketCellRect(idx))) {
      sellOne(state, CROPS[idx].id);
      return;
    }
  }
  if (inside(x, y, SELL_ALL_RECT)) {
    sellAll(state);
    return;
  }
  if (inside(x, y, END_DAY_RECT)) {
    endDay(state);
    return;
  }
  const plotIndex = plotAtPoint(x, y, state.plots.length);
  if (plotIndex >= 0) {
    const plot = state.plots[plotIndex];
    if (ui.tool === 'water') {
      if (waterAt(state, plotIndex)) ui.wateringPlot = plotIndex;
    } else if (ui.tool === 'harvest') {
      if (!harvestAt(state, plotIndex) && plot.crop && !isReady(plot)) {
        state.message = 'Not ripe yet — it needs more watered nights.';
      }
    } else if (!plot.crop) {
      plantAt(state, plotIndex, ui.seedId);
    } else if (isReady(plot)) {
      ui.tool = 'harvest';
      harvestAt(state, plotIndex);
    } else {
      ui.tool = 'water';
      if (waterAt(state, plotIndex)) ui.wateringPlot = plotIndex;
    }
  }
}

// Keyboard: 1–6 choose a seed, P/W/H choose a tool, B buys the chosen seed, S sells the
// whole basket, Space ends the day.
export function handleKey(game, key) {
  const { state, ui } = game;
  if (!state.started || state.over) {
    if (key === ' ' || key === 'Enter') {
      if (!state.started) game.start();
      else game.restart();
    }
    return;
  }
  const num = parseInt(key, 10);
  if (num >= 1 && num <= CROPS.length) {
    ui.tool = 'plant';
    ui.seedId = CROPS[num - 1].id;
    state.message = `${CROPS[num - 1].name} selected — click an empty bed to plant.`;
    return;
  }
  switch (key.toLowerCase()) {
    case 'p': ui.tool = 'plant'; break;
    case 'w': ui.tool = 'water'; break;
    case 'h': ui.tool = 'harvest'; break;
    case 'b': buySeed(state, ui.seedId); break;
    case 's': sellAll(state); break;
    case ' ':
      endDay(state);
      break;
    default: break;
  }
}
