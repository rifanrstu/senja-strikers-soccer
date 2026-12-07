// Rendering: sunset beach stadium, striped pitch, waving crowd, players, HUD.
import { VIEW, PITCH, GOAL, HOME, AWAY, PLAYER_RADIUS, BALL_RADIUS } from './config.js';
// Deterministic crowd dots, generated once from a seeded generator.
function seededRandom(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const crowdRand = seededRandom(20261207);
export const CROWD = [];
const CROWD_COLORS = ['#ffd23f', '#ff7a1a', '#0fb5a8', '#f4f1de', '#e07a5f', '#81b29a', '#f2cc8f', '#e63946'];
for (let row = 0; row < 5; row++) for (let i = 0; i < 210; i++) {
  CROWD.push({ x: 30 + crowdRand() * (VIEW.width - 60), y: 22 + row * 13 + crowdRand() * 6, c: CROWD_COLORS[Math.floor(crowdRand() * CROWD_COLORS.length)], ph: crowdRand() * 6.28, top: true });
  CROWD.push({ x: 30 + crowdRand() * (VIEW.width - 60), y: VIEW.height - 58 + row * 11 + crowdRand() * 5, c: CROWD_COLORS[Math.floor(crowdRand() * CROWD_COLORS.length)], ph: crowdRand() * 6.28, top: false });
}
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function drawScene(ctx, match, time) {
  drawStadium(ctx, match, time);
  drawPitch(ctx);
  drawGoals(ctx);
  // Long sunset shadows first, then players sorted by y.
  const sorted = [...match.all].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawShadow(ctx, p.x, p.y);
  drawShadow(ctx, match.ball.x, match.ball.y, 0.5);
  for (const p of sorted) drawPlayer(ctx, p, match, time);
  drawBall(ctx, match.ball, time);
  drawConfetti(ctx, match.confetti);
  drawHUD(ctx, match, time);
  if (match.phase === 'title') drawTitle(ctx, match);
  if (match.phase === 'goal') drawGoalBanner(ctx, match);
  if (match.phase === 'halftime') drawCenterBanner(ctx, 'HALF TIME', `${HOME.short} ${match.score.home} — ${match.score.away} ${AWAY.short}  •  Second half coming up`);
  if (match.phase === 'fulltime') drawFullTime(ctx, match);
  if (match.phase === 'kickoff') drawCenterBanner(ctx, match.half === 1 ? 'KICK OFF' : 'SECOND HALF', 'Senja Strikers vs Arus United');
}
function drawStadium(ctx, match, time) {
  const sky = ctx.createLinearGradient(0, 0, VIEW.width, 0);
  sky.addColorStop(0, '#2b1055'); sky.addColorStop(0.55, '#7597de'); sky.addColorStop(0.78, '#ff9a3d'); sky.addColorStop(1, '#ffd23f');
  ctx.fillStyle = '#170d24'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.width, 86);
  // Setting sun disc on the right horizon.
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(1150, 62, 26, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(1150, 62, 19, 0, 6.29); ctx.fill();
  // Stands.
  ctx.fillStyle = '#241536'; ctx.fillRect(0, 78, VIEW.width, 34);
  ctx.fillStyle = '#1d2b1f'; ctx.fillRect(0, VIEW.height - 66, VIEW.width, 66);
  const waveBoost = match.goalFlash > 0 ? 3.2 : 1;
  for (const dot of CROWD) {
    const bounce = Math.sin(time * 2.4 + dot.ph) * 1.6 * waveBoost;
    ctx.fillStyle = dot.c; ctx.fillRect(dot.x, dot.y + bounce, 3.4, 3.4);
  }
  // Floodlights.
  for (const lx of [70, 1210]) {
    ctx.fillStyle = '#0d0d12'; ctx.fillRect(lx - 3, 84, 6, 30);
    const glow = ctx.createRadialGradient(lx, 82, 2, lx, 82, 44);
    glow.addColorStop(0, 'rgba(255,244,190,0.95)'); glow.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, 82, 44, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#fff7cc'; ctx.fillRect(lx - 10, 76, 20, 9);
  }
  // Ad boards with original slogans.
  ctx.fillStyle = '#101828'; ctx.fillRect(PITCH.x - 26, PITCH.y + PITCH.height + 8, PITCH.width + 52, 22);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 13px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('SENJA STRIKERS  •  LIGA PANTAI SENJA  •  ARUS UNITED  •  GOLDEN HOUR FOOTBALL', VIEW.width / 2, PITCH.y + PITCH.height + 24);
  ctx.textAlign = 'left';
}
function drawPitch(ctx) {
  // Sunset light wash across the grass from the right.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2e8b3a' : '#359846';
    const sx = PITCH.x + (PITCH.width / 12) * i;
    ctx.fillRect(sx, PITCH.y, PITCH.width / 12 + 1, PITCH.height);
  }
  const wash = ctx.createLinearGradient(PITCH.x, 0, PITCH.x + PITCH.width, 0);
  wash.addColorStop(0, 'rgba(40,10,80,0.20)'); wash.addColorStop(0.6, 'rgba(255,150,50,0.05)'); wash.addColorStop(1, 'rgba(255,170,40,0.28)');
  ctx.fillStyle = wash; ctx.fillRect(PITCH.x, PITCH.y, PITCH.width, PITCH.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.width, PITCH.height);
  ctx.beginPath(); ctx.moveTo(PITCH.x + PITCH.width / 2, PITCH.y); ctx.lineTo(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height); ctx.stroke();
  ctx.beginPath(); ctx.arc(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2, 68, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(PITCH.x + PITCH.width / 2, PITCH.y + PITCH.height / 2, 4, 0, 6.29); ctx.fill();
  // Boxes.
  for (const side of [0, 1]) {
    const bx = side === 0 ? PITCH.x : PITCH.x + PITCH.width - 150;
    ctx.strokeRect(bx, PITCH.y + PITCH.height / 2 - 118, 150, 236);
    const sx2 = side === 0 ? PITCH.x : PITCH.x + PITCH.width - 58;
    ctx.strokeRect(sx2, PITCH.y + PITCH.height / 2 - 58, 58, 116);
    const px = side === 0 ? PITCH.x + 104 : PITCH.x + PITCH.width - 104;
    ctx.beginPath(); ctx.arc(px, PITCH.y + PITCH.height / 2, 3.5, 0, 6.29); ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy, a0] of [[PITCH.x, PITCH.y, 0], [PITCH.x + PITCH.width, PITCH.y, 1.57], [PITCH.x + PITCH.width, PITCH.y + PITCH.height, 3.14], [PITCH.x, PITCH.y + PITCH.height, 4.71]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 14, a0, a0 + 1.57); ctx.stroke();
  }
}
function drawGoals(ctx) {
  const gy = PITCH.y + PITCH.height / 2 - GOAL.height / 2;
  for (const side of [0, 1]) {
    const gx = side === 0 ? PITCH.x - GOAL.depth : PITCH.x + PITCH.width;
    ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fillRect(gx, gy, GOAL.depth, GOAL.height);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.strokeRect(gx, gy, GOAL.depth, GOAL.height);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1;
    for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(gx, gy + i * GOAL.height / 5); ctx.lineTo(gx + GOAL.depth, gy + i * GOAL.height / 5); ctx.stroke(); }
  }
}
function drawShadow(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(30,10,0,0.30)';
  ctx.beginPath(); ctx.ellipse(x + 16 * (scale || 1), y + 10, 15 * (scale || 1), 5.5, -0.25, 0, 6.29); ctx.fill();
}
function drawPlayer(ctx, p, match, time) {
  const conf = p.team === 'home' ? HOME : AWAY;
  const isControlled = match.controlled === p && match.phase === 'play';
  const bounce = p.celebrateTimer > 0 ? Math.abs(Math.sin(time * 9 + p.id)) * 7 : 0;
  const runBob = Math.hypot(p.vx, p.vy) > 30 ? Math.sin(time * 14 + p.id * 2) * 2 : 0;
  const y = p.y - bounce + runBob * 0.3;
  if (isControlled) {
    ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 13, 19, 7, 0, 0, 6.29); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath();
    ctx.moveTo(p.x - 6, p.y - 30); ctx.lineTo(p.x + 6, p.y - 30); ctx.lineTo(p.x, p.y - 22); ctx.closePath(); ctx.fill();
  }
  if (p.slideTimer > 0) {
    ctx.fillStyle = conf.shorts; ctx.fillRect(p.x - 13, y + 2, 26, 9);
    ctx.fillStyle = conf.kit; ctx.beginPath(); ctx.arc(p.x + 10, y + 4, 9, 0, 6.29); ctx.fill();
    ctx.fillStyle = p.skin; ctx.beginPath(); ctx.arc(p.x + 19, y + 2, 6, 0, 6.29); ctx.fill();
    return;
  }
  // Legs.
  ctx.strokeStyle = '#20242c'; ctx.lineWidth = 4.5;
  const legSwing = Math.hypot(p.vx, p.vy) > 30 ? Math.sin(time * 14 + p.id * 2) * 6 : 2;
  ctx.beginPath(); ctx.moveTo(p.x - 4, y + 6); ctx.lineTo(p.x - 4 + legSwing * 0.5, y + 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x + 4, y + 6); ctx.lineTo(p.x + 4 - legSwing * 0.5, y + 14); ctx.stroke();
  if (p.kickAnim > 0) { ctx.beginPath(); ctx.moveTo(p.x + 4, y + 6); ctx.lineTo(p.x + 13, y + 10); ctx.stroke(); }
  // Body kit.
  ctx.fillStyle = conf.kit; rr(ctx, p.x - 10, y - 9, 20, 17, 6); ctx.fill();
  ctx.fillStyle = conf.kitDark; ctx.fillRect(p.x - 10, y + 2, 20, 3);
  ctx.fillStyle = conf.shorts; ctx.fillRect(p.x - 8, y + 7, 16, 5);
  // Head.
  ctx.fillStyle = p.skin; ctx.beginPath(); ctx.arc(p.x, y - 15, 7, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#191008'; ctx.beginPath(); ctx.arc(p.x, y - 18.5, 6.6, 3.3, 6.1); ctx.fill();
  // Number.
  ctx.fillStyle = p.team === 'home' ? '#5b2400' : '#eafffc'; ctx.font = 'bold 9px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(String(p.number), p.x, y + 3); ctx.textAlign = 'left';
  if (p.role === 'GK') { ctx.fillStyle = '#ffd23f'; ctx.fillRect(p.x - 10, y - 9, 20, 4); }
}
function drawBall(ctx, ball, time) {
  const h = ball.owner ? 0 : Math.min(10, ball.speed() / 60);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ball.x, ball.y - h, BALL_RADIUS, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = '#222';
  const rot = time * 4 + ball.x * 0.02;
  for (let i = 0; i < 3; i++) {
    const a = rot + i * 2.1;
    ctx.beginPath(); ctx.arc(ball.x + Math.cos(a) * 4.4, ball.y - h + Math.sin(a) * 4.4, 2.1, 0, 6.29); ctx.fill();
  }
}
function drawConfetti(ctx, confetti) {
  for (const c of confetti) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    ctx.fillStyle = c.color; ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    ctx.restore();
  }
}
export function drawScoreboard(ctx, match) {
  const w = 430; const x = (VIEW.width - w) / 2; const y = 84;
  ctx.fillStyle = 'rgba(8,8,18,0.88)'; rr(ctx, x, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.4; rr(ctx, x, y, w, 30, 8); ctx.stroke();
  ctx.font = 'bold 16px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = HOME.kit; ctx.fillText(HOME.short, x + 58, y + 21);
  ctx.fillStyle = '#fff'; ctx.fillText(`${match.score.home}  —  ${match.score.away}`, x + w / 2 - 28, y + 21);
  ctx.fillStyle = AWAY.kit; ctx.fillText(AWAY.short, x + w - 118, y + 21);
  ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 15px ui-monospace, monospace';
  ctx.fillText(match.clockText(), x + w - 52, y + 21);
  ctx.fillStyle = '#cfd6e4'; ctx.font = '11px system-ui, sans-serif';
  ctx.fillText(match.half === 1 ? '1ST' : '2ND', x + w / 2 + 44, y + 20);
  ctx.textAlign = 'left';
}
function drawHUD(ctx, match, time) {
  drawScoreboard(ctx, match);
  if (match.phase === 'play') {
    ctx.fillStyle = 'rgba(8,8,18,0.72)'; rr(ctx, 18, 122, 252, 54, 8); ctx.fill();
    ctx.fillStyle = '#f4f1de'; ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('WASD / Arrows move • Shift sprint', 28, 141);
    ctx.fillText('J pass • hold K shoot • L tackle', 28, 160);
    if (match.charging || match.charge > 0) {
      ctx.fillStyle = '#331d00'; ctx.fillRect(28, 182, 180, 10);
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(28, 182, 180 * match.charge, 10);
      ctx.fillStyle = '#fff'; ctx.font = '11px system-ui, sans-serif'; ctx.fillText('SHOT POWER', 28, 178 - 14);
    }
    const c = match.controlled;
    if (c) {
      ctx.fillStyle = 'rgba(8,8,18,0.72)'; rr(ctx, VIEW.width - 190, 122, 172, 26, 8); ctx.fill();
      ctx.fillStyle = '#ffd23f'; ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.fillText(`YOU: #${c.number} ${c.role}  STA ${Math.round(c.stamina * 100)}%`, VIEW.width - 178, 139);
    }
  }
}
function drawTitle(ctx, match) {
  ctx.fillStyle = 'rgba(10,4,20,0.45)'; ctx.fillRect(PITCH.x, PITCH.y, PITCH.width, PITCH.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 64px system-ui, sans-serif';
  ctx.fillText('SENJA STRIKERS', VIEW.width / 2, 330);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 25px system-ui, sans-serif';
  ctx.fillText('Liga Pantai Senja — Golden Hour 6 v 6', VIEW.width / 2, 372);
  ctx.font = '17px system-ui, sans-serif'; ctx.fillStyle = '#ffe9c9';
  ctx.fillText('Senja Strikers (orange) vs Arus United (teal) • Two halves of 90 seconds', VIEW.width / 2, 412);
  ctx.fillText('WASD / Arrows move • Shift sprint • J pass • hold K to charge a shot • L slide tackle', VIEW.width / 2, 442);
  ctx.fillStyle = '#ff7a1a'; rr(ctx, VIEW.width / 2 - 120, 472, 240, 48, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 21px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY', VIEW.width / 2, 503);
  ctx.textAlign = 'left';
}
function drawGoalBanner(ctx, match) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,4,20,0.30)'; ctx.fillRect(PITCH.x, 300, PITCH.width, 130);
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 84px system-ui, sans-serif';
  ctx.fillText('GOOOL!', VIEW.width / 2, 372);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px system-ui, sans-serif';
  const scorer = match.lastScorer === 'home' ? HOME.name : AWAY.name;
  ctx.fillText(`${scorer} score!   ${HOME.short} ${match.score.home} — ${match.score.away} ${AWAY.short}`, VIEW.width / 2, 408);
  ctx.textAlign = 'left';
}
function drawCenterBanner(ctx, big, small) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(10,4,20,0.55)'; rr(ctx, VIEW.width / 2 - 240, 308, 480, 104, 14); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 42px system-ui, sans-serif'; ctx.fillText(big, VIEW.width / 2, 356);
  ctx.fillStyle = '#fff'; ctx.font = '16px system-ui, sans-serif'; ctx.fillText(small, VIEW.width / 2, 386);
  ctx.textAlign = 'left';
}
function drawFullTime(ctx, match) {
  ctx.fillStyle = 'rgba(10,4,20,0.62)'; ctx.fillRect(PITCH.x, PITCH.y, PITCH.width, PITCH.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23f'; ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillText('FULL TIME', VIEW.width / 2, 300);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(`${HOME.name}  ${match.score.home} — ${match.score.away}  ${AWAY.name}`, VIEW.width / 2, 356);
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#ffe9c9';
  const result = match.score.home > match.score.away ? 'Senja Strikers win at the beach!' : match.score.home < match.score.away ? 'Arus United take the sunset spoils.' : 'Honours shared under the floodlights.';
  ctx.fillText(result, VIEW.width / 2, 396);
  if (match.events.length) {
    ctx.font = '15px system-ui, sans-serif'; ctx.fillStyle = '#cfd6e4';
    ctx.fillText('Goals: ' + match.events.map((e) => `${e.team === 'home' ? HOME.short : AWAY.short} ${e.clock}`).join('  •  '), VIEW.width / 2, 428);
  }
  ctx.fillStyle = '#ff7a1a'; rr(ctx, VIEW.width / 2 - 175, 462, 350, 46, 12); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('PRESS ENTER — PLAY AGAIN', VIEW.width / 2, 492);
  ctx.textAlign = 'left';
}
