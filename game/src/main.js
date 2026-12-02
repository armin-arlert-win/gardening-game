// Golden Trowel — entry point and game loop.
// One job: own the screens (title / play / paused / season-end), run the
// 1/60-second loop, and hand the world to input, garden rules and render.

import { FIELD_HEIGHT, FIELD_WIDTH } from './config.js';
import { endDay, newGarden, seedStock } from './garden.js';
import { makeInput } from './input.js';
import { drawGame, drawPaused, drawSeasonEnd, drawTitle } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');

canvas.width = FIELD_WIDTH;
canvas.height = FIELD_HEIGHT;

function readSeed() {
  const params = new URLSearchParams(window.location.search);
  const raw = Number.parseInt(params.get('seed') || '7', 10);
  return Number.isFinite(raw) ? raw : 7;
}

function freshState(seed) {
  const garden = newGarden(seed);
  seedStock(garden);
  return {
    garden,
    seed,
    screen: 'title',
    selectedSeed: 'lettuce',
    waterMode: false,
    mouse: { x: 640, y: 360 },
    mouseInside: false,
    endDay() {
      if (this.screen !== 'play') return;
      endDay(this.garden);
      if (this.garden.over) this.screen = 'over';
      announce(this.garden);
    },
    restart() {
      const next = freshState(this.seed);
      Object.assign(this, next);
      this.screen = 'play';
    },
  };
}

function announce(garden) {
  statusLine.textContent = garden.message;
}

const state = freshState(readSeed());
makeInput(canvas, state);
announce(state.garden);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(state, shot, readSeed());
}

let last = performance.now();
let lastScreen = state.screen;
function frame(now) {
  // Clamp the step after a tab switch so one long pause never jumps the
  // clouds or the sparkle animation forward in a single frame.
  const elapsed = Math.min(now - last, 250);
  last = now;
  const time = now / 1000;
  if (state.screen !== lastScreen) {
    lastScreen = state.screen;
    if (state.screen === 'paused') statusLine.textContent = 'Paused — press P to keep gardening.';
    else if (state.screen === 'over') statusLine.textContent = "Season's End — press R to plant a new garden.";
    else announce(state.garden);
  }
  // Keep the spoken status line in step with the game's message bar:
  // planting, watering and harvesting all change garden.message.
  if (state.screen === 'play' && statusLine.textContent !== state.garden.message) {
    statusLine.textContent = state.garden.message;
  }
  ctx.clearRect(0, 0, FIELD_WIDTH, FIELD_HEIGHT);
  if (state.screen === 'title') {
    drawTitle(ctx, time);
  } else if (state.screen === 'paused') {
    drawGame(ctx, state, time);
    drawPaused(ctx);
  } else if (state.screen === 'over') {
    drawSeasonEnd(ctx, state.garden);
  } else {
    drawGame(ctx, state, time);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
