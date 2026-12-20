/**
 * Procedural tactile audio via Web Audio. No sample files needed yet;
 * Phase 5 can swap any method for a recorded foley sample.
 */
class SoundManagerImpl {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private slide: { src: AudioBufferSourceNode; gain: GainNode } | null = null;
  muted = localStorage.getItem('cipher-paper:muted') === '1';

  private ensure(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.7;
      this.master.connect(this.ctx.destination);
      const len = this.ctx.sampleRate;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  setMuted(m: boolean) {
    this.muted = m;
    localStorage.setItem('cipher-paper:muted', m ? '1' : '0');
    if (m) this.slideEnd();
  }

  private noiseBurst(t: number, dur: number, type: BiquadFilterType, freq: number, q: number, vol: number) {
    const ctx = this.ctx!;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const f = ctx.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(this.master!);
    src.start(t, Math.random() * 0.5);
    src.stop(t + dur + 0.02);
  }

  private tone(t: number, f0: number, f1: number, dur: number, vol: number, type: OscillatorType = 'sine') {
    const ctx = this.ctx!;
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  /** Chalky tap on a keypad letter. */
  key() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.noiseBurst(t, 0.07, 'bandpass', 2600 + Math.random() * 600, 1.2, 0.35);
    this.tone(t, 210, 140, 0.06, 0.18);
  }

  /** Wooden click when a piece settles into place. */
  snap() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.tone(t, 950, 420, 0.05, 0.3, 'triangle');
    this.noiseBurst(t, 0.03, 'highpass', 3000, 0.7, 0.25);
  }

  /** Soft rising chime for a solved level. */
  chime() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(t + i * 0.09, f, f, 1.4, 0.16);
      this.tone(t + i * 0.09, f * 2, f * 2, 0.6, 0.04, 'triangle');
    });
  }

  /** Low papery thud for a wrong sequence. */
  error() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.tone(t, 120, 55, 0.28, 0.4);
    this.noiseBurst(t, 0.18, 'lowpass', 500, 0.8, 0.3);
  }

  /** A ringing glass / bell at a given pitch. */
  ping(freq: number, vol = 0.22) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.tone(t, freq, freq, 1.6, vol);
    this.tone(t, freq * 2.01, freq * 2.01, 0.7, vol * 0.25);
  }

  /** Short tick (metronome, clock). */
  tick(high = false) {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.tone(t, high ? 1800 : 1200, high ? 1500 : 900, 0.04, 0.2, 'square');
  }

  /** Soft pop (bubbles, balloons). */
  pop() {
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime;
    this.tone(t, 600, 1400, 0.06, 0.25);
    this.noiseBurst(t, 0.05, 'highpass', 2000, 0.7, 0.2);
  }

  /** Continuous paper-slide rustle while dragging; volume follows speed. */
  slideStart() {
    const ctx = this.ensure();
    if (!ctx || this.slide) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1400;
    f.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(f).connect(gain).connect(this.master!);
    src.start();
    this.slide = { src, gain };
  }

  slideSpeed(pxPerMs: number) {
    if (!this.slide || !this.ctx) return;
    const v = Math.min(0.22, pxPerMs * 0.12);
    this.slide.gain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.04);
  }

  slideEnd() {
    if (!this.slide || !this.ctx) return;
    const { src, gain } = this.slide;
    gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    src.stop(this.ctx.currentTime + 0.3);
    this.slide = null;
  }
}

export const Sound = new SoundManagerImpl();
