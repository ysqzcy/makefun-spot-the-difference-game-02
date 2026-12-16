# makefun-spot-the-difference-game-02

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ysqzcy/makefun-spot-the-difference-game-02/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/ysqzcy/makefun-spot-the-difference-game-02/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twin Tides** — a spot-the-difference dive in five scenes. Two pictures
sit side by side, almost twins; somewhere between the original and its
twin, small things have quietly changed. A clownfish turns blue, a
pirate flag swaps its skull for a heart, an anglerfish's lure goes dark,
the black smoker blows white, a frog finds a crown. Catch them all
before the dive light runs out.

Bounty: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

## The five dives

1. **Coral Shallows** — first light on the reef, 12 m (find 7)
2. **The Sunken Galleon** — a pirate wreck the reef moved into, 38 m (find 8)
3. **Jellyfish Trench** — lanterns of the deep, 210 m (find 8)
4. **The Smoker Gardens** — life without sunlight, 2,400 m (find 9)
5. **The Crystal Grotto** — where the river sleeps (find 10)

Every scene is painted in code — gradients, vector shapes and seeded
decoration, no image files — and each hides a pool of ten hand-placed
differences (colour swaps, vanishings, arrivals, things lit and things
gone dark). A daily seed picks which subset hides today, so the same
dive is never quite the same hunt twice. The water moves — bubbles
rise, jellies pulse, smoke billows — identically in both panels, so
motion never gives the game away.

## How to play

- **Click either picture** where the twins disagree. A ghost ring
  mirrors your pointer on the other panel. Found differences are ringed
  and numbered on both panels; the centre medallion counts how many are
  still hidden, and the checklist below names each find.
- **The dive light is the clock.** Each dive has a time budget; a wrong
  click costs −50 points and −5 seconds, and three hints per dive
  glimmer near a hidden difference for −40.
- **Streaks pay.** Consecutive finds climb a pentatonic bubble-chime
  and add +25 each; finishing with light to spare banks a time bonus,
  and clean dives earn up to three stars.
- **Keyboard friendly:** arrows/WASD move the reticle, Tab switches
  picture, Enter guesses, `H` hint, `Z` magnifier lens, `R` restart,
  `M` mute, Esc pause. The lens magnifies either panel at 1.9×.
- Sound is a tiny WebAudio synth — bubble pops, chimes, buzzes and
  harbour-bell fanfares, no audio files. Best score and dive stars
  persist in `localStorage`.

## Run it

Static files, no build step, no network requests:

```sh
node serve.ts            # then open http://localhost:8080
# or serve game/ with any static HTTP server
```

Hand-in (Node 22): `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
copies `game/` and `screenshots/` to the output and writes
`dossier.json` with the vendored make.fun library.

## Layout

- `game/index.html`, `game/style.css` — the page shell (one 1280×720 canvas)
- `game/src/main.js` — game state, HUD, input, screens
- `game/src/paint.js` — shared brushes and sea creatures
- `game/src/audio.js` — the WebAudio synth
- `game/src/scenes/` — one file per dive: `reef`, `wreck`, `trench`,
  `vents`, `grotto`
- `screenshots/` — the maker's renders; `shots.json` names the staged
  states (`?shot=reef&seed=7` and friends) they were taken from
- `main.ts` / `serve.ts` — hand-in program and local server
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged
