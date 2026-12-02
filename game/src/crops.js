// Golden Trowel — crop definitions.
// One job: what each crop is, how long it takes, what it costs and pays,
// and which season makes it the star crop (double harvest).

export const CROPS = {
  radish: {
    id: 'radish',
    name: 'Radish',
    emoji: '🌱',
    days: 2,
    seedCost: 2,
    harvestValue: 5,
    colour: '#d94f3d',
    leaf: '#4e8a3c',
    blurb: 'Fast filler · 2 days',
  },
  lettuce: {
    id: 'lettuce',
    name: 'Lettuce',
    emoji: '🥬',
    days: 3,
    seedCost: 4,
    harvestValue: 11,
    colour: '#7fc24a',
    leaf: '#5da23a',
    blurb: 'Steady staple · 3 days',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    emoji: '🍅',
    days: 5,
    seedCost: 9,
    harvestValue: 30,
    colour: '#d94f3d',
    leaf: '#3f7a33',
    blurb: 'Needs WET soil · 5 days',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    emoji: '🎃',
    days: 7,
    seedCost: 15,
    harvestValue: 60,
    colour: '#e8822e',
    leaf: '#4e8a3c',
    blurb: 'Slow jackpot · 7 days',
  },
};

export const CROP_ORDER = ['radish', 'lettuce', 'tomato', 'pumpkin'];

// Growth stage of a plant: 0 seed, 1 sprout, 2 growing, 3 mature/ready.
export function growthStage(crop, progress) {
  if (!crop || progress <= 0) return 0;
  const frac = progress / crop.days;
  if (frac >= 1) return 3;
  if (frac >= 0.55) return 2;
  return 1;
}

export function isReady(crop, progress) {
  return crop && progress >= crop.days;
}
