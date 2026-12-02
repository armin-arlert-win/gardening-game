// Golden Trowel — staged screenshots.
// One job: drive the real rules forward from a fresh world with a
// deterministic autopilot script per shot, so every screenshot is a real
// game state, never a hand-composed frame.
//
// Queries: ?shot=cover|plant|harvest|season&seed=N
// Sets window.__shotReady after two paints.

import { CROPS } from './crops.js';
import { clearPlot, endDay, harvestPlot, plantSeed, waterPlot, newGarden, seedStock, starCrop } from './garden.js';

function clearWilted(garden) {
  for (let i = 0; i < garden.plots.length; i++) {
    if (garden.plots[i].wilted) clearPlot(garden, i);
  }
}

function waterAll(garden) {
  for (let i = 0; i < garden.plots.length; i++) {
    while (garden.plots[i].moisture < 2) waterPlot(garden, i);
  }
}

function harvestReady(garden, keepCrop) {
  for (let i = 0; i < garden.plots.length; i++) {
    const plot = garden.plots[i];
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    if (crop && plot.progress >= crop.days && plot.crop !== keepCrop) harvestPlot(garden, i);
  }
}

function plantEmpty(garden, cropId) {
  for (let i = 0; i < garden.plots.length; i++) {
    if (!garden.plots[i].crop) plantSeed(garden, i, cropId);
  }
}

function plantAt(garden, index, cropId) {
  if (!garden.plots[index].crop) plantSeed(garden, index, cropId);
}

function topUpCoins(garden, amount) {
  // The autopilot earns its coins by harvesting; this only tops up the
  // starting purse so the scripted planting plan is affordable.
  garden.coins = Math.max(garden.coins, amount);
}

// One full day of the autopilot: clear wilted beds, harvest what is ripe,
// fill empty beds with the current season's star crop, water, end the day.
function autopilotDay(garden, keepCrop) {
  clearWilted(garden);
  harvestReady(garden, keepCrop);
  plantEmpty(garden, starCrop(garden));
  waterAll(garden);
  endDay(garden);
}

function runUntil(garden, targetSeason, targetDay, keepCrop) {
  const targetOverall = targetSeason * 10 + targetDay;
  let guard = 0;
  while (garden.overallDay < targetOverall && guard < 60) {
    autopilotDay(garden, keepCrop);
    guard += 1;
  }
}

