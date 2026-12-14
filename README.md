# The Aurora Ledger

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/c/best-fishing-game-20261213-1200)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/Baozhahuangjinlian/best-fishing-game-20261213-v2/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/Baozhahuangjinlian/best-fishing-game-20261213-v2/reward.svg)

Ice fishing in cross-section under the northern lights. Above the ice: a
big fisher, three drilled holes, a sled and a lantern. Below it: the whole
underwater world — depth zones, twelve species, and whatever is on your line.

**Goal: fill the fishing ledger to 300 coins before dawn** (3 minutes).

## How to play

- **← →** choose a hole (Shallow Reeds / The Crack / Deep Ledge — different
  species, depths and ice-crack risk)
- **1-3** choose bait (krill, glowworm, silver spoon)
- **↑ ↓** set lure depth — species live at different depths
- **SPACE / click** drop the line, then strike the instant the **!** appears
- **Hold SPACE / mouse** to reel. Keep the tension needle in the green
  **SAFE** zone: the red **DANGER** zone snaps the line, slack lets the fish
  shake free, and reeling through a surge is how lines break. Watch the ice
  crack meter — a broken hole is out of action while it refreezes.
- **M** opens the dawn market: spend coins on a bendy rod, sonar lantern,
  rich bait and a hot thermos, and check your species dex (12 to find).
- The aurora surges through the night; while it blazes, rare and legendary
  fish — Aurora Trout, Dawn Koi, the Aurora Sturgeon, the Ledger
  Leviathan — rise to bite.

Every catch is logged in the ledger with its weight and coin value; the
dawn settlement grades your night from D to S.

## Run it

Static files, no build step, no network: open `game/index.html` in a
desktop browser, or `node serve.ts` and visit http://localhost:8080.

`main.ts` (Node 22) hands the entry in: it copies `game/` and
`screenshots/` to `/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes the
dossier with the vendored make.fun library. Screenshots are real renders
of the game's own deterministic scenes (`?shot=cover|bite|catch|shop`);
`?autotest=1` plays a full catch end-to-end in the browser.

## Layout

- `game/src/config.js` — holes, baits, species, upgrades, balance numbers
- `game/src/state.js` — night timer, cast/bite/fight rules, ledger, market
- `game/src/render.js` — all canvas drawing (sky, ice, water, HUD, panels)
- `game/src/audio.js` — synthesised sound effects, no audio files
- `game/src/main.js` — input, frame loop, screenshot scenes, self-test
