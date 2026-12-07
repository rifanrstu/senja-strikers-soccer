// Senja Strikers entry point: canvas loop, state wiring, screenshot staging.
import { Match, PHASE } from './match.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { VIEW } from './config.js';
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const sound = new SoundBank();
const match = new Match(sound);
const input = new Input(canvas);
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  stageShot(shotName, match);
  drawScene(ctx, match, 1.25);
  status.textContent = `Senja Strikers screenshot scene ${shotName}`;
} else {
  let last = performance.now();
  let elapsed = 0;
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000 || 0.016);
    last = now; elapsed += dt;
    if (input.wasPressed('enter', ' ', 'mouse')) {
      sound.unlock();
      if (match.phase === PHASE.TITLE || match.phase === PHASE.FULLTIME) match.startMatch();
    }
    if (match.phase !== PHASE.TITLE || true) match.step(dt, input);
    drawScene(ctx, match, elapsed);
    status.textContent = `Senja Strikers ${match.score.home} Arus United ${match.score.away}, clock ${match.clockText()}, phase ${match.phase}`;
    input.endFrame();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
// Expose for automated play-tests.
window.__senja = { match, PHASE, VIEW };
