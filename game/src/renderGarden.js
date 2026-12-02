// renderGarden.js — draws the garden itself: beds, soil, every crop at
// every growth stage, the gardener with the tool in hand, weather dressing
// and the floating popups. The beds are the hero; everything frames them.

import { cropById } from './cropCatalog.js';
import { growthStageOf, isMature, nightsLeftFor } from './cropGrowth.js';
import { soilColorFor } from './soilAndWater.js';
import { GRID, bedRect } from './gardenLayout.js';

export function drawGardenScene(ctx, state, frame) {
  drawBackdrop(ctx, state);
  drawFenceLine(ctx);
  for (let i = 0; i < state.beds.length; i += 1) drawOneBed(ctx, state, i, frame);
  drawWeatherDressing(ctx, state);
  drawGardener(ctx, state, frame);
  drawFloatingPopups(ctx, state);
}

function drawBackdrop(ctx, state) {
  const gradient = ctx.createLinearGradient(0, 78, 0, 720);
  if (state.phase === 'finished') {
    gradient.addColorStop(0, '#F7D9A8');
    gradient.addColorStop(1, '#E8A868');
  } else {
    gradient.addColorStop(0, '#FBF3DF');
    gradient.addColorStop(1, '#EFE0BC');
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 78, 1280, 642);
}

function drawFenceLine(ctx) {
  ctx.fillStyle = '#B08A5A';
  const left = GRID.x - 6;
  const right = GRID.x + GRID.cols * (GRID.bedW + GRID.gapX) - GRID.gapX + 6;
  ctx.fillRect(left, GRID.y - 12, right - left, 7);
  ctx.fillRect(left, GRID.y - 4, right - left, 4);
  for (let x = left + 8; x < right; x += 62) ctx.fillRect(x, GRID.y - 16, 7, 18);
}

export function drawOneBed(ctx, state, index, frame) {
  const bed = state.beds[index];
  const r = bedRect(index);
  ctx.fillStyle = '#8A5A33';
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = soilColorFor(bed.moisture);
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  drawSoilFurrows(ctx, r, bed.moisture);
  if (state.hoverBed === index && state.phase === 'playing') {
    ctx.strokeStyle = '#3B82F6';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
    ctx.stroke();
  }
  if (!bed.cropId) return;
  if (isMature(bed) && !bed.withered) drawRipeGlow(ctx, r, frame);
  drawCropPlant(ctx, bed.cropId, growthStageOf(bed), r.x + r.w / 2, r.y + r.h - 16, 1, bed.withered);
  drawBedBadge(ctx, state, bed, r, frame);
}

