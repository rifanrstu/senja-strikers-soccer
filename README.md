# Senja Strikers — Liga Pantai Senja

An original 6 v 6 top-down soccer game set at a beach stadium at golden hour.
Senja Strikers (orange) face Arus United (teal) over two 90-second halves.

## Play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and visit
http://localhost:8080.

- WASD / arrow keys: move the highlighted Senja player (control switches to the teammate nearest the ball)
- Shift: sprint (drains stamina)
- J / Z: pass to the best-placed teammate
- Hold K / X: charge a shot, release to shoot
- L / C: slide tackle
- Enter: start match / play again

Features: teammate and opponent AI with pressing, support runs and a diving
goalkeeper, kickoffs after goals, half time, a full-time result screen with a
goal log, a live scoreboard and match clock, a waving crowd, floodlights, long
sunset shadows, goal celebrations with confetti, and procedural WebAudio
sounds (whistle, kick, cheer) with no external files.

## Layout

- `main.ts` — hand-in program: copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
- `game/index.html` — the game page
- `game/src/config.js` — pitch, team and formation constants
- `game/src/match.js` — match state machine and rules
- `game/src/players.js` — players and team AI
- `game/src/ball.js` — ball physics
- `game/src/render.js` — stadium, pitch, players and HUD rendering
- `game/src/input.js` — keyboard and mouse input
- `game/src/audio.js` — procedural sound
- `game/src/shots.js` — deterministic screenshot scenes (`?shot=title|play|goal|end`)
- `vendor/makefun-game.ts` — make.fun dossier library, copied unchanged from the kit

License: MIT.
