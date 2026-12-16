# Double Take — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/distance10/double-take-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/distance10/double-take-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

A complete, original spot-the-difference game that runs offline in a desktop
browser from its own static files. Three hand-coded procedural scenes — a
sunset harbor, a pinewood cabin and a lantern night market — are each drawn
twice on canvas, with nine differences hidden in the twin picture. All art is
drawn in code and all sound is synthesized with WebAudio: no images, no audio
files, no libraries, no network requests.

## How to play

- Click a difference in **either** picture. Found differences get a green
  ring and check mark on both panels; the counter shows how many remain.
- Each find scores **+100**. A wrong click costs **5 seconds** and 25 points.
- You have **3 hints** per level (−50 points each): a pulsing ring circles a
  remaining difference.
- Beat the clock: 2:30 on levels 1–2, 3:00 on level 3. Leftover time turns
  into bonus points, and your score carries across levels.
- Keyboard play: arrow keys move the crosshair, `Tab` switches picture,
  `Enter` guesses, `H` hints, `R` restarts, `1`/`2`/`3` jump to a level,
  `M` mutes.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` directly in a desktop browser — it plays offline
with no build step and no network request.

Handing the entry in (copies `game/` and `screenshots/` to the output
directory and writes `dossier.json` with the vendored make.fun library):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Requires Node.js 22.18 or later for `main.ts` / `serve.ts`; the game itself
is plain HTML, CSS and ES modules under `game/`.

## Layout

- `game/index.html` — the page; `game/src/main.js` — game logic, HUD, input,
  synthesized sound; `game/src/scenes.js` — the three procedural scenes and
  their difference lists.
- `main.ts` — the entrypoint the grader runs (hands in `game/`,
  `screenshots/` and `dossier.json`).
- `vendor/makefun-game.ts` — make.fun's library, copied unchanged from the kit.
- `screenshots/` — real renders of the game (see `shots.json` for the states).
- `serve.ts` — a tiny static server for local play.

## License

MIT — see [LICENSE](LICENSE).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
