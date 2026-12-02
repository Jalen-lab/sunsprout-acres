// gardenLayout.js — where everything sits on the 1280x720 canvas.
// One source of truth for geometry: the renderers draw with these numbers
// and the input handler hit-tests with the very same ones.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 78 };
export const GRID = { x: 26, y: 94, cols: 6, rows: 4, bedW: 122, bedH: 110, gapX: 10, gapY: 10 };
export const PANEL = { x: 838, y: 94, w: 416, h: 480 };
export const BOTTOM_BAR = { x: 26, y: 592, w: 1228, h: 104 };

export function bedRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (GRID.bedW + GRID.gapX),
    y: GRID.y + row * (GRID.bedH + GRID.gapY),
    w: GRID.bedW,
    h: GRID.bedH,
  };
}

export function bedIndexAt(px, py) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    const r = bedRect(i);
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

// Side panel rows: six crop cards in a 2x3 grid, then the two tool cards,
// then the harvest tray. Card rects are shared by drawing and clicking.
export function cropCardRect(slot) {
  const col = slot % 2;
  const row = Math.floor(slot / 2);
  return { x: PANEL.x + 12 + col * 200, y: PANEL.y + 40 + row * 78, w: 192, h: 70 };
}

export function waterCardRect() {
  return { x: PANEL.x + 12, y: PANEL.y + 282, w: 192, h: 56 };
}

export function harvestCardRect() {
  return { x: PANEL.x + 212, y: PANEL.y + 282, w: 192, h: 56 };
}

export function harvestRowRect(slot) {
  return { x: PANEL.x + 12, y: PANEL.y + 372 + slot * 17, w: 392, h: 16 };
}

export function sellAllRect() {
  return { x: PANEL.x + 252, y: PANEL.y + 344, w: 152, h: 24 };
}

// The little price pill in a crop card's corner: clicking it buys one seed,
// clicking anywhere else on the card selects that seed tool.
export function seedPricePillRect(cardRectValue) {
  return { x: cardRectValue.x + cardRectValue.w - 54, y: cardRectValue.y + cardRectValue.h - 25, w: 46, h: 19 };
}

export function endDayRect() {
  return { x: BOTTOM_BAR.x + BOTTOM_BAR.w - 208, y: BOTTOM_BAR.y + 22, w: 188, h: 58 };
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}
