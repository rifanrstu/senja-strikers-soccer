// Match state machine: title, kickoff, play, goal, half time, full time.
import { Ball } from './ball.js';
import { makeTeam, runTeamAI, separatePlayers } from './players.js';
import { HOME, AWAY, HALF_SECONDS, PITCH, clamp, dist } from './config.js';
export const PHASE = { TITLE: 'title', KICKOFF: 'kickoff', PLAY: 'play', GOAL: 'goal', HALFTIME: 'halftime', FULLTIME: 'fulltime' };
export class Match {
  constructor(sound) {
    this.sound = sound;
    this.home = makeTeam('home', HOME.skin);
    this.away = makeTeam('away', AWAY.skin);
    for (const p of this.away) p.resetPosition(-1);
    this.all = [...this.home, ...this.away];
    this.ball = new Ball();
    this.phase = PHASE.TITLE;
    this.half = 1; this.clock = 0; this.phaseTimer = 0;
    this.score = { home: 0, away: 0 };
    this.controlled = this.home[3];
    this.charge = 0; this.charging = false;
    this.confetti = []; this.goalFlash = 0; this.lastScorer = null;
    this.events = [];
  }
  attackDir(team) { return team === 'home' ? (this.half === 1 ? 1 : -1) : (this.half === 1 ? -1 : 1); }
  startMatch() {
    this.score = { home: 0, away: 0 }; this.half = 1; this.clock = 0;
    this.kickoff('home'); this.sound.whistle(1);
  }
  kickoff(teamWithBall) {
    for (const p of this.home) p.resetPosition(this.attackDir('home'));
    for (const p of this.away) p.resetPosition(this.attackDir('away'));
    this.ball.reset(this.attackDir(teamWithBall));
    const taker = teamWithBall === 'home' ? this.home[3] : this.away[3];
    taker.x = this.ball.x - this.attackDir(teamWithBall) * 18; taker.y = this.ball.y;
    this.ball.owner = taker;
    this.phase = PHASE.KICKOFF; this.phaseTimer = 1.1;
    this.pickControlled();
  }
  pickControlled() {
    let best = null; let bd = Infinity;
    for (const p of this.home) {
      if (p.role === 'GK') continue;
      const d = dist(p.x, p.y, this.ball.x, this.ball.y);
      if (d < bd) { bd = d; best = p; }
    }
    this.controlled = best || this.home[3];
  }
  clockText() {
    const matchSeconds = (this.half - 1) * 45 * 60 + (this.clock / HALF_SECONDS) * 45 * 60;
    const mm = Math.floor(matchSeconds / 60); const ss = Math.floor(matchSeconds % 60);
    return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }
  tryPickup() {
    if (this.ball.owner || this.ball.kickCooldown > 0 || this.phase !== PHASE.PLAY) return;
    for (const p of this.all) {
      if (p.slideTimer > 0) continue;
      if (dist(p.x, p.y, this.ball.x, this.ball.y) < 20 && this.ball.speed() < 330) {
        this.ball.owner = p; this.pickControlled(); return;
      }
    }
  }
  doPass(player) {
    const mates = (player.team === 'home' ? this.home : this.away).filter((m) => m !== player);
    const dir = this.attackDir(player.team);
    let best = null; let bs = -Infinity;
    for (const m of mates) {
      const forward = (m.x - player.x) * dir;
      const score = forward - dist(m.x, m.y, player.x, player.y) * 0.35 + (m.role === 'FW' ? 30 : 0);
      if (score > bs) { bs = score; best = m; }
    }
    if (!best) return;
    const lead = 0.25;
    this.ball.kick(best.x + best.vx * lead - player.x, best.y + best.vy * lead - player.y, 430, player.team);
    player.kickAnim = 0.25; this.sound.kick(0.4);
  }
  doShoot(player, power) {
    const dir = this.attackDir(player.team);
    const goalX = dir >= 0 ? PITCH.x + PITCH.width + 20 : PITCH.x - 20;
    const goalY = PITCH.y + PITCH.height / 2 + (Math.random() - 0.5) * 70;
    this.ball.kick(goalX - player.x, goalY - player.y, 520 + 420 * (power || 0.6), player.team);
    player.kickAnim = 0.3; this.sound.kick(0.9);
  }
  doTackle(player) {
    if (player.slideTimer > 0) return;
    player.slideTimer = 0.45; this.sound.tackle();
    const foe = this.ball.owner;
    if (foe && foe.team !== player.team && dist(player.x, player.y, foe.x, foe.y) < 34) {
      if (Math.random() < 0.72) { this.ball.owner = null; this.ball.kick(player.faceX, player.faceY, 180, player.team); }
    } else if (!this.ball.owner && dist(player.x, player.y, this.ball.x, this.ball.y) < 36) {
      this.ball.owner = player; this.pickControlled();
    }
  }
  onGoal(team) {
    this.ball.owner = null;
    this.score[team]++; this.lastScorer = team; this.phase = PHASE.GOAL; this.phaseTimer = 3.2;
    this.goalFlash = 1; this.sound.whistle(1); this.sound.cheer();
    const scorers = team === 'home' ? this.home : this.away;
    for (const p of scorers) p.celebrateTimer = 3.0;
    for (let i = 0; i < 130; i++) {
      this.confetti.push({
        x: PITCH.x + Math.random() * PITCH.width, y: PITCH.y - 20 - Math.random() * 120,
        vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 130,
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 9,
        color: ['#ff7a1a', '#ffd23f', '#0fb5a8', '#ffffff', '#ff4d6d'][i % 5], size: 5 + Math.random() * 6,
      });
    }
    this.events.push({ team, clock: this.clockText() });
  }
  updateConfetti(dt) {
    for (const c of this.confetti) { c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt; c.vy += 40 * dt; }
    this.confetti = this.confetti.filter((c) => c.y < PITCH.y + PITCH.height + 30);
  }
  step(dt, input) {
    this.updateConfetti(dt);
    if (this.goalFlash > 0) this.goalFlash = Math.max(0, this.goalFlash - dt * 0.5);
    if (this.phase === PHASE.TITLE || this.phase === PHASE.FULLTIME) {
      for (const p of this.all) { p.vx *= 0.8; p.vy *= 0.8; p.step(dt); }
      return;
    }
    if (this.phase === PHASE.KICKOFF || this.phase === PHASE.GOAL || this.phase === PHASE.HALFTIME) {
      this.phaseTimer -= dt;
      for (const p of this.all) {
        if (this.phase === PHASE.GOAL && p.celebrateTimer > 0) { p.y += Math.sin(performance.now() / 90 + p.id) * 0.7; }
        p.step(dt);
      }
      this.ball.step(dt);
      if (this.phaseTimer <= 0) {
        if (this.phase === PHASE.GOAL) this.kickoff(this.lastScorer === 'home' ? 'away' : 'home');
        else if (this.phase === PHASE.HALFTIME) { this.half = 2; this.clock = 0; this.kickoff('away'); this.sound.whistle(1); }
        else { this.phase = PHASE.PLAY; }
      }
      return;
    }
    // PLAY
    this.clock += dt;
    if (this.clock >= HALF_SECONDS) {
      if (this.half === 1) { this.phase = PHASE.HALFTIME; this.phaseTimer = 3.0; this.ball.owner = null; this.sound.whistle(2); }
      else { this.phase = PHASE.FULLTIME; this.ball.owner = null; this.sound.whistle(3); this.sound.cheer(); }
      return;
    }
    this.pickControlled();
    this.controlHuman(dt, input);
    const homeAction = runTeamAI('home', this.home.filter((p) => p !== this.controlled), this.away, this.ball, dt, this.attackDir('home'), 0.92);
    const awayAction = runTeamAI('away', this.away, this.home, this.ball, dt, this.attackDir('away'), 0.88);
    for (const act of [homeAction, awayAction]) {
      if (!act) continue;
      if (act.type === 'shoot' && this.ball.owner === act.player) this.doShoot(act.player, 0.55 + Math.random() * 0.3);
      else if (act.type === 'pass' && this.ball.owner === act.player) this.doPass(act.player);
      else if (act.type === 'tackle') this.doTackle(act.player);
    }
    // Goalkeeper save: keeper close to fast ball deflects it.
    for (const gk of this.all.filter((p) => p.role === 'GK')) {
      if (!this.ball.owner && this.ball.speed() > 260 && dist(gk.x, gk.y, this.ball.x, this.ball.y) < 26) {
        this.ball.kick(gk.faceX * 0.4 + (Math.random() - 0.5), -0.8, 380, gk.team);
        this.sound.kick(0.7);
      }
    }
    for (const p of this.all) p.step(dt);
    separatePlayers(this.all);
    const goal = this.ball.step(dt);
    this.tryPickup();
    if (goal === 'homeGoal') this.onGoal('home');
    else if (goal === 'awayGoal') this.onGoal('away');
    // Out of bounds at ends without goal: reset as goal kick via kickoff-lite (ball to keeper).
    if (!this.ball.owner && (this.ball.x <= PITCH.x + 9 || this.ball.x >= PITCH.x + PITCH.width - 9) && this.ball.speed() === 0) {
      const team = this.ball.x < PITCH.x + PITCH.width / 2 ? 'home' : 'away';
      const gk = (team === 'home' ? this.home : this.away)[0];
      this.ball.x = gk.x + this.attackDir(team) * 20; this.ball.y = gk.y; this.ball.owner = gk;
    }
  }
  controlHuman(dt, input) {
    const p = this.controlled; if (!p || !input) return;
    const axis = input.axis();
    const sprint = input.sprint();
    const speed = sprint ? 268 : 205;
    if (axis.active) {
      p.vx = axis.x * speed; p.vy = axis.y * speed;
      p.faceX = axis.x || p.faceX; p.faceY = axis.y;
      if (sprint) p.stamina = Math.max(0.25, p.stamina - dt * 0.25); else p.stamina = Math.min(1, p.stamina + dt * 0.1);
    } else {
      p.vx *= 0.5; p.vy *= 0.5;
      if (this.ball.owner && this.ball.owner.team !== 'home') p.moveToward(this.ball.x, this.ball.y, dt, 0);
      p.stamina = Math.min(1, p.stamina + dt * 0.12);
    }
    if (this.ball.owner === p) {
      if (input.passHeld() && input.wasPressed('j', 'z')) this.doPass(p);
      if (input.shootHeld()) { this.charging = true; this.charge = clamp(this.charge + dt * 1.4, 0, 1); }
      else if (this.charging) { this.doShoot(p, 0.35 + this.charge * 0.65); this.charging = false; this.charge = 0; }
    } else if (input.tackleHeld() && input.wasPressed('l', 'c')) {
      this.doTackle(p);
    }
    // Human chases loose ball automatically when close control target is owner-less: pickup handled globally.
  }
}
