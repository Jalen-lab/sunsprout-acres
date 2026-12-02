// main.js — boots Sunsprout Acres.
// Normal visits start a fresh season on the title screen; a ?shot=<scene>
// visit builds one of the maker's deterministic screenshot scenes instead
// and holds it perfectly still, so the screenshots are the real game.

import { createNewSeason, tickEffects } from './gardenState.js';
import { buildScreenshotScene } from './screenshotScenes.js';
import { drawGardenScene } from './renderGarden.js';
import { drawInterface } from './renderInterface.js';
import { attachPlayerInput } from './playerInput.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || '20261202');

let state = shotName ? buildScreenshotScene(shotName, seed) : createNewSeason(seed);
let seasonCounter = 0;

function restartSeason() {
  seasonCounter += 1;
  const fresh = createNewSeason(seed + seasonCounter * 7919);
  fresh.phase = 'playing';
  state = fresh;
}

attachPlayerInput(canvas, () => state, restartSeason);

let frame = 0;
function renderLoop() {
  frame += 1;
  if (!shotName) tickEffects(state);
  const shownFrame = shotName ? 30 : frame;
  drawGardenScene(ctx, state, shownFrame);
  drawInterface(ctx, state);
  window.requestAnimationFrame(renderLoop);
}

window.requestAnimationFrame(renderLoop);
