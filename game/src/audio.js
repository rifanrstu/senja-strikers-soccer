// Procedural WebAudio sounds: whistle, kick thump, crowd cheer. No audio files.
export class SoundBank {
  constructor() { this.ctx = null; this.enabled = false; }
  unlock() {
    if (this.ctx) { this.enabled = true; return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC(); this.enabled = true;
    } catch { this.enabled = false; }
  }
  tone(freq, dur, type, gain, slideTo) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type || 'sine'; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || 0.08, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  noise(dur, gain, freq) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq || 900;
    const g = this.ctx.createGain(); g.gain.value = gain || 0.12;
    src.connect(filter); filter.connect(g); g.connect(this.ctx.destination);
    src.start(t);
  }
  whistle(times) {
    for (let i = 0; i < (times || 1); i++) {
      setTimeout(() => this.tone(2350, 0.28, 'square', 0.035, 2100), i * 340);
    }
  }
  kick(power) { this.noise(0.09, 0.10 + 0.12 * (power || 0.5), 320); this.tone(120, 0.10, 'sine', 0.10, 60); }
  cheer() { this.noise(1.4, 0.16, 1000); this.tone(523, 0.5, 'triangle', 0.04); this.tone(659, 0.6, 'triangle', 0.04); this.tone(784, 0.8, 'triangle', 0.05); }
  tackle() { this.noise(0.12, 0.08, 500); }
}
