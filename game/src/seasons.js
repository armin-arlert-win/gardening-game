// Golden Trowel — the four seasons and the calendar.
// One job: season order, star crop per season, out-of-season wilting,
// and the day-strip data the calendar bar draws.

import { DAYS_PER_SEASON } from './config.js';

export const SEASONS = [
  { id: 'spring', name: 'Spring', star: 'lettuce', colour: '#8fc97a', sky: '#f7ead7' },
  { id: 'summer', name: 'Summer', star: 'tomato', colour: '#f2a541', sky: '#fdeec9' },
  { id: 'autumn', name: 'Autumn', star: 'pumpkin', colour: '#e8822e', sky: '#f6ddba' },
  { id: 'winter', name: 'Winter', star: 'radish', colour: '#9db8d6', sky: '#eef3f8' },
];

export function seasonAt(overallDay) {
  const index = Math.min(
    SEASONS.length - 1,
    Math.floor((overallDay - 1) / DAYS_PER_SEASON),
  );
  return SEASONS[index];
}

export function seasonIndexAt(overallDay) {
  return Math.min(
    SEASONS.length - 1,
    Math.floor((overallDay - 1) / DAYS_PER_SEASON),
  );
}

export function dayInSeason(overallDay) {
  return ((overallDay - 1) % DAYS_PER_SEASON) + 1;
}

export function starCropOf(season) {
  return season.star;
}

export function isStarCrop(cropId, season) {
  return cropId === season.star;
}

// A plant that is still growing when its season ends wilts, unless it is
// the incoming season's star crop. Ready plants are safe: harvest them.
export function wiltsOnRollover(cropId, nextSeason, ready) {
  if (ready) return false;
  return cropId !== nextSeason.star;
}

// Out-of-season crops grow at half speed: they need twice as many watered
// days to ripen. Star crops grow at full speed.
export function growthRate(cropId, season) {
  return isStarCrop(cropId, season) ? 1 : 0.5;
}
