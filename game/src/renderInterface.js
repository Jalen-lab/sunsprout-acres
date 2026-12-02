// renderInterface.js — draws everything that is not the garden itself:
// the season calendar and purse along the top, the seed pouch, tools and
// harvest tray in the side panel, the hint bar along the bottom, and the
// title and season-end cards that float over the garden.

import {
  CROP_CATALOG, FLOWER_SHOW_FIRST_DAY, SEASON_DAYS, SEASON_GOAL_COINS,
  WEATHER_KINDS, cropById, sellPriceOnDay,
} from './cropCatalog.js';
import { totalHarvestCount } from './gardenState.js';
import { gardenerRating } from './farmActions.js';
import {
  PANEL, TOP_BAR, cropCardRect, endDayRect, harvestCardRect, harvestRowRect,
  seedPricePillRect, sellAllRect, waterCardRect,
} from './gardenLayout.js';
import { drawCropPlant, drawWateringCan, roundRect } from './renderGarden.js';

const INK = '#322B2F';
const PARCHMENT = '#F5EEDC';
const PARCHMENT_DARK = '#E7D9B8';

export function drawInterface(ctx, state) {
  drawTopBar(ctx, state);
  drawSidePanel(ctx, state);
  drawBottomBar(ctx, state);
  if (state.phase === 'title') drawTitleOverlay(ctx, state);
  if (state.phase === 'finished') drawResultsOverlay(ctx, state);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = PARCHMENT;
  ctx.fillRect(TOP_BAR.x, TOP_BAR.y, TOP_BAR.w, TOP_BAR.h);
  ctx.fillStyle = '#C85A32';
  ctx.fillRect(0, TOP_BAR.h - 4, TOP_BAR.w, 4);
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`SPRING · DAY ${state.day} OF ${SEASON_DAYS}`, 24, 32);
  drawCalendarDots(ctx, state);
  drawWeatherChip(ctx, 330, 44, 'Today', state.weather);
  drawWeatherChip(ctx, 478, 44, 'Tmrw', state.forecast);
  drawGoalCard(ctx, state);
  drawPurse(ctx, state);
}