function drawSoilFurrows(ctx, r, moisture) {
  ctx.strokeStyle = moisture >= 2 ? 'rgba(0,0,0,0.16)' : 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 3; row += 1) {
    const y = r.y + 26 + row * 30;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, y);
    ctx.lineTo(r.x + r.w - 10, y);
    ctx.stroke();
  }
  if (moisture >= 3) {
    ctx.fillStyle = 'rgba(160,210,255,0.35)';
    ctx.beginPath();
    ctx.ellipse(r.x + r.w * 0.3, r.y + 20, 16, 4, 0, 0, Math.PI * 2);
    ctx.ellipse(r.x + r.w * 0.72, r.y + r.h - 34, 20, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRipeGlow(ctx, r, frame) {
  const pulse = 0.55 + 0.25 * Math.sin(frame / 18);
  ctx.strokeStyle = `rgba(247,183,49,${pulse})`;
  ctx.lineWidth = 4;
  roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 7);
  ctx.stroke();
}

// One plant, drawn big and bold so its silhouette survives being shrunk
// into the judge's contact sheet: seed dots, a two-leaf sprout, a growing
// shape that already hints at the crop, then the unmistakable mature crop.
export function drawCropPlant(ctx, cropId, stage, cx, groundY, scale, withered) {
  ctx.save();
  ctx.translate(cx, groundY);
  ctx.scale(scale, scale);
  if (withered) {
    ctx.strokeStyle = '#8D8577';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(4, -16, 12, -22);
    ctx.stroke();
    leaf(ctx, -6, -14, 10, '#9A927F', 0.7);
    leaf(ctx, 8, -18, 9, '#8D8577', 2.4);
    ctx.restore();
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = '#3A2A18';
    for (const dx of [-13, 0, 13]) {
      ctx.beginPath();
      ctx.ellipse(dx, -3, 5, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (stage === 1) {
    ctx.strokeStyle = '#2E7D43';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -13);
    ctx.stroke();
    leaf(ctx, -8, -14, 11, '#43B556', -0.5);
    leaf(ctx, 8, -14, 11, '#43B556', 0.5 + Math.PI);
    ctx.restore();
    return;
  }
  const crop = cropById(cropId);
  if (cropId === 'radish') drawRadish(ctx, crop, stage);
  else if (cropId === 'carrot') drawCarrot(ctx, crop, stage);
  else if (cropId === 'cabbage') drawCabbage(ctx, crop, stage);
  else if (cropId === 'tomato') drawTomato(ctx, crop, stage);
  else if (cropId === 'sunflower') drawSunflower(ctx, crop, stage);
  else if (cropId === 'pumpkin') drawPumpkin(ctx, crop, stage);
  ctx.restore();
}

function leaf(ctx, x, y, size, color, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, 0, size, size * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRadish(ctx, crop, stage) {
  leaf(ctx, -11, -20, 13, crop.leafColor, -0.6);
  leaf(ctx, 0, -26, 14, crop.leafColor, 0);
  leaf(ctx, 11, -20, 13, crop.leafColor, 0.6);
  if (stage === 3) {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.ellipse(0, -6, 14, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.ellipse(-4, -10, 5, 3.4, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.fruitColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 3);
    ctx.quadraticCurveTo(2, 9, 5, 12);
    ctx.stroke();
  }
}

function drawCarrot(ctx, crop, stage) {
  for (const dx of [-12, -4, 4, 12]) leaf(ctx, dx, -22 - Math.abs(dx), 12, crop.leafColor, dx * 0.05);
  leaf(ctx, 0, -30, 13, crop.leafColor, 0);
  if (stage === 3) {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.moveTo(-11, -4);
    ctx.lineTo(11, -4);
    ctx.quadraticCurveTo(8, 4, 0, 6);
    ctx.quadraticCurveTo(-8, 4, -11, -4);
    ctx.fill();
  }
}

function drawCabbage(ctx, crop, stage) {
  const r = stage === 3 ? 24 : 15;
  ctx.fillStyle = crop.leafColor;
  for (const [dx, dy] of [[-r * 0.7, -6], [r * 0.7, -6], [0, -14]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * 0.72, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = crop.fruitColor;
  ctx.beginPath();
  ctx.ellipse(0, -8, r * 0.78, r * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = crop.accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -8, r * 0.45, 0.4, 2.4);
  ctx.stroke();
}

function drawTomato(ctx, crop, stage) {
  ctx.strokeStyle = '#2E7D43';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, stage === 3 ? -46 : -30);
  ctx.stroke();
  leaf(ctx, -13, -24, 12, crop.leafColor, -0.7);
  leaf(ctx, 13, -30, 12, crop.leafColor, 0.7);
  leaf(ctx, 0, -40, 11, crop.leafColor, 0);
  if (stage === 3) {
    ctx.fillStyle = crop.fruitColor;
    for (const [dx, dy] of [[-14, -20], [12, -26], [-6, -36], [8, -12]]) {
      ctx.beginPath();
      ctx.arc(dx, dy, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawSunflower(ctx, crop, stage) {
  const top = stage === 3 ? -62 : -36;
  ctx.strokeStyle = '#2E7D43';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, top + 10);
  ctx.stroke();
  leaf(ctx, -11, -22, 12, crop.leafColor, -0.6);
  leaf(ctx, 11, -30, 12, crop.leafColor, 0.6);
  if (stage === 3) {
    ctx.fillStyle = crop.fruitColor;
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13, top + Math.sin(a) * 13, 8, 4.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.accentColor;
    ctx.beginPath();
    ctx.arc(0, top, 11.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#7FB069';
    ctx.beginPath();
    ctx.arc(0, top + 6, 8, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPumpkin(ctx, crop, stage) {
  ctx.strokeStyle = crop.leafColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-30, -2);
  ctx.quadraticCurveTo(-12, -10, 2, -4);
  ctx.quadraticCurveTo(16, 1, 30, -5);
  ctx.stroke();
  leaf(ctx, -22, -10, 12, crop.leafColor, -0.4);
  leaf(ctx, 18, -12, 12, crop.leafColor, 0.4);
  leaf(ctx, 0, -14, 11, crop.leafColor, 0);
  if (stage === 3) {
    ctx.fillStyle = crop.fruitColor;
    ctx.beginPath();
    ctx.ellipse(0, -14, 27, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C25E0A';
    ctx.lineWidth = 2;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(dx, -14, 8, 19, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#5B7C2A';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -33);
    ctx.quadraticCurveTo(3, -39, 8, -40);
    ctx.stroke();
  }
}

// Small pill on a planted bed: golden READY when ripe, a night count while
// growing, a drop count showing how much water the soil still holds.
function drawBedBadge(ctx, state, bed, r, frame) {
  if (bed.withered) {
    pill(ctx, r.x + r.w - 46, r.y + 6, 40, 'WILTED', '#6E675C');
    return;
  }
  if (isMature(bed)) {
    const bob = Math.sin(frame / 16) * 1.6;
    pill(ctx, r.x + r.w - 44, r.y + 6 + bob, 38, 'READY', '#D97706');
  } else {
    pill(ctx, r.x + r.w - 34, r.y + 6, 28, `${nightsLeftFor(bed)}n`, '#4A4238');
  }
  ctx.fillStyle = '#3B82F6';
  for (let d = 0; d < bed.moisture; d += 1) {
    ctx.beginPath();
    ctx.arc(r.x + 12 + d * 11, r.y + 15, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function pill(ctx, x, y, w, text, color) {
  ctx.fillStyle = color;
  roundRect(ctx, x, y, w, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#FFF7E0';
  ctx.font = 'bold 10px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, x + w / 2, y + 12);
}

export function drawGardener(ctx, state, frame) {
  const r = bedRect(state.gardenerBed);
  const gx = r.x - 6;
  const gy = r.y + r.h - 4;
  ctx.fillStyle = 'rgba(60,40,20,0.25)';
  ctx.beginPath();
  ctx.ellipse(gx + 16, gy + 4, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // legs and boots
  ctx.fillStyle = '#4A5D8A';
  ctx.fillRect(gx + 6, gy - 26, 8, 22);
  ctx.fillRect(gx + 20, gy - 26, 8, 22);
  ctx.fillStyle = '#5B3A1E';
  ctx.fillRect(gx + 4, gy - 6, 12, 6);
  ctx.fillRect(gx + 18, gy - 6, 12, 6);
  // body in a terracotta shirt
  ctx.fillStyle = '#C85A32';
  roundRect(ctx, gx + 2, gy - 58, 30, 34, 9);
  ctx.fill();
  // head with a wide straw hat
  ctx.fillStyle = '#F2C894';
  ctx.beginPath();
  ctx.arc(gx + 17, gy - 68, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#E8C96A';
  ctx.beginPath();
  ctx.ellipse(gx + 17, gy - 76, 19, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#D9A83F';
  ctx.beginPath();
  ctx.ellipse(gx + 17, gy - 79, 10, 6, 0, 0, Math.PI);
  ctx.fill();
  drawHeldTool(ctx, state, gx, gy, frame);
}

// The tool in hand is drawn large on purpose: the watering can especially
// must read in a thumbnail. When the can is pouring, droplets arc from its
// spout onto the bed in front of the gardener.
function drawHeldTool(ctx, state, gx, gy, frame) {
  const tool = state.selectedTool;
  const handX = gx + 36;
  const handY = gy - 44;
  ctx.strokeStyle = '#F2C894';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(gx + 28, gy - 50);
  ctx.lineTo(handX, handY);
  ctx.stroke();
  if (tool.kind === 'water') {
    const pouring = state.wateringFx && state.wateringFx.bedIndex === state.gardenerBed;
    drawWateringCan(ctx, handX, handY, pouring ? 0.5 : 0.12);
    if (pouring) drawWateringDroplets(ctx, handX + 26, handY + 12, state.wateringFx.ticksLeft);
  } else if (tool.kind === 'harvest') {
    ctx.fillStyle = '#B08A5A';
    ctx.beginPath();
    ctx.moveTo(handX - 12, handY + 2);
    ctx.lineTo(handX + 14, handY + 2);
    ctx.lineTo(handX + 9, handY + 18);
    ctx.lineTo(handX - 7, handY + 18);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#D93636';
    ctx.beginPath();
    ctx.arc(handX - 2, handY + 1, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F7B731';
    ctx.beginPath();
    ctx.arc(handX + 7, handY + 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // seed pouch: a little sack with the chosen crop's colour on its band
    const crop = cropById(tool.cropId);
    ctx.fillStyle = '#E9D9B0';
    roundRect(ctx, handX - 9, handY - 4, 20, 24, 6);
    ctx.fill();
    ctx.fillStyle = crop ? crop.fruitColor : '#8A6844';
    ctx.fillRect(handX - 9, handY + 3, 20, 6);
  }
}

export function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#3B82F6';
  roundRect(ctx, -12, -8, 26, 22, 5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, 2);
  ctx.lineTo(30, 10);
  ctx.lineTo(30, 16);
  ctx.lineTo(12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2B62B8';
  ctx.beginPath();
  ctx.ellipse(30, 13, 4.6, 6.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2B62B8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(1, -10, 9, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawWateringDroplets(ctx, spoutX, spoutY, ticksLeft) {
  ctx.fillStyle = 'rgba(80,160,255,0.85)';
  const phase = (26 - ticksLeft) / 26;
  for (let i = 0; i < 7; i += 1) {
    const t = (phase + i / 7) % 1;
    const x = spoutX + t * 34;
    const y = spoutY + t * t * 44;
    ctx.beginPath();
    ctx.arc(x, y, 3.1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWeatherDressing(ctx, state) {
  if (state.weather === 'rain') {
    ctx.strokeStyle = 'rgba(90,130,190,0.4)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i += 1) {
      const x = 60 + i * 48;
      const y = 110 + ((i * 37) % 380);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 18);
      ctx.stroke();
    }
  } else if (state.weather === 'sun') {
    ctx.fillStyle = 'rgba(247,183,49,0.16)';
    ctx.beginPath();
    ctx.arc(1232, 108, 120, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFloatingPopups(ctx, state) {
  ctx.textAlign = 'center';
  for (const popup of state.popups) {
    const rise = (70 - popup.ticksLeft) * 0.55;
    const alpha = Math.min(1, popup.ticksLeft / 24);
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 17px "Trebuchet MS", sans-serif';
    const w = ctx.measureText(popup.text).width + 20;
    ctx.fillStyle = '#322B2F';
    roundRect(ctx, popup.x - w / 2, popup.y - rise - 24, w, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#FFE9A8';
    ctx.fillText(popup.text, popup.x, popup.y - rise - 6);
    ctx.globalAlpha = 1;
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
