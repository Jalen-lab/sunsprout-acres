// Sunsprout Acres — main.js
// Boot and the frame loop: build the season, wire the canvas to input.js, and draw with
// render.js. With ?shot=start|play|end the game opens on a fixed scene from shots.js
// (that is how the screenshots are taken); otherwise it opens on the title screen.

import { createGame } from './state.js';
import { draw } from './render.js';
import { handleClick, handleKey, plotAtPoint } from './input.js';
import { fillDemoGarden, setupShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot');

const ui = { tool: 'plant', seedId: 'radish', hover: -1, wateringPlot: -1, wateringSince: 0 };

const game = {
  state: createGame(seed),
  ui,
  start() {
    game.state = createGame(seed);
    game.state.started = true;
  },
  restart() {
    game.state = createGame(seed + game.state.totalHarvested + 7);
    game.state.started = true;
  },
};

if (shot) {
  const shotUi = setupShot(game.state, shot);
  ui.tool = shotUi.tool;
  ui.seedId = shotUi.seedId;
  ui.wateringPlot = shotUi.wateringPlot;
} else {
  // The title screen floats over a garden already in full leaf.
  fillDemoGarden(game.state);
  game.state.day = 12;
}

function toCanvasCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener('click', (event) => {
  const { x, y } = toCanvasCoords(event);
  const before = ui.wateringPlot;
  handleClick(game, x, y);
  if (ui.wateringPlot !== before) ui.wateringSince = performance.now();
});
canvas.addEventListener('mousemove', (event) => {
  const { x, y } = toCanvasCoords(event);
  ui.hover = plotAtPoint(x, y, game.state.plots.length);
});
window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(game, event.key);
});

let lastStatus = '';
function frame(now) {
  const t = shot ? 1200 : now;
  if (!shot && ui.wateringPlot >= 0 && now - ui.wateringSince > 900) ui.wateringPlot = -1;
  draw(ctx, game.state, ui, t);
  const s = game.state;
  const text = s.over
    ? `Season over. Gold banked ${s.gold}.`
    : `Day ${s.day} of ${s.seasonDays}. Gold ${s.gold}. ${s.message || ''}`;
  if (text !== lastStatus) {
    status.textContent = text;
    lastStatus = text;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
