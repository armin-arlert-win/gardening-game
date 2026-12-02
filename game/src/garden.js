// Golden Trowel — garden state and the rules of a day.
// One job: plots, soil moisture that carries across days, planting,
// watering, harvesting, rain, pests, seasons, and the coin economy.
// No drawing here; render.js reads this state.

import { CROPS, CROP_ORDER, isReady } from './crops.js';
import {
  DAYS_PER_SEASON,
  GARDEN,
  MAX_SEED_STOCK,
  DAILY_RESTOCK,
  PEST_EVERY_DAYS,
  RAIN_CHANCE,
  START_COINS,
  TOTAL_DAYS,
} from './config.js';
import { makeRng, pickIndex, rollChance } from './random.js';
import {
  SEASONS,
  dayInSeason,
  growthRate,
  seasonAt,
  seasonIndexAt,
  wiltsOnRollover,
} from './seasons.js';

// Moisture levels: 0 dry, 1 moist, 2 wet. A plant only grows on a day
// that ends with moisture at least 1. Tomatoes need moisture 2 (wet).
export const MOISTURE = { DRY: 0, MOIST: 1, WET: 2 };
export const MOISTURE_LABEL = ['DRY', 'MOIST', 'WET'];

export function emptyPlot() {
  return { crop: null, progress: 0, moisture: 0, pest: false, wilted: false };
}

export function newGarden(seed) {
  const rng = makeRng(seed);
  const plots = [];
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i++) plots.push(emptyPlot());
  const garden = {
    seed,
    rng,
    plots,
    coins: START_COINS,
    seeds: { radish: 5, lettuce: 4, tomato: 3, pumpkin: 2 },
    overallDay: 1,
    seasonIndex: 0,
    harvested: { radish: 0, lettuce: 0, tomato: 0, pumpkin: 0 },
    plantedTotal: 0,
    harvestedTotal: 0,
    coinsEarned: 0,
    rainyToday: false,
    rainDays: [],
    message: 'Pick a seed, click an empty bed to plant it.',
    over: false,
    daysSincePest: 0,
  };
  garden.rainyToday = rollChance(rng, RAIN_CHANCE);
  if (garden.rainyToday) {
    garden.rainDays.push(1);
    for (const plot of plots) plot.moisture = 1;
  }
  return garden;
}

export function seasonOf(garden) {
  return SEASONS[garden.seasonIndex];
}

export function dayOfSeason(garden) {
  return dayInSeason(garden.overallDay);
}

export function starCrop(garden) {
  return seasonOf(garden).star;
}

export function canPlant(garden, cropId) {
  const crop = CROPS[cropId];
  return crop && garden.coins >= crop.seedCost && garden.seeds[cropId] > 0;
}

// Seed stock lives on the garden so restocking is one place.
export function seedStock(garden) {
  if (!garden.seeds) {
    garden.seeds = { radish: 5, lettuce: 4, tomato: 3, pumpkin: 2 };
  }
  return garden.seeds;
}

export function plantSeed(garden, index, cropId) {
  const plot = garden.plots[index];
  const crop = CROPS[cropId];
  seedStock(garden);
  if (!plot || plot.crop || !crop) return false;
  if (garden.coins < crop.seedCost || garden.seeds[cropId] <= 0) {
    garden.message = `Not enough coins or ${crop.name} seeds — earn coins by harvesting.`;
    return false;
  }
  garden.coins -= crop.seedCost;
  garden.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.progress = 0;
  plot.wilted = false;
  plot.pest = false;
  garden.plantedTotal += 1;
  garden.message = `${crop.name} planted. Water it so it grows tonight.`;
  return true;
}

export function waterPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot) return false;
  if (plot.moisture >= MOISTURE.WET) {
    garden.message = 'That bed is already soaking wet.';
    return false;
  }
  plot.moisture += 1;
  garden.message = plot.crop
    ? `Watered the ${CROPS[plot.crop].name}.`
    : 'Bed watered — ready for a seed.';
  return true;
}

export function harvestPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot || !plot.crop) return 0;
  const crop = CROPS[plot.crop];
  if (!isReady(crop, plot.progress)) return 0;
  let value = crop.harvestValue;
  if (plot.crop === seasonOf(garden).star) value *= 2;
  garden.coins += value;
  garden.coinsEarned += value;
  garden.harvested[plot.crop] += 1;
  garden.harvestedTotal += 1;
  garden.message = `Harvested ${crop.name} for ${value} coins${plot.crop === seasonOf(garden).star ? ' — STAR CROP x2!' : ''}!`;
  garden.plots[index] = { ...emptyPlot(), moisture: plot.moisture };
  return value;
}

