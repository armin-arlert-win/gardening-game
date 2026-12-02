// Golden Trowel — mouse and keyboard input.
// One job: turn pointer and key events into game actions (plant, water,
// harvest, shoo, pause, restart) and keep the cursor position for the
// watering-can / seed cursor the renderer draws.

import { CROPS, CROP_ORDER, isReady } from './crops.js';
import { plotAtPoint, plantSeed, waterPlot, harvestPlot, clearPlot, shooPest } from './garden.js';

export function makeInput(canvas, state) {
  const input = {
    mouse: { x: 640, y: 360 },
    mouseInside: false,
  };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  function clickPlot(garden, index) {
    const plot = garden.plots[index];
    if (!plot) return;
    if (plot.pest) {
      shooPest(garden, index);
      return;
    }
    if (plot.wilted) {
      clearPlot(garden, index);
      return;
    }
    if (plot.crop && isReady(CROPS[plot.crop], plot.progress)) {
      harvestPlot(garden, index);
      return;
    }
    if (state.waterMode) {
      waterPlot(garden, index);
      return;
    }
    if (plot.crop) {
      // Clicking a growing plant waters it — the fastest path to growth.
      waterPlot(garden, index);
      return;
    }
    plantSeed(garden, index, state.selectedSeed);
  }

  function onPointerDown(event) {
    const point = canvasPoint(event);
    state.mouse = point;
    state.mouseInside = true;
    if (state.screen === 'title') {
      state.screen = 'play';
      return;
    }
    if (state.screen === 'over') return;
    if (state.screen === 'paused') return;
    const garden = state.garden;
    // Seed shop strip (left panel).
    if (point.x >= 20 && point.x <= 204) {
      let y = 168;
      for (const id of CROP_ORDER) {
        if (point.y >= y && point.y < y + 72) {
          state.selectedSeed = id;
          state.waterMode = false;
          garden.message = `${CROPS[id].name} selected — click an empty bed to plant.`;
          return;
        }
        y += 82;
      }
      if (point.y >= y + 4 && point.y < y + 60) {
        state.waterMode = !state.waterMode;
        garden.message = state.waterMode
          ? 'Watering can in hand — click a bed to water it.'
          : 'Watering can put away.';
        return;
      }
    }
    // End Day button (right panel).
    if (point.x >= 1080 && point.x <= 1256 && point.y >= 340 && point.y <= 396) {
      state.endDay();
      return;
    }
    const plotIndex = plotAtPoint(point.x, point.y);
    if (plotIndex >= 0) clickPlot(garden, plotIndex);
  }

  function onPointerMove(event) {
    const point = canvasPoint(event);
    state.mouse = point;
    state.mouseInside = true;
  }

  function onKeyDown(event) {
    const key = event.key.toLowerCase();
    if (state.screen === 'title' && (key === ' ' || key === 'enter')) {
      state.screen = 'play';
      event.preventDefault();
      return;
    }
    if (key === 'p') {
      if (state.screen === 'play') state.screen = 'paused';
      else if (state.screen === 'paused') state.screen = 'play';
      return;
    }
    if (key === 'r') {
      state.restart();
      return;
    }
    if (state.screen !== 'play') return;
    if (key === ' ') {
      state.endDay();
      event.preventDefault();
      return;
    }
    if (key === 'w' || key === '5') {
      state.waterMode = !state.waterMode;
      return;
    }
    const seedIndex = ['1', '2', '3', '4'].indexOf(key);
    if (seedIndex >= 0) {
      state.selectedSeed = CROP_ORDER[seedIndex];
      state.waterMode = false;
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerleave', () => {
    state.mouseInside = false;
  });
  window.addEventListener('keydown', onKeyDown);

  return input;
}
