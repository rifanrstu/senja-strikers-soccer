// Ball physics: friction, wall bounces, goal detection, owner tracking.
import { BALL_RADIUS, PITCH, GOAL, clamp } from './config.js';
export class Ball {
  constructor() { this.reset(1); }
  reset(dir) {
    this.x = PITCH.x + PITCH.width / 2; this.y = PITCH.y + PITCH.height / 2;
    this.vx = 0; this.vy = 0; this.spin = 0; this.owner = null; this.kickCooldown = 0;
    this.lastTouch = dir >= 0 ? 'home' : 'away';
  }
  speed() { return Math.hypot(this.vx, this.vy); }
  kick(dx, dy, power, byTeam) {
    const len = Math.hypot(dx, dy) || 1;
    this.vx = (dx / len) * power; this.vy = (dy / len) * power;
    this.owner = null; this.kickCooldown = 0.22; this.lastTouch = byTeam;
    this.spin = (Math.random() - 0.5) * 6;
  }
  // Returns 'homeGoal' when ball enters right goal (home scored), 'awayGoal' for left, else null.
  step(dt) {
    if (this.kickCooldown > 0) this.kickCooldown -= dt;
    if (this.owner) {
      const o = this.owner;
      const fx = o.x + o.faceX * 15; const fy = o.y + o.faceY * 15;
      this.x += (fx - this.x) * Math.min(1, dt * 18);
      this.y += (fy - this.y) * Math.min(1, dt * 18);
      this.vx = o.vx; this.vy = o.vy;
      return null;
    }
    this.x += this.vx * dt; this.y += this.vy * dt;
    const friction = Math.pow(0.35, dt);
    this.vx *= friction; this.vy *= friction;
    if (this.speed() < 4) { this.vx = 0; this.vy = 0; }
    const top = PITCH.y + BALL_RADIUS; const bot = PITCH.y + PITCH.height - BALL_RADIUS;
    if (this.y < top) { this.y = top; this.vy = Math.abs(this.vy) * 0.65; }
    if (this.y > bot) { this.y = bot; this.vy = -Math.abs(this.vy) * 0.65; }
    const goalTop = PITCH.y + PITCH.height / 2 - GOAL.height / 2;
    const goalBot = goalTop + GOAL.height;
    const inMouth = this.y > goalTop && this.y < goalBot;
    if (this.x < PITCH.x - GOAL.depth + BALL_RADIUS) {
      if (inMouth) return 'awayGoal';
      this.x = PITCH.x + BALL_RADIUS; this.vx = Math.abs(this.vx) * 0.6;
    }
    if (this.x > PITCH.x + PITCH.width + GOAL.depth - BALL_RADIUS) {
      if (inMouth) return 'homeGoal';
      this.x = PITCH.x + PITCH.width - BALL_RADIUS; this.vx = -Math.abs(this.vx) * 0.6;
    }
    if (!inMouth) {
      this.x = clamp(this.x, PITCH.x + BALL_RADIUS, PITCH.x + PITCH.width - BALL_RADIUS);
    }
    return null;
  }
}
