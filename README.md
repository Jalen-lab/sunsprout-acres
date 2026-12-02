# sunsprout-acres

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Jalen-lab/sunsprout-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Jalen-lab/sunsprout-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

**Sunsprout Acres** is an original gardening season game that runs in a desktop browser from plain static files — no build step, no library, no network. You tend 24 soil beds through one 28-day spring: buy seeds from the pouch, plant them, keep their soil wet, watch tomorrow's weather, harvest what ripens and sell it from the tray, racing to bank 300 coins and the Master Gardener title before the season ends.

Six crops pay off on four different clocks — radishes in 3 nights, carrots in 4, cabbages in 5, tomatoes in 6, sunflowers in 7, pumpkins in 9 — and each drinks differently. Soil moisture is stored per bed and carries overnight: sunny days dry the ground out, rain soaks every bed for free, a thirsty crop stalls, and two dry nights in a row wilt it for good. The last four days are Flower Show week, when sunflowers sell for ×1.5, so what you plant in week one is a real bet on what the season will reward at the end.

Every screen shows the whole game at a glance: beds with crops at every stage of growth, the watering can (or seed pouch, or harvest basket) in the gardener's hand, seed and harvest inventories with live prices, and the 28-dot season calendar with today's weather and tomorrow's forecast.

## How to play

- Click a crop card to take that seed in hand, then click an empty bed to plant it. The gold pill on a card buys one more seed.
- Click the Watering Can card, then a bed, to soak it deep. A bed grows overnight only while it holds enough water for its crop.
- Ripe crops glow with a golden READY pill. Take the Harvest Hand and click one to pick it, then sell from the Harvest Tray (click a row, or SELL ALL).
- The End Day button runs the night: rain, growth, drying, and a new forecast. Keys: `1–6` seeds, `B` buy seed, `W` water, `H` harvest, `Space` end day.

## Source layout

One file, one job, all under `game/src/`:

- `cropCatalog.js` — every crop, weather kind and season constant; the game's balance in one table
- `seededRandom.js` — a deterministic mulberry32 generator, so a seed replays a whole season
- `gardenState.js` — the shape of a season: beds, purse, inventories, calendar, effects
- `soilAndWater.js` — soil moisture: watering, rain, evaporation, and the colour of wet and dry soil
- `cropGrowth.js` — overnight growth, thirst, wilting, and the four growth stages
- `seasonClock.js` — the turning of days and the order the night runs in
- `farmActions.js` — everything the player can do: plant, water, harvest, buy, sell, end the day
- `gardenLayout.js` — canvas geometry shared by the renderers and the click handler
- `renderGarden.js` — the garden itself: beds, every crop at every stage, the gardener and tools
- `renderInterface.js` — calendar, purse, seed pouch, harvest tray, hint bar, title and results cards
- `playerInput.js` — mouse and keyboard, hit-tested against the layout the interface draws
- `screenshotScenes.js` — the four deterministic scenes the screenshots in `screenshots/` were taken from
- `main.js` — boot and the render loop

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. To hand the game in the way the bounty does, run `node main.ts` with `MAKEFUN_OUTPUT_DIR` set; it copies `game/` and `screenshots/` out and writes the `dossier.json` summary with the vendored make.fun library in `vendor/`.

---
<sub>Entered on [make.fun](https://make.fun/?ref=c60tagm5&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
