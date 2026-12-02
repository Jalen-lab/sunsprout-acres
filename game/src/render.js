// Sunsprout Acres — render.js
// Every drawing in the game: the beds and their crops at each growth stage, the gardener with
// the tool in hand, the season calendar, the seed pouch and the harvest basket. Pure canvas,
// no images. The layout constants exported here are the same ones input.js hit-tests against.

import {
  CROPS, FLOWER_SHOW_FROM_DAY, GOLD_TARGET, WEATHERS, cropById, ratingForGold,
} from './config.js';
import { isReady, plotStage } from './state.js';
import { sellPriceToday } from './garden.js';

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

const BED_X = 28;
const BED_Y = 92;
const PLOT_W = 130;
const PLOT_H = 116;
const PLOT_GAP = 12;

export function plotRect(i) {
  const col = i % 6;
  const row = Math.floor(i / 6);
  return {
    x: BED_X + col * (PLOT_W + PLOT_GAP),
    y: BED_Y + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export const END_DAY_RECT = { x: 700, y: 622, w: 168, h: 58 };
export const SELL_ALL_RECT = { x: 908, y: 610, w: 332, h: 42 };
export const TOOL_RECTS = {
  plant: { x: 908, y: 116, w: 104, h: 48 },
  water: { x: 1022, y: 116, w: 104, h: 48 },
  harvest: { x: 1136, y: 116, w: 104, h: 48 },
};

export function seedRowRect(idx) {
  return { x: 908, y: 202 + idx * 42, w: 332, h: 38 };
}
export function seedBuyRect(idx) {
  const row = seedRowRect(idx);
  return { x: row.x + row.w - 72, y: row.y + 5, w: 64, h: 28 };
}
export function basketCellRect(idx) {
  const col = idx % 2;
  const row = Math.floor(idx / 2);
  return { x: 908 + col * 170, y: 490 + row * 36, w: 162, h: 32 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function lerpColor(a, b, t) {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)];
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)];
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// ---- small vector icons (no emoji: they must render everywhere) ----

export function drawWeatherIcon(ctx, kind, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  if (kind === 'sun') {
    ctx.strokeStyle = '#f5b921';
    ctx.lineWidth = 3;
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = kind === 'rain' ? '#9fb6c9' : '#cfd8dc';
    ctx.beginPath();
    ctx.arc(-8, 3, 8, 0, Math.PI * 2);
    ctx.arc(2, -3, 11, 0, Math.PI * 2);
    ctx.arc(12, 4, 8, 0, Math.PI * 2);
    ctx.fill();
    if (kind === 'rain') {
      ctx.strokeStyle = '#4aa3e0';
      ctx.lineWidth = 2.5;
      for (const dx of [-8, 0, 8]) {
        ctx.beginPath(); ctx.moveTo(dx, 12); ctx.lineTo(dx - 3, 20); ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawCoin(ctx, cx, cy, r) {
  ctx.fillStyle = '#f7b731';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c47f0e';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, Math.PI * 2); ctx.stroke();
}

function drawDroplet(ctx, cx, cy, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - s);
  ctx.quadraticCurveTo(cx + s * 0.8, cy + s * 0.3, cx + s * 0.45, cy + s * 0.75);
  ctx.quadraticCurveTo(cx, cy + s * 1.05, cx - s * 0.45, cy + s * 0.75);
  ctx.quadraticCurveTo(cx - s * 0.8, cy + s * 0.3, cx, cy - s);
  ctx.fill();
}

// ---- crops ----

function drawLeaves(ctx, cx, cy, size, color, count) {
  ctx.fillStyle = color;
  for (let k = 0; k < count; k += 1) {
    const a = -Math.PI / 2 + (k - (count - 1) / 2) * 0.55;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, -size * 0.55, size * 0.30, size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Draw one crop in a bed. stage 2 is a sprout, 3 a leafy plant with buds, 4 the full,
// recognisable crop. wilted swaps the greens for tired olive tones.
function drawCrop(ctx, plot, cx, groundY, t) {
  const crop = cropById(plot.crop);
  if (!crop) return;
  const stage = plotStage(plot);
  const leaf = plot.wilted ? '#8a8f4d' : crop.leaf;
  const fruit = plot.wilted ? '#b08954' : crop.fruit;
  if (stage === 1) {
    ctx.fillStyle = '#4a3220';
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, groundY - 4, 5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  if (stage === 2) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.lineTo(cx, groundY - 16); ctx.stroke();
    drawLeaves(ctx, cx, groundY - 16, 15, leaf, 2);
    return;
  }
  if (stage === 3) {
    ctx.strokeStyle = leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.quadraticCurveTo(cx + 3, groundY - 22, cx, groundY - 36); ctx.stroke();
    drawLeaves(ctx, cx, groundY - 30, 26, leaf, 4);
    ctx.fillStyle = fruit;
    ctx.globalAlpha = 0.55;
    for (const [dx, dy] of [[-14, -18], [12, -24], [0, -10]]) {
      ctx.beginPath(); ctx.arc(cx + dx, groundY + dy, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    return;
  }
  // Stage 4: the ripe crop, drawn after its own kind.
  const top = groundY - 62;
  if (plot.crop === 'radish') {
    drawLeaves(ctx, cx, groundY - 26, 30, leaf, 4);
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(cx, groundY - 10, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3e0';
    ctx.beginPath(); ctx.moveTo(cx - 4, groundY + 4); ctx.lineTo(cx + 4, groundY + 4); ctx.lineTo(cx, groundY + 13); ctx.closePath(); ctx.fill();
  } else if (plot.crop === 'carrot') {
    drawLeaves(ctx, cx, groundY - 30, 34, leaf, 5);
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 13, groundY - 16); ctx.lineTo(cx + 13, groundY - 16); ctx.lineTo(cx, groundY + 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c85f0d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - 8, groundY - 8); ctx.lineTo(cx + 8, groundY - 8); ctx.stroke();
  } else if (plot.crop === 'cabbage') {
    ctx.fillStyle = leaf;
    ctx.beginPath(); ctx.arc(cx, groundY - 20, 27, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.arc(cx, groundY - 20, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = leaf; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, groundY - 20, 11, 0.4, 2.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, groundY - 20, 11, 3.4, 5.4); ctx.stroke();
  } else if (plot.crop === 'tomato') {
    ctx.strokeStyle = leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.lineTo(cx, top + 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, groundY - 26); ctx.lineTo(cx - 20, top + 26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, groundY - 30); ctx.lineTo(cx + 20, top + 22); ctx.stroke();
    drawLeaves(ctx, cx, top + 18, 24, leaf, 4);
    ctx.fillStyle = fruit;
    for (const [dx, dy] of [[-19, -30], [17, -36], [0, -18], [10, -52]]) {
      ctx.beginPath(); ctx.arc(cx + dx, groundY + dy, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(cx + dx - 3, groundY + dy - 3, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = fruit;
    }
  } else if (plot.crop === 'sunflower') {
    ctx.strokeStyle = leaf; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, groundY); ctx.lineTo(cx, top + 8); ctx.stroke();
    drawLeaves(ctx, cx - 8, groundY - 24, 22, leaf, 2);
    ctx.fillStyle = fruit;
    for (let k = 0; k < 12; k += 1) {
      const a = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * 17, top + Math.sin(a) * 17, 8, 4.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#6e4520';
    ctx.beginPath(); ctx.arc(cx, top, 12.5, 0, Math.PI * 2); ctx.fill();
  } else if (plot.crop === 'pumpkin') {
    drawLeaves(ctx, cx - 14, groundY - 14, 26, leaf, 3);
    ctx.fillStyle = fruit;
    ctx.beginPath(); ctx.ellipse(cx + 4, groundY - 14, 27, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c85f0d'; ctx.lineWidth = 2;
    for (const dx of [-10, 0, 10]) {
      ctx.beginPath(); ctx.ellipse(cx + 4 + dx, groundY - 14, 8, 17, 0, -1.1, 1.1); ctx.stroke();
    }
    ctx.strokeStyle = '#4c7a3f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx + 4, groundY - 31); ctx.quadraticCurveTo(cx + 8, groundY - 38, cx + 14, groundY - 36); ctx.stroke();
  }
  // A ripe crop glitters so it can be spotted at a glance.
  const tw = 0.5 + 0.5 * Math.sin(t / 300 + cx);
  ctx.fillStyle = `rgba(255,236,150,${0.35 + 0.4 * tw})`;
  for (const [dx, dy] of [[-30, -58], [30, -44], [4, -70]]) {
    const s = 3 + 2 * tw;
    ctx.beginPath();
    ctx.moveTo(cx + dx, groundY + dy - s); ctx.lineTo(cx + dx + s, groundY + dy); ctx.lineTo(cx + dx, groundY + dy + s); ctx.lineTo(cx + dx - s, groundY + dy);
    ctx.closePath(); ctx.fill();
  }
}

function drawPlot(ctx, state, i, ui, t) {
  const plot = state.plots[i];
  const r = plotRect(i);
  const soil = lerpColor('#a9744f', '#66452c', plot.moisture / 100);
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fillStyle = soil;
  ctx.fill();
  ctx.strokeStyle = ui.hover === i ? '#ffe082' : '#5d4128';
  ctx.lineWidth = ui.hover === i ? 3.5 : 2;
  ctx.stroke();
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.13)';
  ctx.lineWidth = 3;
  for (const fy of [0.34, 0.58, 0.82]) {
    ctx.beginPath(); ctx.moveTo(r.x + 10, r.y + r.h * fy); ctx.lineTo(r.x + r.w - 10, r.y + r.h * fy); ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const groundY = r.y + r.h - 18;
  if (plot.crop) drawCrop(ctx, plot, cx, groundY, t);
  // Moisture meter along the bottom of the bed.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(r.x + 10, r.y + r.h - 10, r.w - 20, 5);
  ctx.fillStyle = plot.moisture > 20 ? '#57b6e8' : '#e2574c';
  ctx.fillRect(r.x + 10, r.y + r.h - 10, (r.w - 20) * (plot.moisture / 100), 5);
  if (plot.crop && plot.moisture <= 20 && !isReady(plot)) {
    drawDroplet(ctx, r.x + 16, r.y + 14, 6, 'rgba(230,240,250,0.85)');
  }
  if (isReady(plot)) {
    const bob = Math.sin(t / 350 + i) * 3;
    ctx.fillStyle = '#ffb300';
    ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + 16 + bob, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4e342e';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', r.x + r.w - 16, r.y + 21 + bob);
  }
  if (ui.wateringPlot === i) {
    ctx.fillStyle = 'rgba(110,190,245,0.9)';
    for (let k = 0; k < 9; k += 1) {
      const dx = ((k * 37) % 90) - 45;
      const dy = ((k * 53) % 46) - 58;
      drawDroplet(ctx, cx + dx, r.y + 52 + dy + 30, 5, 'rgba(110,190,245,0.9)');
    }
  }
}

// The gardener, standing at the bottom of the garden with the chosen tool in hand.
function drawGardener(ctx, x, y, ui) {
  // Legs and boots.
  ctx.fillStyle = '#3f6186';
  ctx.fillRect(x + 28, y + 74, 13, 26);
  ctx.fillRect(x + 47, y + 74, 13, 26);
  ctx.fillStyle = '#5d4128';
  ctx.fillRect(x + 25, y + 98, 18, 7);
  ctx.fillRect(x + 45, y + 98, 18, 7);
  // Body: shirt and overalls.
  ctx.fillStyle = '#7cb342';
  roundRect(ctx, x + 22, y + 36, 44, 42, 8); ctx.fill();
  ctx.fillStyle = '#3f6186';
  ctx.fillRect(x + 30, y + 52, 28, 26);
  // Head and straw hat.
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(x + 44, y + 24, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8b93e';
  ctx.beginPath(); ctx.ellipse(x + 44, y + 13, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 44, y + 8, 13, 8, 0, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(x + 39, y + 25, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 49, y + 25, 1.8, 0, Math.PI * 2); ctx.fill();
  // The arm reaches out, holding whichever tool is selected.
  ctx.strokeStyle = '#f2c79b';
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x + 62, y + 46); ctx.lineTo(x + 86, y + 58); ctx.stroke();
  const hx = x + 90;
  const hy = y + 60;
  if (ui.tool === 'water') {
    // The watering can: body, spout and handle, tilted as if pouring.
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(0.35);
    ctx.fillStyle = '#2f7fc4';
    roundRect(ctx, -6, -12, 30, 22, 4); ctx.fill();
    ctx.beginPath(); ctx.moveTo(22, -4); ctx.lineTo(38, 6); ctx.lineTo(22, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1d5c94';
    ctx.beginPath(); ctx.arc(38, 7, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1d5c94'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(9, -14, 10, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.restore();
    drawDroplet(ctx, hx + 34, hy + 22, 5, 'rgba(110,190,245,0.95)');
    drawDroplet(ctx, hx + 40, hy + 32, 4, 'rgba(110,190,245,0.8)');
  } else if (ui.tool === 'harvest') {
    ctx.fillStyle = '#a9744f';
    ctx.beginPath();
    ctx.moveTo(hx - 14, hy - 6); ctx.lineTo(hx + 16, hy - 6); ctx.lineTo(hx + 10, hy + 14); ctx.lineTo(hx - 8, hy + 14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e2492f';
    ctx.beginPath(); ctx.arc(hx - 4, hy - 9, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f07f1a';
    ctx.beginPath(); ctx.arc(hx + 7, hy - 9, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // A seed pouch.
    ctx.fillStyle = '#8d6e63';
    ctx.beginPath();
    ctx.moveTo(hx - 10, hy - 12); ctx.lineTo(hx + 12, hy - 12); ctx.lineTo(hx + 8, hy + 12); ctx.lineTo(hx - 6, hy + 12); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d4128'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(hx - 10, hy - 12); ctx.lineTo(hx + 12, hy - 12); ctx.stroke();
    const crop = cropById(ui.seedId);
    if (crop) { ctx.fillStyle = crop.fruit; ctx.beginPath(); ctx.arc(hx + 1, hy + 1, 5, 0, Math.PI * 2); ctx.fill(); }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e4a2a';
  ctx.fillRect(0, 0, VIEW_WIDTH, 68);
  ctx.fillStyle = '#f3e9c8';
  ctx.font = 'bold 27px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Sunsprout Acres', 24, 43);
  // The season calendar: day count and a progress bar through spring.
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Spring · Day ${Math.min(state.day, state.seasonDays)} of ${state.seasonDays}`, 500, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, 360, 42, 280, 10, 5); ctx.fill();
  ctx.fillStyle = '#aed581';
  roundRect(ctx, 360, 42, 280 * (Math.min(state.day, state.seasonDays) / state.seasonDays), 10, 5); ctx.fill();
  // Weather chips: today and the forecast for tomorrow.
  for (const [rect, label, id] of [
    [{ x: 668, y: 12, w: 158, h: 44 }, 'Today', state.weatherToday],
    [{ x: 838, y: 12, w: 158, h: 44 }, 'Tmrw', state.weatherTomorrow],
  ]) {
    ctx.fillStyle = 'rgba(255,255,255,0.13)';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.fill();
    drawWeatherIcon(ctx, WEATHERS[id].icon, rect.x + 26, rect.y + 22, 0.95);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${label}: ${WEATHERS[id].label}`, rect.x + 50, rect.y + 28);
  }
  // Gold and stamina.
  drawCoin(ctx, 1046, 34, 13);
  ctx.fillStyle = '#ffe082';
  ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.gold}g`, 1066, 42);
  ctx.fillStyle = '#b3e5fc';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Stamina ${state.stamina}/${state.maxStamina}`, 1256, 42);
}

function drawPanel(ctx, state, ui) {
  ctx.fillStyle = '#fdf6e0';
  roundRect(ctx, 892, 92, 364, 620, 12); ctx.fill();
  ctx.strokeStyle = '#c9b458'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#4e342e';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOOLS', 908, 108);
  for (const [tool, label] of [['plant', 'Plant'], ['water', 'Water'], ['harvest', 'Harvest']]) {
    const r = TOOL_RECTS[tool];
    ctx.fillStyle = ui.tool === tool ? '#7cb342' : '#e7dcc0';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
    ctx.strokeStyle = ui.tool === tool ? '#33691e' : '#b8a888';
    ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = ui.tool === tool ? '#fff' : '#4e342e';
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, r.x + r.w / 2, r.y + 30);
  }
  // Seed pouch: click a row to plant that crop, click + to buy one seed.
  ctx.fillStyle = '#4e342e';
  ctx.textAlign = 'left';
  ctx.fillText('SEED POUCH', 908, 192);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8d6e63';
  ctx.fillText('click a row to plant · + buys a seed', 1008, 192);
  CROPS.forEach((crop, idx) => {
    const r = seedRowRect(idx);
    const selected = ui.tool === 'plant' && ui.seedId === crop.id;
    ctx.fillStyle = selected ? '#dcedc8' : '#f7efdb';
    roundRect(ctx, r.x, r.y, r.w, r.h, 7); ctx.fill();
    ctx.strokeStyle = selected ? '#558b2f' : '#ddd0ac';
    ctx.lineWidth = selected ? 2.5 : 1.5; ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 18, r.y + 19, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(crop.name, r.x + 34, r.y + 24);
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillStyle = '#6d4c41';
    ctx.fillText(`${crop.growDays}d · sells ${crop.sellPrice}g`, r.x + 128, r.y + 24);
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillStyle = state.seeds[crop.id] > 0 ? '#33691e' : '#b71c1c';
    ctx.textAlign = 'right';
    ctx.fillText(`×${state.seeds[crop.id]}`, r.x + 252, r.y + 24);
    ctx.textAlign = 'left';
    const b = seedBuyRect(idx);
    ctx.fillStyle = state.gold >= crop.seedPrice ? '#ffb300' : '#d7ccc8';
    roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
    ctx.fillStyle = '#4e342e';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`+ ${crop.seedPrice}g`, b.x + b.w / 2, b.y + 19);
    ctx.textAlign = 'left';
  });
  // Harvest basket: what has been picked, and what it sells for today.
  ctx.fillStyle = '#4e342e';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText('HARVEST BASKET', 908, 480);
  CROPS.forEach((crop, idx) => {
    const r = basketCellRect(idx);
    ctx.fillStyle = '#f7efdb';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(r.x + 14, r.y + 16, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(crop.name, r.x + 27, r.y + 20);
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    const bonus = crop.id === 'sunflower' && state.day >= FLOWER_SHOW_FROM_DAY ? ' ★' : '';
    ctx.fillText(`×${state.harvest[crop.id]} · ${sellPriceToday(state, crop.id)}g${bonus}`, r.x + r.w - 8, r.y + 20);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#ef6c00';
  roundRect(ctx, SELL_ALL_RECT.x, SELL_ALL_RECT.y, SELL_ALL_RECT.w, SELL_ALL_RECT.h, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell all produce', SELL_ALL_RECT.x + SELL_ALL_RECT.w / 2, SELL_ALL_RECT.y + 27);
  ctx.fillStyle = '#6d4c41';
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Goal: bank ${GOLD_TARGET}g by Day ${state.seasonDays}.`, 908, 682);
  ctx.fillText(`Sunflowers pay ×1.5 at the flower show (Day ${FLOWER_SHOW_FROM_DAY}+).`, 908, 700);
}

function drawBottomStrip(ctx, state, ui) {
  drawGardener(ctx, 36, 606, ui);
  ctx.fillStyle = '#f3e9c8';
  ctx.font = '16px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const words = (state.message || '').split(' ');
  const lines = [''];
  for (const word of words) {
    const next = lines[lines.length - 1] ? `${lines[lines.length - 1]} ${word}` : word;
    if (ctx.measureText(next).width > 500 && lines.length < 3) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  lines.forEach((line, k) => ctx.fillText(line, 168, 640 + k * 22));
  ctx.fillStyle = state.over ? '#8d6e63' : '#558b2f';
  roundRect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.over ? 'Season over' : 'End Day', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 37);
}

function drawOverlay(ctx, state, t) {
  ctx.fillStyle = 'rgba(24,38,20,0.72)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const panel = { x: 330, y: 168, w: 620, h: 384 };
  ctx.fillStyle = '#fdf6e0';
  roundRect(ctx, panel.x, panel.y, panel.w, panel.h, 16); ctx.fill();
  ctx.strokeStyle = '#c9b458'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  if (!state.started) {
    ctx.fillStyle = '#33691e';
    ctx.font = 'bold 54px system-ui, sans-serif';
    ctx.fillText('Sunsprout Acres', 640, panel.y + 92);
    ctx.fillStyle = '#4e342e';
    ctx.font = '21px system-ui, sans-serif';
    ctx.fillText('One spring season. Twenty-four beds.', 640, panel.y + 140);
    ctx.fillText('Plant, water and harvest six crops — mind the rain,', 640, panel.y + 172);
    ctx.fillText(`and bank ${GOLD_TARGET} gold before Day ${state.seasonDays} ends.`, 640, panel.y + 204);
    const pulse = 0.75 + 0.25 * Math.sin(t / 400);
    ctx.fillStyle = `rgba(85,139,47,${pulse})`;
    roundRect(ctx, 490, panel.y + 248, 300, 62, 12); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    ctx.fillText('Start the season', 640, panel.y + 288);
    ctx.fillStyle = '#8d6e63';
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Mouse or keys 1–6, W, H · Space ends the day', 640, panel.y + 348);
  } else {
    ctx.fillStyle = '#33691e';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText("Season's End", 640, panel.y + 76);
    ctx.fillStyle = '#4e342e';
    ctx.font = '22px system-ui, sans-serif';
    ctx.fillText(`Gold banked: ${state.gold}g`, 640, panel.y + 128);
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Produce harvested: ${state.totalHarvested} · Gold earned selling: ${state.totalEarned}g`, 640, panel.y + 166);
    const rating = ratingForGold(state.gold).title;
    ctx.fillStyle = '#ef6c00';
    ctx.font = 'bold 30px system-ui, sans-serif';
    ctx.fillText(`Rank: ${rating}`, 640, panel.y + 224);
    ctx.fillStyle = '#4e342e';
    ctx.font = '17px system-ui, sans-serif';
    ctx.fillText(state.gold >= GOLD_TARGET ? 'You hit the 300g goal — the vale is proud of you.' : `Short of the ${GOLD_TARGET}g goal — quicker crops and rain days help.`, 640, panel.y + 264);
    ctx.fillStyle = '#558b2f';
    roundRect(ctx, 490, panel.y + 292, 300, 56, 12); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 21px system-ui, sans-serif';
    ctx.fillText('Play another season', 640, panel.y + 328);
  }
}

// The one draw entry point: the whole scene for the current state.
export function draw(ctx, state, ui, t) {
  // Sky and grass.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#aee2ff');
  sky.addColorStop(0.35, '#dff3d8');
  sky.addColorStop(0.351, '#8fbf6f');
  sky.addColorStop(1, '#79a95c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = '#6d9c52';
  ctx.fillRect(0, 604, 892, 116);
  drawTopBar(ctx, state);
  for (let i = 0; i < state.plots.length; i += 1) drawPlot(ctx, state, i, ui, t);
  if (WEATHERS[state.weatherToday].rain && state.started && !state.over) {
    ctx.strokeStyle = 'rgba(120,180,235,0.5)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 40; k += 1) {
      const x = (k * 97) % 880;
      const y = 92 + ((k * 61 + Math.floor(t / 12)) % 500);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); ctx.stroke();
    }
  }
  drawPanel(ctx, state, ui);
  drawBottomStrip(ctx, state, ui);
  if (!state.started || state.over) drawOverlay(ctx, state, t);
}
