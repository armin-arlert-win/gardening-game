[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/armin-arlert-win/gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/armin-arlert-win/gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# 🌻 Golden Trowel — a cottage garden game

Plant seeds, water the soil, and harvest for coins across four seasons in a
cottage garden. Twelve beds, four crops, and one watering can.

## How to play

- **Plant:** click a seed in the Seed Shop (or press 1–4), then click an empty bed.
- **Water:** press **W** (or click the watering can) and click a bed. Plants only
  grow on nights when their soil ends the day moist — tomatoes need it **wet**.
- **Harvest:** click a sparkling, ready plant. The season's star crop pays double.
- **End the day:** click **End Day** or press **Space**. Moisture drops one level
  each night; rain waters every bed for free.
- **Pests:** click a 🐛 to shoo it away before the day ends, or that plant stalls.
- **Seasons:** each season is 10 days. Spring loves Lettuce, Summer loves Tomato,
  Autumn loves Pumpkin, Winter loves Radish. A plant still growing when its
  season ends wilts — unless it is the new season's star crop.
- **Pause / restart:** **P** pauses, **R** plants a fresh garden.

## Crops

| Crop | Days | Seed | Harvest | Notes |
| --- | --- | --- | --- | --- |
| Radish | 2 | 2c | 5c | Fast filler, Winter star |
| Lettuce | 3 | 4c | 11c | Steady staple, Spring star |
| Tomato | 5 | 9c | 30c | Needs WET soil, Summer star |
| Pumpkin | 7 | 15c | 60c | Slow jackpot, Autumn star |

Play the full 40 days (four seasons) to reach Season's End and earn your
gardener rank, from Keen Sprout to Master Gardener.

## Run it

```sh
node serve.ts
# open http://localhost:8080/game/index.html
```

Vanilla canvas, no libraries, no network — everything lives in `game/`.

<sub>Entered on [make.fun](https://make.fun/?ref=r8j1sy7t&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
