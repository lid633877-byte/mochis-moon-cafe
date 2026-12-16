# Mochi's Moon Café — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lid633877-byte/mochis-moon-cafe/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/lid633877-byte/mochis-moon-cafe/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Mochi, a mint-green alien pastry chef, runs a café on the moon — arched
window with a ringed planet, preserve shelf, hanging lamps, menu board, wall
clock, bunting — but the kitchen keeps serving dishes that do not quite match
the order. Compare the **ORDER** and **SERVED** panels and click every
difference before the timer runs out.

- 6 café scenes, 5–10 chunky differences each, 47 in all, spread over the
  whole panel: window, shelf, lamps, menu, clock, picture, plant, hat, face,
  dish and counter props
- Magnifier lens follows the mouse at 1.75× (`M` toggles), pause with `P`
- Timer, streaks, score with streak and time bonuses, 2 hints per level,
  miss penalties
- Expert mode (60% time, no hints) and mastery badges: Served, Sharp Eyes, Star Chef
- Progress and best times saved locally
- All art drawn in code on a canvas, sound synthesized with WebAudio — fully offline

## Run it

Serve the `game/` folder with any static file server and open `index.html`,
or run the entry program, which copies the game and screenshots to the output
directory and writes the judge's dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Keyboard: `H` hint, `M` magnifier, `P` pause, `R` restart, `Esc` menu, `1`–`6` pick a level on the title screen.

Built for the [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
spot-the-difference bounty. MIT licensed.
