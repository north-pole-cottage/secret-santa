/* =========================================================================
   SANTA'S NORTH POLE COTTAGE — PROCEDURAL WEB AUDIO ENGINE
   Warm celesta chimes, cozy music box melody, hearth ambiance, zero MP3s.
   ========================================================================= */
(function () {
  const AudioEngine = {
    ctx: null,
    muted: false,
    musicOn: false,
    musicTimer: null,
    musicStep: 0,
    hearthGain: null,
    hearthNode: null,

    init() {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) this.ctx = new AC();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    },

    // Warm celesta / music-box note with soft overtone shimmer
    bellNote(freq, dur = 0.65, vol = 0.08, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;

      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const g2 = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(freq, now);
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(freq * 2, now);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      g2.gain.setValueAtTime(0.0001, now);
      g2.gain.linearRampToValueAtTime(vol * 0.22, now + 0.008);
      g2.gain.exponentialRampToValueAtTime(0.0001, now + dur * 0.45);

      osc1.connect(g);
      osc2.connect(g2);
      g2.connect(g);
      g.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + dur + 0.03);
      osc2.stop(now + dur + 0.03);
    },

    tone(freq, dur = 0.18, type = 'sine', vol = 0.09, delay = 0, slideTo = null) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    },

    noiseBurst(dur = 0.12, vol = 0.05, filterFreq = 1200, delay = 0) {
      if (this.muted) return;
      this.init();
      if (!this.ctx) return;
      const now = this.ctx.currentTime + delay;
      const len = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);

      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(filterFreq, now);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
    },

    chime() {
      this.bellNote(880, 0.35, 0.09, 0);
      this.bellNote(1318.5, 0.45, 0.08, 0.065);
    },
    sparkle() {
      [1046.5, 1318.5, 1567.98, 2093].forEach((f, i) => this.bellNote(f, 0.28, 0.055, i * 0.045));
    },
    pop() {
      this.tone(420, 0.075, 'sine', 0.1, 0, 680);
    },
    rotate() {
      this.tone(360, 0.06, 'triangle', 0.08, 0, 520);
    },
    bell(pitch = 1046.5) {
      this.bellNote(pitch, 0.55, 0.09, 0);
      this.bellNote(pitch * 1.5, 0.4, 0.04, 0.03);
    },
    splat() {
      this.noiseBurst(0.14, 0.09, 950);
      this.tone(240, 0.08, 'sine', 0.07, 0, 120);
    },
    whoosh() {
      this.noiseBurst(0.22, 0.06, 650);
    },
    crackle() {
      [0, 0.06, 0.13, 0.21, 0.28].forEach((d, i) => {
        this.noiseBurst(0.055, 0.055, 1600 + i * 320, d);
      });
      this.tone(140, 0.25, 'sine', 0.05, 0, 95);
    },
    rattle() {
      this.noiseBurst(0.05, 0.05, 2400, 0);
      this.noiseBurst(0.05, 0.05, 2900, 0.08);
      this.bellNote(1174.66, 0.25, 0.045, 0.12);
    },
    snowPuff() {
      this.noiseBurst(0.11, 0.045, 1800, 0);
      this.bellNote(1567.98, 0.18, 0.025, 0.02);
    },
    wrong() {
      this.tone(210, 0.16, 'triangle', 0.09, 0, 165);
      this.tone(160, 0.22, 'triangle', 0.08, 0.09, 128);
    },
    doorCreak() {
      this.tone(220, 0.22, 'triangle', 0.065, 0, 310);
      this.bellNote(587.33, 0.4, 0.06, 0.12);
      this.bellNote(880, 0.5, 0.06, 0.2);
    },
    hoot() {
      this.tone(430, 0.16, 'sine', 0.1, 0, 380);
      this.tone(340, 0.32, 'sine', 0.1, 0.2, 290);
    },
    hohoho() {
      this.tone(255, 0.14, 'triangle', 0.12, 0, 225);
      this.tone(240, 0.14, 'triangle', 0.12, 0.17, 210);
      this.tone(220, 0.24, 'triangle', 0.12, 0.34, 185);
    },
    meow() {
      this.tone(520, 0.14, 'triangle', 0.09, 0, 790);
      this.tone(790, 0.24, 'triangle', 0.08, 0.13, 440);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.bellNote(f, 0.5, 0.09, i * 0.085));
    },
    tierUp() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => this.bellNote(f, 0.65, 0.095, i * 0.075));
    },

    // Gentle Christmas Music Box arrangement (melody + warm bass accompaniment)
    // Inspired by classic winter carol cadences in C major
    MELODY: [
      [392.00, 196.00], [523.25, 261.63], [523.25, null], [587.33, null],
      [523.25, 261.63], [493.88, null], [440.00, 220.00], [440.00, null],
      [440.00, 220.00], [587.33, 293.66], [587.33, null], [659.25, null],
      [587.33, 293.66], [523.25, null], [493.88, 246.94], [392.00, null],
      [392.00, 196.00], [659.25, 261.63], [659.25, null], [698.46, null],
      [659.25, 261.63], [587.33, null], [523.25, 220.00], [440.00, null],
      [392.00, 196.00], [392.00, null], [440.00, 174.61], [587.33, 196.00],
      [493.88, 246.94], [523.25, 261.63], [null, null], [null, null]
    ],

    toggleMusic(forceState = null) {
      this.musicOn = forceState !== null ? forceState : !this.musicOn;
      if (this.musicOn) this.muted = false;
      clearInterval(this.musicTimer);
      if (this.musicOn) {
        this.init();
        this.playMusicTick();
        this.musicTimer = setInterval(() => this.playMusicTick(), 430);
      }
      return this.musicOn;
    },

    playMusicTick() {
      if (!this.musicOn || this.muted) return;
      const [mel, bass] = this.MELODY[this.musicStep % this.MELODY.length];
      if (mel) this.bellNote(mel, 0.72, 0.042, 0);
      if (bass) this.bellNote(bass, 0.9, 0.026, 0.01);
      this.musicStep++;
    }
  };

  window.Sound = AudioEngine;
})();