// Twenty-eight dots, one per day of the season: filled for days gone,
// a golden ring for today, hollow for the days still to come.
function drawCalendarDots(ctx, state) {
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const col = (d - 1) % 14;
    const row = Math.floor((d - 1) / 14);
    const x = 30 + col * 19;
    const y = 48 + row * 17;
    ctx.beginPath();
    ctx.arc(x, y, d === state.day ? 6.4 : 4.6, 0, Math.PI * 2);
    if (d < state.day) { ctx.fillStyle = '#43B556'; ctx.fill(); }
    else if (d === state.day) {
      ctx.fillStyle = '#F7B731';
      ctx.fill();
      ctx.strokeStyle = '#C85A32';
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#B4A67E';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }
}

function drawWeatherChip(ctx, x, y, label, kind) {
  const weather = WEATHER_KINDS[kind];
  ctx.fillStyle = PARCHMENT_DARK;
  roundRect(ctx, x, y - 22, 138, 34, 9);
  ctx.fill();
  drawWeatherIcon(ctx, x + 20, y - 5, kind);
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${label}: ${weather.name}`, x + 40, y);
}

export function drawWeatherIcon(ctx, cx, cy, kind) {
  if (kind === 'sun') {
    ctx.fillStyle = '#F7B731';
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F7B731';
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 10.5, cy + Math.sin(a) * 10.5);
      ctx.lineTo(cx + Math.cos(a) * 14, cy + Math.sin(a) * 14);
      ctx.stroke();
    }
  } else if (kind === 'cloud') {
    ctx.fillStyle = '#9AA7B4';
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy + 2, 10, 6.4, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 5, cy - 1, 8.4, 7.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7E93AC';
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy - 2, 10, 6.4, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 5, cy - 5, 8.4, 7.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 2.2;
    for (const dx of [-7, 0, 7]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, cy + 5);
      ctx.lineTo(cx + dx - 3, cy + 12);
      ctx.stroke();
    }
  }
}

function drawGoalCard(ctx, state) {
  const x = 640;
  ctx.fillStyle = PARCHMENT_DARK;
  roundRect(ctx, x, 12, 268, 54, 9);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  const showNote = state.day >= FLOWER_SHOW_FIRST_DAY ? ' · SHOW x1.5' : '';
  ctx.font = 'bold 12.5px "Trebuchet MS", sans-serif';
  ctx.fillText(`GOAL: ${SEASON_GOAL_COINS}c${showNote}`, x + 12, 32);
  ctx.fillStyle = '#D8C69A';
  roundRect(ctx, x + 12, 42, 244, 13, 6);
  ctx.fill();
  ctx.fillStyle = '#43B556';
  const fill = Math.min(1, state.coins / SEASON_GOAL_COINS);
  if (fill > 0) { roundRect(ctx, x + 12, 42, 244 * fill, 13, 6); ctx.fill(); }
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillText(`${state.coins}c`, x + 232, 33);
}

function drawPurse(ctx, state) {
  ctx.fillStyle = '#E8A812';
  ctx.beginPath();
  ctx.arc(972, 30, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#B87F06';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#7A5200';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('c', 972, 36);
  ctx.fillStyle = INK;
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.coins}`, 994, 39);
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6E675C';
  ctx.fillText('STAMINA', 1096, 24);
  for (let i = 0; i < 10; i += 1) {
    ctx.fillStyle = i < state.stamina ? '#43B556' : '#D8C69A';
    ctx.beginPath();
    ctx.ellipse(1102 + i * 15, 44, 5.6, 8.4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSidePanel(ctx, state) {
  ctx.fillStyle = PARCHMENT;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#C9B586';
  ctx.lineWidth = 2;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SEED POUCH & TOOLS', PANEL.x + 14, PANEL.y + 27);
  CROP_CATALOG.forEach((crop, slot) => drawCropCard(ctx, state, crop, slot));
  drawToolCard(ctx, state, waterCardRect(), 'water', 'Watering Can', 'Soak a bed deep');
  drawToolCard(ctx, state, harvestCardRect(), 'harvest', 'Harvest Hand', 'Pick ripe crops');
  drawHarvestTray(ctx, state);
}

function drawCropCard(ctx, state, crop, slot) {
  const r = cropCardRect(slot);
  const selected = state.selectedTool.kind === 'seed' && state.selectedTool.cropId === crop.id;
  ctx.fillStyle = selected ? '#FFF6DA' : '#FBF7EA';
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = selected ? '#3B82F6' : '#D8C69A';
  ctx.lineWidth = selected ? 3 : 1.6;
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.stroke();
  drawCropPlant(ctx, crop.id, 3, r.x + 27, r.y + 56, 0.62, false);
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
  ctx.fillText(crop.name, r.x + 52, r.y + 21);
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6E675C';
  const showTag = crop.id === 'sunflower' ? ' · show x1.5' : '';
  ctx.fillText(`${crop.growDays} nights -> ${crop.sellPrice}c${showTag}`, r.x + 52, r.y + 39);
  ctx.fillStyle = '#3B82F6';
  ctx.font = 'bold 11px "Trebuchet MS", sans-serif';
  ctx.fillText(`needs ${crop.thirst} water${crop.hardy ? ' · hardy' : ''}`, r.x + 52, r.y + 56);
  ctx.fillStyle = INK;
  ctx.font = 'bold 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`x${state.seedPouch[crop.id]}`, r.x + r.w - 8, r.y + 21);
  const pill = seedPricePillRect(r);
  ctx.fillStyle = '#E8A812';
  roundRect(ctx, pill.x, pill.y, pill.w, pill.h, 8);
  ctx.fill();
  ctx.fillStyle = '#4A3200';
  ctx.font = 'bold 11.5px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`buy ${crop.seedPrice}c`, pill.x + pill.w / 2, pill.y + 13.5);
}

function drawToolCard(ctx, state, r, kind, name, hint) {
  const selected = state.selectedTool.kind === kind;
  ctx.fillStyle = selected ? '#FFF6DA' : '#FBF7EA';
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.fill();
  ctx.strokeStyle = selected ? '#3B82F6' : '#D8C69A';
  ctx.lineWidth = selected ? 3 : 1.6;
  roundRect(ctx, r.x, r.y, r.w, r.h, 9);
  ctx.stroke();
  if (kind === 'water') drawWateringCan(ctx, r.x + 30, r.y + 26, 0.1);
  else {
    ctx.fillStyle = '#B08A5A';
    ctx.beginPath();
    ctx.moveTo(r.x + 16, r.y + 18);
    ctx.lineTo(r.x + 46, r.y + 18);
    ctx.lineTo(r.x + 40, r.y + 42);
    ctx.lineTo(r.x + 22, r.y + 42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#D93636';
    ctx.beginPath();
    ctx.arc(r.x + 27, r.y + 17, 6.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7B731';
    ctx.beginPath();
    ctx.arc(r.x + 37, r.y + 16, 5.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 14.5px "Trebuchet MS", sans-serif';
  ctx.fillText(name, r.x + 58, r.y + 25);
  ctx.font = '12px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6E675C';
  ctx.fillText(hint, r.x + 58, r.y + 43);
}

function drawHarvestTray(ctx, state) {
  ctx.fillStyle = INK;
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`HARVEST TRAY (${totalHarvestCount(state)})`, PANEL.x + 14, PANEL.y + 362);
  const sell = sellAllRect();
  ctx.fillStyle = '#43B556';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 8);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SELL ALL', sell.x + sell.w / 2, sell.y + 16.5);
  CROP_CATALOG.forEach((crop, slot) => {
    const r = harvestRowRect(slot);
    const count = state.harvestStock[crop.id];
    const price = sellPriceOnDay(crop, state.day);
    ctx.fillStyle = count > 0 ? '#322B2F' : '#B4A67E';
    ctx.beginPath();
    ctx.arc(r.x + 8, r.y + 8, 5.4, 0, Math.PI * 2);
    ctx.fillStyle = count > 0 ? crop.fruitColor : '#CFC39F';
    ctx.fill();
    ctx.fillStyle = count > 0 ? INK : '#A79B78';
    ctx.font = '13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'left';
    const showTag = crop.id === 'sunflower' && state.day >= FLOWER_SHOW_FIRST_DAY ? ' (show price!)' : '';
    ctx.fillText(`${crop.name}  x${count}   ·   ${price}c each${showTag}`, r.x + 20, r.y + 12.5);
  });
}

function drawBottomBar(ctx, state) {
  ctx.fillStyle = PARCHMENT;
  roundRect(ctx, 26, 592, 1228, 104, 12);
  ctx.fill();
  ctx.strokeStyle = '#C9B586';
  ctx.lineWidth = 2;
  roundRect(ctx, 26, 592, 1228, 104, 12);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText(hintForSelectedTool(state), 46, 626);
  ctx.font = '14px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6E675C';
  ctx.fillText(state.ticker, 46, 656);
  ctx.font = '12.5px "Trebuchet MS", sans-serif';
  ctx.fillText('Keys: 1-6 seeds · B buy seed · W water · H harvest · Space end day', 46, 682);
  const r = endDayRect();
  ctx.fillStyle = state.phase === 'playing' ? '#C85A32' : '#B4A67E';
  roundRect(ctx, r.x, r.y, r.w, r.h, 11);
  ctx.fill();
  ctx.fillStyle = '#FFF7E0';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  const label = state.day >= SEASON_DAYS ? 'FINISH SEASON' : `END DAY ${state.day}`;
  ctx.fillText(label, r.x + r.w / 2, r.y + 37);
}

function hintForSelectedTool(state) {
  const tool = state.selectedTool;
  if (tool.kind === 'water') return 'Watering can in hand: click a bed to soak it deep (1 stamina).';
  if (tool.kind === 'harvest') return 'Harvest hand: click a glowing READY crop to pick it, or clear a wilted one.';
  const crop = cropById(tool.cropId);
  return `Planting ${crop.name}: click an empty bed · ${crop.growDays} watered nights -> sells for ${crop.sellPrice}c.`;
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(50,35,15,0.18)';
  ctx.fillRect(0, 78, 1280, 642);
  ctx.fillStyle = PARCHMENT;
  roundRect(ctx, 250, 168, 570, 252, 18);
  ctx.fill();
  ctx.strokeStyle = '#C85A32';
  ctx.lineWidth = 3;
  roundRect(ctx, 250, 168, 570, 252, 18);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('SUNSPROUT ACRES', 535, 232);
  ctx.font = 'italic 18px Georgia, serif';
  ctx.fillStyle = '#6E675C';
  ctx.fillText('One garden, one spring, twenty-eight days.', 535, 264);
  ctx.font = '15.5px "Trebuchet MS", sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('Six crops on four payoff clocks · soil water carries overnight', 535, 302);
  ctx.fillText('Rain waters for free · dry nights stall growth, two wilt a crop', 535, 326);
  ctx.fillText('Sunflower Show Week pays x1.5 · reach 300c to be Master Gardener', 535, 350);
  ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#C85A32';
  ctx.fillText('Click anywhere to start the season', 535, 394);
}

function drawResultsOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(60,30,5,0.28)';
  ctx.fillRect(0, 78, 1280, 642);
  ctx.fillStyle = PARCHMENT;
  roundRect(ctx, 270, 150, 540, 330, 18);
  ctx.fill();
  ctx.strokeStyle = '#C85A32';
  ctx.lineWidth = 3;
  roundRect(ctx, 270, 150, 540, 330, 18);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('SEASON COMPLETE', 540, 202);
  ctx.font = '16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6E675C';
  ctx.fillText(`Day ${SEASON_DAYS} of ${SEASON_DAYS} · the calendar is full`, 540, 228);
  ctx.fillStyle = '#E8A812';
  ctx.beginPath();
  ctx.arc(540, 282, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#B87F06';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#7A5200';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(`${state.coins}c`, 540, 293);
  ctx.fillStyle = INK;
  ctx.font = 'bold 23px Georgia, serif';
  ctx.fillText(gardenerRating(state.coins), 540, 338);
  ctx.font = '15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#6E675C';
  ctx.fillText(`Planted ${state.stats.planted} · Harvested ${state.stats.harvested} · Earned ${state.stats.earned}c · Best sale ${state.stats.bestSale}c`, 540, 372);
  ctx.fillText(`Harvest still in the tray: ${totalHarvestCount(state)} item(s)`, 540, 398);
  ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#C85A32';
  ctx.fillText('Click anywhere to plant a new season', 540, 446);
}
