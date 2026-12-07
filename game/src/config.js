// Senja Strikers — shared constants for the pitch, match and teams.
export const VIEW = { width: 1280, height: 720 };
export const PITCH = { x: 92, y: 118, width: 1096, height: 516 };
export const GOAL = { width: 14, height: 128, depth: 34 };
export const HALF_SECONDS = 90;
export const PLAYER_RADIUS = 13;
export const BALL_RADIUS = 8;
export const HOME = {
  name: 'SENJA STRIKERS', short: 'SEN', kit: '#ff7a1a', kitDark: '#c24e00',
  shorts: '#fff3e0', skin: ['#8d5524', '#c68642', '#e0ac69', '#f1c27d', '#6b4423', '#a9713a'],
};
export const AWAY = {
  name: 'ARUS UNITED', short: 'ARU', kit: '#0fb5a8', kitDark: '#067a72',
  shorts: '#07332f', skin: ['#f1c27d', '#8d5524', '#e0ac69', '#c68642', '#a9713a', '#5c3a1e'],
};
// Formation slots as fractions of pitch width / height, team attacking right.
export const FORMATION = [
  { role: 'GK', x: 0.035, y: 0.50 },
  { role: 'DF', x: 0.22, y: 0.28 },
  { role: 'DF', x: 0.22, y: 0.72 },
  { role: 'MF', x: 0.42, y: 0.50 },
  { role: 'FW', x: 0.60, y: 0.32 },
  { role: 'FW', x: 0.60, y: 0.68 },
];
export function pitchToXY(fx, fy) {
  return { x: PITCH.x + fx * PITCH.width, y: PITCH.y + fy * PITCH.height };
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function dist(ax, ay, bx, by) { const dx = ax - bx; const dy = ay - by; return Math.hypot(dx, dy); }
export function lerp(a, b, t) { return a + (b - a) * t; }