export function clearPlot(garden, index) {
  const plot = garden.plots[index];
  if (!plot) return false;
  garden.plots[index] = emptyPlot();
  garden.message = 'Cleared the wilted plant. The bed is ready again.';
  return true;
}

export function shooPest(garden, index) {
  const plot = garden.plots[index];
  if (!plot || !plot.pest) return false;
  plot.pest = false;
  garden.daysSincePest = 0;
  garden.message = 'Pest shooed away! That plant can grow tonight.';
  return true;
}

function spawnPest(garden) {
  const candidates = garden.plots
    .map((plot, i) => ({ plot, i }))
    .filter(({ plot }) => plot.crop && !plot.wilted && !plot.pest);
  if (!candidates.length) return;
  const pick = candidates[pickIndex(garden.rng, candidates.length)];
  pick.plot.pest = true;
  garden.message = 'A pest appeared on a plant — click it to shoo it away!';
}

export function endDay(garden) {
  if (garden.over) return;
  const season = seasonOf(garden);
  for (const plot of garden.plots) {
    if (plot.crop && !plot.wilted) {
      const crop = CROPS[plot.crop];
      const needsWet = plot.crop === 'tomato';
      const wetEnough = needsWet ? plot.moisture >= MOISTURE.WET : plot.moisture >= MOISTURE.MOIST;
      if (wetEnough && !plot.pest) {
        plot.progress = Math.min(crop.days, plot.progress + growthRate(plot.crop, season));
      }
    }
    // Moisture falls one level overnight, unless it rained.
    if (garden.rainyToday) {
      plot.moisture = Math.min(MOISTURE.WET, plot.moisture + 1);
    } else {
      plot.moisture = Math.max(MOISTURE.DRY, plot.moisture - 1);
    }
    plot.pest = false;
  }

  garden.overallDay += 1;
  garden.daysSincePest += 1;

  if (garden.overallDay > TOTAL_DAYS) {
    garden.over = true;
    garden.message = "Season's End — four seasons of gardening done!";
    return;
  }

  const newSeasonIndex = seasonIndexAt(garden.overallDay);
  if (newSeasonIndex !== garden.seasonIndex) {
    const nextSeason = SEASONS[newSeasonIndex];
    for (const plot of garden.plots) {
      if (plot.crop && !plot.wilted) {
        const crop = CROPS[plot.crop];
        if (wiltsOnRollover(plot.crop, nextSeason, isReady(crop, plot.progress))) {
          plot.wilted = true;
        }
      }
    }
    garden.seasonIndex = newSeasonIndex;
    garden.message = `${nextSeason.name} arrives! Unready plants that are not the star crop wilted.`;
  } else {
    garden.message = `Day ${dayInSeason(garden.overallDay)} of ${seasonOf(garden).name}.`;
  }

  // Seeds restock each morning so the garden never stalls.
  seedStock(garden);
  for (const id of CROP_ORDER) {
    garden.seeds[id] = Math.min(MAX_SEED_STOCK, garden.seeds[id] + DAILY_RESTOCK);
  }

  garden.rainyToday = rollChance(garden.rng, RAIN_CHANCE);
  if (garden.rainyToday) garden.rainDays.push(garden.overallDay);
  if (garden.daysSincePest >= PEST_EVERY_DAYS) {
    spawnPest(garden);
    garden.daysSincePest = 0;
  }
}

export function plotRect(index) {
  const col = index % GARDEN.cols;
  const row = Math.floor(index / GARDEN.cols);
  return {
    x: GARDEN.x + col * (GARDEN.plotWidth + GARDEN.gapX),
    y: GARDEN.y + row * (GARDEN.plotHeight + GARDEN.gapY),
    w: GARDEN.plotWidth,
    h: GARDEN.plotHeight,
  };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < GARDEN.cols * GARDEN.rows; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function gardenSummary(garden) {
  const season = seasonOf(garden);
  return {
    coins: garden.coins,
    season: season.name,
    day: dayOfSeason(garden),
    overallDay: garden.overallDay,
    star: season.star,
    rainy: garden.rainyToday,
    harvested: garden.harvestedTotal,
    earned: garden.coinsEarned,
    over: garden.over,
  };
}
