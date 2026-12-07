// Players and team AI: formations, pressing, support runs, goalkeeper, tackling.
import { FORMATION, PLAYER_RADIUS, PITCH, pitchToXY, clamp, dist } from './config.js';
let nextId = 1;
export class Player {
  constructor(team, slot, skin) {
    this.id = nextId++;
    this.team = team; this.role = slot.role; this.slot = slot;
    this.skin = skin; this.number = team === 'home' ? [1, 4, 5, 8, 9, 11][FORMATION.indexOf(slot)] : [1, 3, 6, 7, 10, 9][FORMATION.indexOf(slot)];
    this.resetPosition(1); this.vx = 0; this.vy = 0;
    this.faceX = team === 'home' ? 1 : -1; this.faceY = 0;
    this.stamina = 1; this.slideTimer = 0; this.celebrateTimer = 0; this.kickAnim = 0;
  }
  homePos(attackDir) {
    const fx = attackDir >= 0 ? this.slot.x : 1 - this.slot.x;
    return pitchToXY(fx, this.slot.y);
  }
  resetPosition(attackDir) {
    const h = this.homePos(attackDir);
    this.x = h.x; this.y = h.y; this.vx = 0; this.vy = 0; this.slideTimer = 0;
  }
  moveToward(tx, ty, dt, speed) {
    const d = dist(this.x, this.y, tx, ty);
    if (d < 3) { this.vx *= 0.6; this.vy *= 0.6; return; }
    const s = speed * (this.slideTimer > 0 ? 0.25 : 1);
    this.vx = ((tx - this.x) / d) * s; this.vy = ((ty - this.y) / d) * s;
    this.faceX = this.vx / (Math.hypot(this.vx, this.vy) || 1); this.faceY = this.vy / (Math.hypot(this.vx, this.vy) || 1);
  }
  step(dt) {
    this.x = clamp(this.x + this.vx * dt, PITCH.x + PLAYER_RADIUS, PITCH.x + PITCH.width - PLAYER_RADIUS);
    this.y = clamp(this.y + this.vy * dt, PITCH.y + PLAYER_RADIUS, PITCH.y + PITCH.height - PLAYER_RADIUS);
    if (this.slideTimer > 0) this.slideTimer -= dt;
    if (this.kickAnim > 0) this.kickAnim -= dt;
    if (this.celebrateTimer > 0) this.celebrateTimer -= dt;
  }
}
export function makeTeam(team, skins) {
  return FORMATION.map((slot, i) => new Player(team, slot, skins[i % skins.length]));
}
function nearestToBall(players, ball, excludeGk) {
  let best = null; let bd = Infinity;
  for (const p of players) {
    if (excludeGk && p.role === 'GK') continue;
    const d = dist(p.x, p.y, ball.x, ball.y);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
export function runTeamAI(team, players, foes, ball, dt, attackDir, difficulty) {
  const hasBall = ball.owner && ball.owner.team === team;
  const loose = !ball.owner;
  const chaser = nearestToBall(players, ball, true);
  const second = players.filter((p) => p !== chaser && p.role !== 'GK')
    .sort((a, b) => dist(a.x, a.y, ball.x, ball.y) - dist(b.x, b.y, ball.x, ball.y))[0];
  for (const p of players) {
    if (ball.owner === p) continue; // owner handled by dribble logic below
    const home = p.homePos(attackDir);
    if (p.role === 'GK') {
      const gx = attackDir >= 0 ? PITCH.x + 26 : PITCH.x + PITCH.width - 26;
      const ownGoalX = attackDir >= 0 ? PITCH.x : PITCH.x + PITCH.width;
      const threat = dist(ball.x, ball.y, ownGoalX, p.y) < 340;
      const ty = clamp(ball.y, PITCH.y + PITCH.height / 2 - 62, PITCH.y + PITCH.height / 2 + 62);
      p.moveToward(gx, threat ? ty : ty * 0.4 + home.y * 0.6, dt, 175);
      continue;
    }
    if ((loose || !hasBall) && (p === chaser || p === second && !hasBall)) {
      p.moveToward(ball.x, ball.y, dt, p === chaser ? 208 * difficulty : 178 * difficulty);
    } else if (hasBall) {
      // Support: push toward attacking third, keep width and spacing.
      const push = 0.16 * attackDir;
      const tx = clamp(home.x + push * PITCH.width + (ball.x - PITCH.x - PITCH.width / 2) * 0.18, PITCH.x + 20, PITCH.x + PITCH.width - 20);
      p.moveToward(tx, home.y + (ball.y - home.y) * 0.22, dt, 150);
    } else {
      // Defensive shape: shift toward ball side, stay goal-side.
      const tx = home.x + (ball.x - home.x) * 0.28;
      const ty = home.y + (ball.y - home.y) * 0.30;
      p.moveToward(tx, ty, dt, 158);
    }
  }
  // Owner dribble: run at goal, shoot or pass under pressure.
  const owner = ball.owner;
  if (owner && owner.team === team) {
    const goalX = attackDir >= 0 ? PITCH.x + PITCH.width : PITCH.x;
    const goalY = PITCH.y + PITCH.height / 2;
    const dGoal = dist(owner.x, owner.y, goalX, goalY);
    const pressure = foes.some((f) => dist(f.x, f.y, owner.x, owner.y) < 52);
    owner.moveToward(goalX, goalY + (owner.slot.y - 0.5) * 60, dt, 196 * difficulty);
    if (dGoal < 235) return { type: 'shoot', player: owner };
    if (pressure && Math.random() < 0.05) return { type: 'pass', player: owner };
    if (dGoal < 330 && Math.random() < 0.02) return { type: 'shoot', player: owner };
  }
  // Tackle attempt by chaser when close and ball owned by foe.
  if (ball.owner && ball.owner.team !== team && chaser && dist(chaser.x, chaser.y, ball.x, ball.y) < 30 && Math.random() < 0.03) {
    return { type: 'tackle', player: chaser };
  }
  return null;
}
export function separatePlayers(all) {
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i]; const b = all[j];
    const d = dist(a.x, a.y, b.x, b.y); const min = PLAYER_RADIUS * 2 - 2;
    if (d > 0 && d < min) {
      const push = (min - d) / 2; const nx = (b.x - a.x) / d; const ny = (b.y - a.y) / d;
      a.x -= nx * push; a.y -= ny * push; b.x += nx * push; b.y += ny * push;
    }
  }
}
