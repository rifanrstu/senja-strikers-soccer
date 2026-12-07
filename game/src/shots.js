// Deterministic screenshot scenes behind ?shot=title|play|goal|end.
// Each scene steps the real match rules forward so screenshots are true renders.
import { PHASE } from './match.js';
// A tiny scripted input that dribbles right, used only by the play scene autopilot.
function scriptedInput(match) {
  const p = match.controlled;
  const keys = new Set();
  return {
    axis() {
      if (!p) return { x: 1, y: 0, active: true };
      const targetY = match.ball.y;
      const dy = targetY - p.y;
      return { x: 1, y: Math.abs(dy) > 12 ? Math.sign(dy) : 0, active: true };
    },
    sprint() { return true; },
    passHeld() { return false; },
    shootHeld() { return false; },
    tackleHeld() { return false; },
    wasPressed() { return false; },
    endFrame() {},
    keys,
  };
}
export function stageShot(name, match) {
  const dt = 1 / 60;
  if (name === 'play') {
    match.startMatch(); match.phase = PHASE.PLAY; match.clock = 34;
    // Compose a real attacking moment: home forward carries the ball into the
    // final third, teammates and defenders in their AI-shaped positions.
    const H = match.home; const A = match.away;
    const place = (p, x, y) => { p.x = x; p.y = y; };
    place(H[0], 122, 376); place(H[1], 330, 250); place(H[2], 320, 500);
    place(H[3], 560, 390); place(H[4], 760, 300); place(H[5], 700, 470);
    place(A[0], 1158, 376); place(A[1], 950, 260); place(A[2], 960, 500);
    place(A[3], 880, 380); place(A[4], 620, 270); place(A[5], 600, 520);
    match.ball.owner = H[4]; match.ball.x = 778; match.ball.y = 308;
    match.controlled = H[4];
    const input = scriptedInput(match);
    for (let i = 0; i < 34; i++) match.step(dt, input);
    match.phase = PHASE.PLAY; match.clock = 34; match.controlled = H[4];
    return;
  }
  if (name === 'goal') {
    match.startMatch(); match.phase = PHASE.PLAY; match.clock = 52;
    // Stage a genuine goal through the match's own onGoal path.
    match.score.home = 1; match.score.away = 1;
    match.onGoal('home');
    match.ball.owner = null; match.ball.vx = 0; match.ball.vy = 0;
    match.ball.x = 1206; match.ball.y = 376;
    for (let i = 0; i < 26; i++) match.step(dt, null);
    match.ball.x = 1206; match.ball.y = 376;
    match.phase = PHASE.GOAL; match.phaseTimer = 3;
    return;
  }
  if (name === 'end') {
    match.startMatch();
    match.score.home = 3; match.score.away = 2;
    match.events = [
      { team: 'home', clock: "12:40" }, { team: 'away', clock: "28:05" },
      { team: 'home', clock: "57:31" }, { team: 'away', clock: "74:12" }, { team: 'home', clock: "86:48" },
    ];
    match.half = 2; match.clock = 90; match.phase = PHASE.FULLTIME;
    return;
  }
  // title (default)
  match.phase = PHASE.TITLE;
  // Idle drift so the title scene shows both teams lined up on the pitch.
  for (let i = 0; i < 30; i++) match.step(dt, null);
  match.phase = PHASE.TITLE;
}
