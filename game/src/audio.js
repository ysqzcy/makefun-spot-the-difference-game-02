// Twin Tides — a tiny WebAudio synth. No audio files: every sound is
// oscillators and filtered noise, pitched like bubbles and harbour bells.

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem('twintides-muted') === '1';
    } catch { /* private mode: stay unmuted */ }
  }

  /** Browsers insist on a user gesture first; call from any input handler. */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.5;
    this.master.connect(this.ctx.destination);
  }

  toggleMute() {
    this.muted = !this.muted;
    try { localStorage.setItem('twintides-muted', this.muted ? '1' : '0'); } catch { /* ignore */ }
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, { type = 'sine', dur = 0.35, gain = 0.22, delay = 0, slide = null } = {}) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** A find: bubble-pop into a pentatonic chime that climbs with the streak. */
  find(streak) {
    const note = PENTATONIC[Math.min(streak, PENTATONIC.length - 1)];
    this.tone(note * 0.5, { type: 'sine', dur: 0.16, gain: 0.16, slide: note });
    this.tone(note, { type: 'triangle', dur: 0.5, gain: 0.24, delay: 0.05 });
    this.tone(note * 2, { type: 'sine', dur: 0.32, gain: 0.08, delay: 0.05 });
  }

  wrong() {
    this.tone(196, { type: 'sawtooth', dur: 0.22, gain: 0.07, slide: 147 });
    this.tone(98, { type: 'square', dur: 0.2, gain: 0.05, slide: 82 });
  }

  hint() {
    for (let i = 0; i < 3; i++) {
      this.tone(1567.98, { type: 'sine', dur: 0.4, gain: 0.07, delay: i * 0.13 });
      this.tone(2093, { type: 'sine', dur: 0.3, gain: 0.04, delay: i * 0.13 + 0.04 });
    }
  }

  click() {
    this.tone(740, { type: 'triangle', dur: 0.09, gain: 0.1, slide: 560 });
  }

  tick() {
    this.tone(1174.66, { type: 'sine', dur: 0.07, gain: 0.06 });
  }

  /** Level cleared: a little harbour-bell arpeggio. */
  fanfare(stars) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.tone(n, { type: 'triangle', dur: 0.65, gain: 0.2, delay: i * 0.13 });
      this.tone(n * 2, { type: 'sine', dur: 0.4, gain: 0.05, delay: i * 0.13 });
    });
    if (stars === 3) this.tone(1567.98, { type: 'triangle', dur: 0.9, gain: 0.18, delay: 0.56 });
  }

  splash() {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.35);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, t0);
    filter.frequency.exponentialRampToValueAtTime(300, t0 + 0.35);
    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.16, t0);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
    src.connect(filter).connect(env).connect(this.master);
    src.start(t0);
  }
}
