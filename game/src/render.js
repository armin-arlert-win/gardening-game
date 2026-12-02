// Golden Trowel — all drawing, no rules.
// One job: paint the cottage garden, the plants at every growth stage,
// the seed shop, the harvest basket, the season calendar, and the
// watering-can cursor, on a 1280x720 canvas.

import { CROPS, CROP_ORDER, growthStage, isReady } from './crops.js';
import { DAYS_PER_SEASON, FIELD_HEIGHT, FIELD_WIDTH, GARDEN, PALETTE } from './config.js';
import { MOISTURE_LABEL } from './garden.js';
import { plotRect, seasonOf, dayOfSeason, starCrop } from './garden.js';
import { SEASONS } from './seasons.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, weight, align) {
  ctx.fillStyle = colour || PALETTE.ink;
  ctx.font = `${weight || 'bold'} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawSky(ctx, season, time) {
  const grad = ctx.createLinearGradient(0, 0, 0, FIELD_HEIGHT);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(0.55, PALETTE.sky);
  grad.addColorStop(1, '#e8d9b8');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
  // Sun.
  ctx.fillStyle = '#ffd977';
  ctx.beginPath();
  ctx.arc(1210, 52, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 119, 0.35)';
  ctx.beginPath();
  ctx.arc(1210, 52, 38, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((time * 6 + i * 430) % 1500) - 120;
    const cy = 30 + i * 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 5, 36, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Grass ground.
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 84, FIELD_WIDTH, FIELD_HEIGHT - 84);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 40; i++) {
    const gx = (i * 137) % FIELD_WIDTH;
    const gy = 100 + ((i * 89) % 600);
    ctx.fillRect(gx, gy, 14, 3);
  }
}

function drawSnowEdges(ctx) {
  ctx.fillStyle = 'rgba(244,248,255,0.95)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(150, 0);
  ctx.lineTo(60, 84);
  ctx.lineTo(0, 84);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(FIELD_WIDTH, 0);
  ctx.lineTo(FIELD_WIDTH - 170, 0);
  ctx.lineTo(FIELD_WIDTH - 70, 84);
  ctx.lineTo(FIELD_WIDTH, 84);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 26; i++) {
    const fx = (i * 173 + 41) % FIELD_WIDTH;
    const fy = 90 + ((i * 251) % 560);
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

// One plant, drawn differently at every stage so each crop is recognisable.
export function drawPlant(ctx, cropId, stage, cx, groundY, ready, wilted, time) {
  const crop = CROPS[cropId];
  if (!crop) return;
  if (wilted) {
    ctx.strokeStyle = '#8a6d3b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, groundY);
    ctx.quadraticCurveTo(cx - 12, groundY - 14, cx - 22, groundY - 6);
    ctx.moveTo(cx, groundY);
    ctx.quadraticCurveTo(cx + 10, groundY - 18, cx + 20, groundY - 8);
    ctx.stroke();
    text(ctx, '🥀 WILTED', cx, groundY - 26, 15, '#8a6d3b', 'bold', 'center');
    return;
  }
  if (stage === 0) {
    ctx.fillStyle = crop.colour;
    ctx.beginPath();
    ctx.arc(cx - 8, groundY - 4, 4, 0, Math.PI * 2);
    ctx.arc(cx + 8, groundY - 4, 4, 0, Math.PI * 2);
    ctx.arc(cx, groundY - 9, 4, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, 'seed', cx, groundY - 18, 13, PALETTE.inkSoft, 'bold', 'center');
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, groundY);
  ctx.quadraticCurveTo(cx + 4, groundY - 22, cx, groundY - 38);
  ctx.stroke();
  if (stage === 1) {
    // Sprout: two small leaves.
    ctx.fillStyle = '#7fc24a';
    ctx.beginPath();
    ctx.ellipse(cx - 12, groundY - 26, 13, 7, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 12, groundY - 26, 13, 7, 0.5, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Growing / mature leaves.
  ctx.fillStyle = crop.leaf;
  ctx.beginPath();
  ctx.ellipse(cx - 18, groundY - 30, 18, 9, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + 18, groundY - 30, 18, 9, 0.5, 0, Math.PI * 2);
  ctx.ellipse(cx - 10, groundY - 44, 14, 7, -0.3, 0, Math.PI * 2);
  ctx.fill();
  if (stage === 2) return;
  // Mature fruit, one shape per crop.
  if (cropId === 'radish') {
    ctx.fillStyle = '#e2574c';
    ctx.beginPath();
    ctx.arc(cx, groundY - 8, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 5, groundY - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'lettuce') {
    ctx.fillStyle = '#8fd45e';
    ctx.beginPath();
    ctx.arc(cx, groundY - 14, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6db83f';
    ctx.beginPath();
    ctx.arc(cx - 8, groundY - 18, 12, 0, Math.PI * 2);
    ctx.arc(cx + 9, groundY - 16, 11, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'tomato') {
    ctx.fillStyle = '#e2574c';
    ctx.beginPath();
    ctx.arc(cx - 11, groundY - 34, 10, 0, Math.PI * 2);
    ctx.arc(cx + 11, groundY - 34, 10, 0, Math.PI * 2);
    ctx.arc(cx, groundY - 48, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd977';
    ctx.beginPath();
    ctx.arc(cx - 11, groundY - 34, 3, 0, Math.PI * 2);
    ctx.arc(cx + 11, groundY - 34, 3, 0, Math.PI * 2);
    ctx.arc(cx, groundY - 48, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'pumpkin') {
    ctx.fillStyle = '#f08c1e';
    ctx.beginPath();
    ctx.ellipse(cx, groundY - 14, 30, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c96a12';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 10, groundY - 32);
    ctx.quadraticCurveTo(cx - 12, groundY - 12, cx - 10, groundY + 4);
    ctx.moveTo(cx + 10, groundY - 32);
    ctx.quadraticCurveTo(cx + 12, groundY - 12, cx + 10, groundY + 4);
    ctx.stroke();
  }
  if (ready) {
    // Sparkle: this bed is ready to harvest.
    const tw = 0.6 + 0.4 * Math.sin(time * 4);
    ctx.fillStyle = `rgba(255, 217, 119, ${tw})`;
    for (const [sx, sy] of [[-34, -52], [30, -58], [0, -66]]) {
      ctx.beginPath();
      ctx.moveTo(cx + sx, sy + groundY - 6);
      ctx.lineTo(cx + sx + 4, sy + groundY);
      ctx.lineTo(cx + sx, sy + groundY + 6);
      ctx.lineTo(cx + sx - 4, sy + groundY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#7a4d00';
    roundRect(ctx, cx - 42, groundY - 92, 84, 22, 8);
    ctx.fill();
    text(ctx, '★ READY', cx, groundY - 76, 15, '#ffd977', 'bold', 'center');
  }
}

function drawPlot(ctx, garden, index, time) {
  const plot = garden.plots[index];
  const r = plotRect(index);
  // Soil bed, darker when wet, pale and cracked when dry.
  const soilColour = plot.moisture === 2 ? '#5d3d26' : plot.moisture === 1 ? PALETTE.soil : PALETTE.soilDry;
  ctx.fillStyle = soilColour;
  roundRect(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  roundRect(ctx, r.x + 8, r.y + r.h - 26, r.w - 16, 18, 9);
  ctx.fill();
  if (plot.moisture === 0) {
    ctx.strokeStyle = 'rgba(60,35,15,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r.x + 30, r.y + 30);
    ctx.lineTo(r.x + 52, r.y + 52);
    ctx.moveTo(r.x + 150, r.y + 24);
    ctx.lineTo(r.x + 132, r.y + 48);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const groundY = r.y + r.h - 34;
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    const stage = growthStage(crop, plot.progress);
    drawPlant(ctx, plot.crop, stage, cx, groundY, isReady(crop, plot.progress), plot.wilted, time);
  } else {
    text(ctx, 'empty bed', cx, groundY - 6, 15, 'rgba(255,248,234,0.75)', 'bold', 'center');
    text(ctx, 'click to plant', cx, groundY + 14, 13, 'rgba(255,248,234,0.6)', 'bold', 'center');
  }
  // Moisture droplet strip.
  const label = MOISTURE_LABEL[plot.moisture];
  ctx.fillStyle = plot.moisture === 0 ? '#c98a4b' : plot.moisture === 1 ? '#7fb069' : '#4a90c2';
  roundRect(ctx, r.x + 10, r.y + 8, 74, 22, 8);
  ctx.fill();
  text(ctx, (plot.moisture === 0 ? '☀ ' : '💧 ') + label, r.x + 14, r.y + 24, 13, '#ffffff', 'bold');
  if (plot.crop && !plot.wilted) {
    const crop = CROPS[plot.crop];
    text(ctx, `${crop.name} ${Math.floor(plot.progress)}/${crop.days}d`, r.x + r.w - 10, r.y + 24, 13, '#fff8ea', 'bold', 'right');
  }
  if (plot.pest) {
    text(ctx, '🐛 PEST! click to shoo', cx, r.y + 52, 16, '#ffe08a', 'bold', 'center');
  }
}

function drawCalendar(ctx, garden, time) {
  const season = seasonOf(garden);
  const day = dayOfSeason(garden);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 240, 8, 814, 76, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, `${season.name.toUpperCase()}  ·  Day ${day} / ${DAYS_PER_SEASON}`, 258, 36, 22, PALETTE.ink, 'bold');
  text(ctx, `Star crop: ${CROPS[season.star].name} harvest ×2`, 258, 62, 17, '#8a5a12', 'bold');
  // Ten day boxes; today is gold, rainy days carry an R.
  for (let d = 1; d <= DAYS_PER_SEASON; d++) {
    const bx = 516 + (d - 1) * 40;
    const isToday = d === day;
    ctx.fillStyle = isToday ? PALETTE.gold : '#efe0c2';
    roundRect(ctx, bx, 20, 36, 44, 8);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#8a5a12';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    text(ctx, String(d), bx + 18, 40, 17, PALETTE.ink, 'bold', 'center');
    const rainy = garden.rainDays.includes(garden.overallDay - day + d) || (d === day && garden.rainyToday);
    if (rainy) text(ctx, 'R', bx + 18, 58, 14, '#2f6da3', 'bold', 'center');
  }
  text(ctx, 'Next: ' + SEASONS[(garden.seasonIndex + 1) % SEASONS.length].name, 1046, 48, 16, PALETTE.inkSoft, 'bold', 'right');
}

function drawSeedShop(ctx, garden, selectedSeed, waterMode) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 8, 96, 208, 452, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🌱 SEED SHOP', 24, 126, 20, PALETTE.ink, 'bold');
  text(ctx, 'Click a seed, then a bed', 24, 148, 14, PALETTE.inkSoft, 'bold');
  let y = 168;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const selected = !waterMode && selectedSeed === id;
    const stock = garden.seeds ? garden.seeds[id] : 0;
    const afford = garden.coins >= crop.seedCost && stock > 0;
    ctx.fillStyle = selected ? '#ffe9b0' : afford ? '#ffffff' : '#efe6d4';
    roundRect(ctx, 20, y, 184, 72, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    text(ctx, crop.emoji + ' ' + crop.name, 32, y + 26, 19, PALETTE.ink, 'bold');
    text(ctx, `${crop.days}d · ${crop.seedCost}c → ${crop.harvestValue}c`, 32, y + 50, 14, PALETTE.inkSoft, 'bold');
    text(ctx, `seeds ×${stock}`, 32, y + 66, 13, stock > 0 ? PALETTE.green : '#b03a2e', 'bold');
    if (selected) text(ctx, '✓', 192, y + 26, 15, '#8a5a12', 'bold');
    y += 82;
  }
  // Watering can button.
  ctx.fillStyle = waterMode ? '#cfe6ff' : '#ffffff';
  roundRect(ctx, 20, y + 4, 184, 56, 10);
  ctx.fill();
  ctx.strokeStyle = waterMode ? PALETTE.blue : PALETTE.panelEdge;
  ctx.lineWidth = waterMode ? 3 : 1.5;
  ctx.stroke();
  text(ctx, '💧 Watering can [W]', 32, y + 30, 18, PALETTE.ink, 'bold');
  text(ctx, waterMode ? 'ON — click a bed' : 'click to water beds', 32, y + 50, 13, PALETTE.inkSoft, 'bold');
}

function drawHarvestPanel(ctx, garden) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 1064, 96, 208, 452, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '🧺 HARVEST', 1080, 126, 20, PALETTE.ink, 'bold');
  text(ctx, '🪙 Coins: ' + garden.coins, 1080, 156, 24, '#8a5a12', 'bold');
  let y = 186;
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    text(ctx, `${crop.emoji} ${crop.name}`, 1080, y, 18, PALETTE.ink, 'bold');
    text(ctx, `×${garden.harvested[id]}`, 1240, y, 18, PALETTE.ink, 'bold', 'right');
    y += 30;
  }
  text(ctx, `Total harvested: ${garden.harvestedTotal}`, 1080, y + 8, 15, PALETTE.inkSoft, 'bold');
  text(ctx, `Coins earned: ${garden.coinsEarned}`, 1080, y + 30, 15, PALETTE.inkSoft, 'bold');
  // End Day button.
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, 1080, 340, 176, 56, 12);
  ctx.fill();
  text(ctx, 'END DAY', 1168, 366, 22, '#3a2a1a', 'bold', 'center');
  text(ctx, '[Space]', 1168, 388, 14, '#3a2a1a', 'bold', 'center');
  text(ctx, 'Plants grow on moist soil', 1168, 418, 14, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, 'Moisture drops 1 level', 1168, 438, 14, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, 'each night. Rain waters', 1168, 458, 14, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, 'all beds for free.', 1168, 478, 14, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, '1–4 seeds · W water', 1168, 510, 14, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, 'P pause · R restart', 1168, 530, 14, PALETTE.inkSoft, 'bold', 'center');
}

function drawWateringCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  // Can body.
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -26, -14, 52, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#3a7ab0';
  ctx.beginPath();
  ctx.moveTo(26, -6);
  ctx.lineTo(48, 2);
  ctx.lineTo(26, 10);
  ctx.closePath();
  ctx.fill();
  // Spout drops.
  ctx.fillStyle = '#7fc4ee';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(52 + i * 4, 14 + i * 6, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Handle.
  ctx.strokeStyle = '#2f6da3';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-26, 0, 12, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

export function drawGame(ctx, state, time) {
  const garden = state.garden;
  const season = seasonOf(garden);
  drawSky(ctx, season, time);
  drawCalendar(ctx, garden, time);
  drawSeedShop(ctx, garden, state.selectedSeed, state.waterMode);
  drawHarvestPanel(ctx, garden);
  for (let i = 0; i < garden.plots.length; i++) drawPlot(ctx, garden, i, time);
  // Fence along the bottom of the garden.
  ctx.fillStyle = PALETTE.fence;
  ctx.fillRect(226, 636, 828, 8);
  // Status message line.
  ctx.fillStyle = 'rgba(58,42,26,0.85)';
  roundRect(ctx, 226, 652, 828, 40, 10);
  ctx.fill();
  text(ctx, garden.message, 640, 678, 17, '#fff8ea', 'bold', 'center');
  if (season.id === 'winter') drawSnowEdges(ctx);
  // Title + season tag top-left.
  text(ctx, '🌻 GOLDEN TROWEL', 14, 44, 20, PALETTE.ink, 'bold');
  text(ctx, 'a cottage garden game', 14, 68, 13, PALETTE.inkSoft, 'bold');
  // Cursor: watering can in water mode, seed in plant mode.
  if (state.screen === 'play' && state.mouseInside) {
    if (state.waterMode) {
      drawWateringCan(ctx, state.mouse.x, state.mouse.y);
    } else {
      const crop = CROPS[state.selectedSeed];
      ctx.fillStyle = 'rgba(255,248,234,0.9)';
      ctx.beginPath();
      ctx.arc(state.mouse.x, state.mouse.y, 20, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, crop.emoji, state.mouse.x, state.mouse.y + 7, 22, PALETTE.ink, 'bold', 'center');
    }
  }
}

export function drawTitle(ctx, time) {
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 480, FIELD_WIDTH, 240);
  text(ctx, '🌻 GOLDEN TROWEL', 640, 190, 64, PALETTE.ink, 'bold', 'center');
  text(ctx, 'Plant seeds. Water the soil. Harvest for coins.', 640, 240, 26, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, 'Four seasons, four crops — the star crop of each season pays double.', 640, 280, 22, PALETTE.inkSoft, 'bold', 'center');
  // Sample garden strip: one plant per stage.
  for (let i = 0; i < 4; i++) {
    const cx = 400 + i * 160;
    ctx.fillStyle = PALETTE.soil;
    roundRect(ctx, cx - 60, 380, 120, 70, 12);
    ctx.fill();
    drawPlant(ctx, CROP_ORDER[i], i, cx, 440, i === 3, false, time);
  }
  text(ctx, 'Click or press Space to start  ·  1–4 pick a seed  ·  W water  ·  Space ends the day', 640, 520, 22, PALETTE.ink, 'bold', 'center');
  text(ctx, 'Winter star: Radish · Spring star: Lettuce · Summer star: Tomato · Autumn star: Pumpkin', 640, 560, 19, PALETTE.inkSoft, 'bold', 'center');
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(30,20,10,0.55)';
  ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
  text(ctx, '⏸ PAUSED', 640, 330, 56, '#fff8ea', 'bold', 'center');
  text(ctx, 'Press P to keep gardening', 640, 380, 24, '#fff8ea', 'bold', 'center');
}

export function drawSeasonEnd(ctx, garden) {
  ctx.fillStyle = PALETTE.sky;
  ctx.fillRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
  const rank = garden.coinsEarned >= 400 ? 'Master Gardener 🏆' : garden.coinsEarned >= 200 ? 'Fine Gardener 🌿' : 'Keen Sprout 🌱';
  text(ctx, "🌻 SEASON'S END", 640, 180, 56, PALETTE.ink, 'bold', 'center');
  text(ctx, 'Four seasons of gardening are done.', 640, 230, 26, PALETTE.inkSoft, 'bold', 'center');
  text(ctx, `Coins earned: ${garden.coinsEarned}   ·   Plants harvested: ${garden.harvestedTotal}`, 640, 300, 26, PALETTE.ink, 'bold', 'center');
  text(ctx, `Final coins: ${garden.coins}`, 640, 340, 26, PALETTE.ink, 'bold', 'center');
  text(ctx, rank, 640, 410, 40, '#8a5a12', 'bold', 'center');
  text(ctx, 'Press R to plant a new garden', 640, 480, 24, PALETTE.inkSoft, 'bold', 'center');
}