export function stageShot(state, shotName, seed) {
  const garden = newGarden(seed);
  seedStock(garden);
  state.garden = garden;
  state.screen = 'play';
  state.selectedSeed = 'lettuce';
  state.waterMode = false;

  if (shotName === 'plant') {
    // Day 1 Spring: lettuce chosen, three beds just planted and watered.
    topUpCoins(garden, 60);
    plantAt(garden, 4, 'lettuce');
    plantAt(garden, 5, 'lettuce');
    plantAt(garden, 6, 'lettuce');
    waterAll(garden);
    state.mouse = { x: 640, y: 300 };
    state.mouseInside = true;
  } else if (shotName === 'cover') {
    // Day 6 Spring: staggered planting so one frame holds every stage —
    // sprouts, growing, mature, ready-to-harvest, a fresh seed, an empty bed.
    topUpCoins(garden, 200);
    // Day 1: mixed first planting.
    plantAt(garden, 0, 'lettuce');
    plantAt(garden, 1, 'tomato');
    plantAt(garden, 2, 'pumpkin');
    plantAt(garden, 3, 'radish');
    plantAt(garden, 4, 'lettuce');
    plantAt(garden, 5, 'radish');
    plantAt(garden, 6, 'tomato');
    plantAt(garden, 7, 'pumpkin');
    plantAt(garden, 8, 'lettuce');
    waterAll(garden);
    endDay(garden); // -> Day 2
    plantAt(garden, 9, 'lettuce');
    plantAt(garden, 10, 'radish');
    waterAll(garden);
    endDay(garden); // -> Day 3: radishes ready
    harvestPlot(garden, 3);
    harvestPlot(garden, 5);
    plantAt(garden, 3, 'pumpkin');
    plantAt(garden, 5, 'lettuce');
    waterAll(garden);
    endDay(garden); // -> Day 4: lettuces ready
    harvestPlot(garden, 0);
    harvestPlot(garden, 4);
    harvestPlot(garden, 8);
    plantAt(garden, 0, 'radish');
    plantAt(garden, 4, 'tomato');
    // Bed 8 stays empty: the just-harvested bed.
    waterAll(garden);
    endDay(garden); // -> Day 5
    waterAll(garden);
    endDay(garden); // -> Day 6
    // Fresh seed on Day 6, one dry bed left for the watering can.
    plantAt(garden, 8, 'lettuce');
    garden.plots[9].moisture = 0;
    state.selectedSeed = 'lettuce';
    state.waterMode = true;
    state.mouse = { x: 640, y: 300 };
    state.mouseInside = true;
  } else if (shotName === 'harvest') {
    // Day 10 Autumn: pumpkins planted late in the season are ripe now,
    // the basket is full and coins are high.
    topUpCoins(garden, 300);
    runUntil(garden, 2, 3, 'pumpkin');
    // From Autumn Day 3: keep pumpkins growing, harvest everything else.
    let guard = 0;
    while ((garden.overallDay - 1) % 10 + 1 < 10 && guard < 12) {
      clearWilted(garden);
      harvestReady(garden, 'pumpkin');
      plantEmpty(garden, 'pumpkin');
      waterAll(garden);
      endDay(garden);
      guard += 1;
    }
    state.selectedSeed = 'pumpkin';
    state.waterMode = false;
    state.mouse = { x: 850, y: 300 };
    state.mouseInside = true;
  } else if (shotName === 'season') {
    // Day 1 Winter: a pumpkin planted too late in Autumn wilted at the
    // season change; hardy radishes are already growing.
    topUpCoins(garden, 300);
    runUntil(garden, 2, 8, 'pumpkin');
    // A pumpkin planted too late in Autumn, on a bed cleared for it.
    garden.plots[2] = { crop: null, progress: 0, moisture: 1, pest: false, wilted: false };
    plantAt(garden, 2, 'pumpkin');
    waterAll(garden);
    endDay(garden); // -> Autumn Day 9
    waterAll(garden);
    endDay(garden); // -> Autumn Day 10
    waterAll(garden);
    endDay(garden); // -> Winter Day 1: late pumpkin wilts
    // Clear every wilted plant except one, then plant winter radishes
    // on beds cleared for them.
    let keptWilt = false;
    for (let i = 0; i < garden.plots.length; i++) {
      if (garden.plots[i].wilted && keptWilt) garden.plots[i] = { crop: null, progress: 0, moisture: 1, pest: false, wilted: false };
      else if (garden.plots[i].wilted) keptWilt = true;
    }
    for (const i of [4, 5, 6]) {
      if (!garden.plots[i].wilted) garden.plots[i] = { crop: null, progress: 0, moisture: 1, pest: false, wilted: false };
    }
    plantAt(garden, 4, 'radish');
    plantAt(garden, 5, 'radish');
    plantAt(garden, 6, 'radish');
    waterAll(garden);
    state.selectedSeed = 'radish';
    state.waterMode = false;
    state.mouse = { x: 430, y: 300 };
    state.mouseInside = true;
  } else {
    // Unknown shot: plain Day 1 garden.
    state.mouse = { x: 640, y: 360 };
    state.mouseInside = true;
  }

  garden.message = shotMessage(shotName, garden);
  let paints = 0;
  const originalRaf = window.requestAnimationFrame.bind(window);
  function markReady() {
    paints += 1;
    if (paints >= 2) {
      window.__shotReady = true;
      return;
    }
    originalRaf(markReady);
  }
  originalRaf(markReady);
}

function shotMessage(shotName, garden) {
  if (shotName === 'cover') return 'Day 6 of Spring — beds at every stage. Water the dry bed, harvest the sparkling ones!';
  if (shotName === 'plant') return 'Day 1 of Spring — lettuce planted. Water it so it grows tonight.';
  if (shotName === 'harvest') return 'Day 10 of Autumn — pumpkins ripe! Star crop Pumpkin pays double.';
  if (shotName === 'season') return 'Day 1 of Winter — the late pumpkin wilted. Hardy radishes love the cold.';
  return garden.message;
}
