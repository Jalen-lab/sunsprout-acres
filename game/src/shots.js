// Sunsprout Acres — shots.js
// Deterministic scenes for the screenshots (and the lush garden behind the title screen).
// Each scene is built from fixed plot assignments, so ?shot=start|play|end&seed=1 renders
// the same picture every time: beds at several growth stages, the watering can in hand,
// the seed pouch and basket stocked, and the season calendar on screen.

function setPlot(state, i, cropId, progress, moisture, wilted = false) {
  const plot = state.plots[i];
  plot.crop = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
  plot.dryNights = 0;
  plot.wilted = wilted;
}

// A full, handsome garden: ripe crops in the front rows, youngsters behind, a couple of
// freshly sown beds. Used behind the title and as the base of the cover shot.
export function fillDemoGarden(state) {
  const plan = [
    ['pumpkin', 9, 78], ['tomato', 6, 64], ['sunflower', 7, 82], ['cabbage', 5, 58], ['carrot', 4, 71], ['radish', 3, 88],
    ['tomato', 3, 52], ['pumpkin', 5, 66], ['radish', 1, 44], ['sunflower', 4, 73], ['cabbage', 2, 49], ['carrot', 3, 61],
    ['radish', 0, 57], ['tomato', 5, 84], ['cabbage', 5, 69], ['pumpkin', 3, 41], ['sunflower', 7, 90], ['carrot', 1, 47],
    [null, 0, 63], ['radish', 2, 76], ['tomato', 6, 59], ['pumpkin', 9, 86], ['cabbage', 1, 38], ['sunflower', 2, 54],
  ];
  plan.forEach(([cropId, progress, moisture], i) => {
    if (cropId) setPlot(state, i, cropId, progress, moisture);
    else state.plots[i].moisture = moisture;
  });
}

function stockPouch(state, seeds, harvest) {
  for (const [id, n] of Object.entries(seeds)) state.seeds[id] = n;
  for (const [id, n] of Object.entries(harvest)) state.harvest[id] = n;
}

// Build the named scene into state and return the ui settings that go with it.
export function setupShot(state, name) {
  if (name === 'play') {
    state.started = true;
    state.day = 9;
    state.gold = 132;
    state.stamina = 7;
    state.weatherToday = 'sunny';
    state.weatherTomorrow = 'rain';
    const plan = [
      ['tomato', 6, 60], ['radish', 3, 70], ['carrot', 2, 35], ['pumpkin', 4, 50], ['cabbage', 5, 55], ['sunflower', 3, 30],
      ['radish', 1, 44], [null, 0, 40], ['tomato', 4, 82], ['carrot', 4, 66], ['pumpkin', 6, 58], ['cabbage', 2, 47],
      ['sunflower', 7, 74], ['radish', 0, 52], ['tomato', 2, 39], [null, 0, 15], ['carrot', 1, 43], ['cabbage', 4, 62],
      ['pumpkin', 9, 80], ['radish', 3, 68], ['tomato', 5, 57], ['sunflower', 1, 46], ['carrot', 3, 51], ['cabbage', 0, 36],
    ];
    plan.forEach(([cropId, progress, moisture], i) => {
      if (cropId) setPlot(state, i, cropId, progress, moisture);
      else state.plots[i].moisture = moisture;
    });
    stockPouch(state, { radish: 2, carrot: 1, cabbage: 1, tomato: 2, sunflower: 0, pumpkin: 1 },
      { radish: 2, tomato: 3, cabbage: 1 });
    state.totalHarvested = 21;
    state.totalEarned = 148;
    state.message = 'Watering the tomatoes — rain tomorrow will soak the rest for free.';
    return { tool: 'water', seedId: 'tomato', wateringPlot: 8 };
  }
  if (name === 'end') {
    state.started = true;
    state.over = true;
    state.day = 28;
    state.gold = 342;
    state.stamina = 12;
    state.weatherToday = 'cloudy';
    state.weatherTomorrow = 'sunny';
    fillDemoGarden(state);
    setPlot(state, 18, 'sunflower', 7, 72);
    stockPouch(state, { radish: 1, carrot: 0, cabbage: 0, tomato: 1, sunflower: 0, pumpkin: 0 },
      { pumpkin: 1, sunflower: 2 });
    state.totalHarvested = 96;
    state.totalEarned = 512;
    state.message = 'The season is over — the garden is judged on the gold you banked.';
    return { tool: 'harvest', seedId: 'radish', wateringPlot: -1 };
  }
  // 'start' (and anything else): the cover — title over the demo garden, can in hand.
  fillDemoGarden(state);
  state.day = 12;
  state.gold = 86;
  state.weatherToday = 'sunny';
  state.weatherTomorrow = 'cloudy';
  stockPouch(state, { radish: 3, carrot: 2, cabbage: 1, tomato: 2, sunflower: 1, pumpkin: 1 },
    { radish: 2, carrot: 2 });
  state.totalHarvested = 14;
  state.totalEarned = 74;
  return { tool: 'water', seedId: 'radish', wateringPlot: -1 };
}
