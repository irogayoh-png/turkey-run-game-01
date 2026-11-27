# Gobble Dash — A Turkey's Great Escape

[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/irogayoh-png/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/irogayoh-png/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

A complete, original turkey escape game for the [make.fun turkey escape game bounty](https://make.fun/bounty/turkey-run-game-01). Played with keyboard and mouse, in desktop Chrome, from static files — no network request, no build step.

You are the turkey. Farmer Gus wants you for Thanksgiving dinner. Run 1200 m from the farmyard, through the barn, out of the kitchen — and don't be dinner.

## How to play

- **Move:** A / D or arrow keys (the turkey keeps running — standing still gets you caught)
- **Jump:** W / Up / Space — over fences, traps and ovens
- **Sprint:** hold Shift (drains stamina, outruns the farmer)
- **Dash:** click the mouse
- **Hide:** press S / Down inside a haystack while the farmer searches
- **Pause:** P — **Mute:** M — **Restart:** Enter or the on-screen button

Farmer Gus chases, searches the hay when you hide, and corners you when you let him close. Ovens glow hot in the kitchen, carving knives fly across the screen, fences and traps block the way. Corn is worth 50 points, a near miss 25, finishing a stage 300. Three hearts: a knife, an oven or the farmer's hands costs one. Reach 1200 m and you escape — "NOT DINNER TODAY!"

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page, canvas only
- `game/src/config.js` — tuning, stages, scoring
- `game/src/random.js` — seeded RNG for deterministic screenshots
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesized WebAudio sounds, no audio files
- `game/src/player.js` — the turkey: run, jump, sprint, dash, hide
- `game/src/farmer.js` — Farmer Gus: chase, search, corner
- `game/src/hazards.js` — ovens, carving knives, fences, traps
- `game/src/world.js` — farmyard, barn and kitchen scenery, haystacks, corn
- `game/src/particles.js` — feathers, embers, sparkles
- `game/src/render.js` — all canvas drawing, HUD, title and end screens
- `game/src/shots.js` — the four staged screenshot scenes
- `game/src/main.js` — game loop, screens, scoring
- `main.ts` — hands game/ and screenshots/ in with a dossier
- `screenshots/` — four real renders of the game in a browser
