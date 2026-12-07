// Keyboard and mouse input for the human-controlled Senja player.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false };
    window.addEventListener('keydown', (e) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (!this.keys.has(k)) this.pressed.add(k);
      this.keys.add(k);
    });
    window.addEventListener('keyup', (e) => { this.keys.delete(e.key.toLowerCase()); });
    window.addEventListener('blur', () => { this.keys.clear(); });
    if (canvas) {
      canvas.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        this.mouse.x = (e.clientX - r.left) * (canvas.width / r.width);
        this.mouse.y = (e.clientY - r.top) * (canvas.height / r.height);
      });
      canvas.addEventListener('pointerdown', () => { this.mouse.down = true; this.pressed.add('mouse'); });
      window.addEventListener('pointerup', () => { this.mouse.down = false; });
    }
  }
  axis() {
    const k = this.keys;
    let x = 0; let y = 0;
    if (k.has('a') || k.has('arrowleft')) x -= 1;
    if (k.has('d') || k.has('arrowright')) x += 1;
    if (k.has('w') || k.has('arrowup')) y -= 1;
    if (k.has('s') || k.has('arrowdown')) y += 1;
    const len = Math.hypot(x, y) || 1;
    return { x: x / len, y: y / len, active: x !== 0 || y !== 0 };
  }
  sprint() { return this.keys.has('shift'); }
  passHeld() { return this.keys.has('j') || this.keys.has('z'); }
  shootHeld() { return this.keys.has('k') || this.keys.has('x'); }
  tackleHeld() { return this.keys.has('l') || this.keys.has('c'); }
  wasPressed(...names) {
    for (const n of names) if (this.pressed.has(n)) return true;
    return false;
  }
  endFrame() { this.pressed.clear(); }
}
