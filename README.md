# dawn-ledger-fishing

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/yux068146-jpg/dawn-ledger-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/yux068146-jpg/dawn-ledger-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

Dawn Ledger is a complete one-day lake fishing game in a single offline page. You have one sunrise — three minutes of day — to cast into gold water, hook what bites, win the tension fight, and fill a catch ledger worth selling before the sun is fully up.

## How to play

- Hold SPACE or the mouse to charge a cast; release in the gold zone for the deepest water, where rarer species live. A dashed arc previews where the bobber will land.
- Watch the bobber. When it plunges and the "!" flashes, tap SPACE or click within a heartbeat to set the hook.
- Hold to reel and ease off to keep the tension needle in the green while the fish runs left and right. Pin it in the red — or let it go slack — and the line gives up.
- Every landed fish is counted, weighed and priced in the catch log (L), which also tracks your eight-species album.
- At the dockside shop (S) sell the bucket for coins, then buy better bait (rarer bites) and stronger rods (faster, more forgiving reels).
- When the day timer runs out, the ledger closes with your bucket's worth, best catch and coins earned. Press R for another dawn.

## What makes it worth playing

The whole fishing loop is present and readable at a glance: a timing cast with a visible landing arc, a bite window you must react to, a tension-meter fight against a fish you can see breaking the surface, and an economy that turns each catch into better gear for the next cast. Eight original species — from the Dawn Minnow to The Ledger Koi — are rolled from cast depth and bait luck with a seeded random source, so `?seed=` deals the same morning every time. All art is drawn in code: sunrise gradient, pine shore, sun-glitter lake, dock, angler and fish.

## How to reproduce the screenshots

Serve the game locally, then open these deterministic scenes in desktop Chrome:

- `http://localhost:8080/?seed=42&shot=cast` — charging a cast at the gold zone, arc preview over the lake, catch count in the HUD.
- `http://localhost:8080/?seed=42&shot=fight` — a Lantern Trout on the line, breaking the surface, tension needle in the green.
- `http://localhost:8080/?seed=42&shot=log` — the catch log and species album: weights, sell prices and what the day was worth.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step and no network requests: the complete game is under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
