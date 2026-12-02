// playerInput.js — turns mouse clicks and key presses into farm actions.
// Hit-testing uses the exact rectangles the interface renderer draws with,
// so what you see is precisely what you can click.

import { CROP_CATALOG } from './cropCatalog.js';
import {
  bedIndexAt, cropCardRect, endDayRect, harvestCardRect, harvestRowRect,
  pointInRect, seedPricePillRect, sellAllRect, waterCardRect,
} from './gardenLayout.js';
import {
  buySeed, endDay, selectHarvestTool, selectSeedTool, selectWaterTool,
  sellAllHarvest, sellOneHarvest, startSeason, useToolOnBed,
} from './farmActions.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

// getState is a function so one set of listeners survives season restarts:
// they always act on whichever season state is current.
export function attachPlayerInput(canvas, getState, onRestartRequest) {
  canvas.addEventListener('mousemove', (event) => {
    const state = getState();
    const point = canvasPoint(canvas, event);
    state.hoverBed = bedIndexAt(point.x, point.y);
  });

  canvas.addEventListener('click', (event) => {
    const state = getState();
    const point = canvasPoint(canvas, event);
    if (state.phase === 'title') { startSeason(state); return; }
    if (state.phase === 'finished') { onRestartRequest(); return; }
    handlePlayingClick(state, point);
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    if (state.phase !== 'playing') return;
    const key = event.key.toLowerCase();
    if (key === ' ') { event.preventDefault(); endDay(state); return; }
    if (key === 'w') { selectWaterTool(state); return; }
    if (key === 'h') { selectHarvestTool(state); return; }
    if (key === 'b') {
      if (state.selectedTool.kind === 'seed') buySeed(state, state.selectedTool.cropId);
      return;
    }
    const slot = parseInt(key, 10);
    if (slot >= 1 && slot <= CROP_CATALOG.length) selectSeedTool(state, CROP_CATALOG[slot - 1].id);
  });
}

function handlePlayingClick(state, point) {
  if (pointInRect(point.x, point.y, endDayRect())) { endDay(state); return; }

  for (let slot = 0; slot < CROP_CATALOG.length; slot += 1) {
    const card = cropCardRect(slot);
    if (pointInRect(point.x, point.y, card)) {
      const crop = CROP_CATALOG[slot];
      if (pointInRect(point.x, point.y, seedPricePillRect(card))) buySeed(state, crop.id);
      else selectSeedTool(state, crop.id);
      return;
    }
  }
  if (pointInRect(point.x, point.y, waterCardRect())) { selectWaterTool(state); return; }
  if (pointInRect(point.x, point.y, harvestCardRect())) { selectHarvestTool(state); return; }
  if (pointInRect(point.x, point.y, sellAllRect())) { sellAllHarvest(state); return; }

  for (let slot = 0; slot < CROP_CATALOG.length; slot += 1) {
    if (pointInRect(point.x, point.y, harvestRowRect(slot))) {
      sellOneHarvest(state, CROP_CATALOG[slot].id);
      return;
    }
  }

  const bedIndex = bedIndexAt(point.x, point.y);
  if (bedIndex >= 0) useToolOnBed(state, bedIndex, null);
}
