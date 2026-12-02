// Golden Trowel — shared tuning and palette.
// One job: every number and colour the rest of the game agrees on.

export const FIELD_WIDTH = 1280;
export const FIELD_HEIGHT = 720;

export const PALETTE = {
  sky: '#f7ead7',
  skyTop: '#fbeed6',
  grass: '#7fae5a',
  grassDark: '#6b9a4b',
  soil: '#8a5f3c',
  soilDark: '#6b4a2f',
  soilDry: '#a97a4e',
  fence: '#a9805a',
  panel: '#fff8ea',
  panelEdge: '#d9b98a',
  ink: '#3a2a1a',
  inkSoft: '#6d543a',
  gold: '#f2a541',
  red: '#d94f3d',
  green: '#4e8a3c',
  blue: '#4a90c2',
  snow: '#f4f8ff',
};

export const GARDEN = {
  x: 226,
  y: 96,
  cols: 4,
  rows: 3,
  plotWidth: 204,
  plotHeight: 168,
  gapX: 10,
  gapY: 12,
};

export const START_COINS = 30;
export const DAYS_PER_SEASON = 10;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
export const RAIN_CHANCE = 0.2;
export const PEST_EVERY_DAYS = 4;
export const MAX_SEED_STOCK = 9;
export const DAILY_RESTOCK = 1;
