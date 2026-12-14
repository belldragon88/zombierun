class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;
    this.distCurve = null;

    this.muted = false;
    this.lastFlameAt = 0;
    this.lastGrowlAt = 0;
    this.lastImpactAt = 0;
    this.lastKillAt = 0;

    // BGM Sequencer state (Doom 2 "Running from Evil" inspired E-minor groove)
    this.bgmPlaying = false;
    this.bgmPaused = false;
    this.bgmMode = 'normal'; // 'normal' | 'boss' | 'nuke'
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.nextNoteTime = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this._setupBuses();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _setupBuses() {
    const ctx = this.ctx;
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-14, ctx.currentTime);
    compressor.knee.setValueAtTime(16, ctx.currentTime);
    compressor.ratio.setValueAtTime(6, ctx.currentTime);
    compressor.attack.setValueAtTime(0.003, ctx.currentTime);
    compressor.release.setValueAtTime(0.18, ctx.currentTime);

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.muted ? 0 : 0.9, ctx.currentTime);

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0.36, ctx.currentTime);

    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.setValueAtTime(0.88, ctx.currentTime);

    this.bgmGain.connect(compressor);
    this.sfxGain.connect(compressor);
    compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);

    // Pre-generate 2s white noise buffer for zero-allocation SFX
    const length = ctx.sampleRate * 2;
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Pre-generate soft/hard clipping curve for distorted guitar & punchy guns
    const samples = 256;
    this.distCurve = new Float32Array(samples);
    const k = 28;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      this.distCurve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 0.9, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  // ==================== BGM SEQUENCER (DOOM 2 VARIATION) ====================
  startBgm(mode = 'normal') {
    this.init();
    this.bgmMode = mode;
    this.bgmPaused = false;
    if (!this.ctx) return;

    if (this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.bgmStep = 0;
    this.nextNoteTime = this.ctx.currentTime + 0.05;

    this.bgmTimer = setInterval(() => {
      this._scheduleBgm();
    }, 25);
  }

  stopBgm() {
    this.bgmPlaying = false;
    this.bgmPaused = false;
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  setBgmPaused(paused) {
    this.bgmPaused = !!paused;
    if (!this.bgmPaused && this.ctx && this.bgmPlaying) {
      this.nextNoteTime = Math.max(this.nextNoteTime, this.ctx.currentTime + 0.05);
    }
  }

  setBgmMode(mode) {
    this.bgmMode = mode || 'normal';
  }

  _scheduleBgm() {
    if (!this.bgmPlaying || this.bgmPaused || !this.ctx || this.muted) {
      if (this.ctx && this.bgmPlaying) {
        this.nextNoteTime = this.ctx.currentTime + 0.05;
      }
      return;
    }

    const bpm = this.bgmMode === 'boss' ? 212 : this.bgmMode === 'nuke' ? 114 : 192;
    const stepDur = 60 / bpm / 4; // 16th note duration
    const lookAhead = 0.12;

    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      this._playBgmStep(this.bgmStep, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.bgmStep = (this.bgmStep + 1) % 128;
    }
  }

  _playBgmStep(step, t, stepDur) {
    // 128-step (8-bar) high-octane Doom 1 E1M1 ("At Doom's Gate") thrash metal variation
    const E2 = 82.41, G2 = 98.00, A2 = 110.00, Bb2 = 116.54, B2 = 123.47, C3 = 130.81, D3 = 146.83, Eb3 = 155.56, E3 = 164.81;
    const F3 = 174.61, G3 = 196.00, A3 = 220.00, Bb3 = 233.08, B3 = 246.94, C4 = 261.63, D4 = 293.66, E4 = 329.63;

    const bar = Math.floor(step / 16); // 0..7
    const s = step % 16;

    if (this.bgmMode === 'nuke') {
      if (s === 0) {
        const padFreq = bar % 2 === 0 ? E2 : G2;
        this._bgmSynthNote(padFreq, t, stepDur * 14, 'triangle', 0.24, 340);
      }
      if (s === 8 && bar % 2 === 1) {
        this._bgmSynthNote(E4, t, stepDur * 6, 'sine', 0.08, 900);
      }
      return;
    }

    // --- 1. AGGRESSIVE THRASH DRUMS ---
    const isBoss = this.bgmMode === 'boss';
    // Crash cymbal on bar 0, 2, 4, 6
    if (s === 0 && bar % 2 === 0) {
      this._bgmCrash(t, 0.2);
    }
    // Relentless double-kick thrash pattern
    const kickHit = s === 0 || s === 1 || s === 4 || s === 6 || s === 8 || s === 10 || s === 12 || s === 14 || (isBoss && s % 2 === 1);
    if (kickHit) this._bgmKick(t, isBoss ? 0.56 : 0.48);

    // Punchy thrash snare on 4 & 12 + fast snare roll on bar 3 & 7
    if (s === 4 || s === 12 || (bar % 4 === 3 && (s === 13 || s === 14 || s === 15))) {
      this._bgmSnare(t, s >= 13 ? 0.28 : 0.42);
    }

    // Driving 16th/8th hi-hat
    if (s % 2 === 0 || isBoss || bar >= 4) {
      this._bgmHat(t, s % 4 === 2 ? 0.14 : 0.085);
    }

    // --- 2. AT DOOM'S GATE RIFF (HEAVY DISTORTED POWER CHORDS + CHUGGING PEDAL) ---
    let riffNote = 0;
    let riffDur = stepDur * 1.15;
    let isAccent = false;

    if (bar === 4 || bar === 5) {
      const bRiff = {
        0: A2, 1: A2, 2: A3,
        4: A2, 5: A2, 6: G3,
        8: A2, 9: A2, 10: F3,
        12: A2, 13: A2, 14: Eb3,
        15: bar === 4 ? E3 : F3,
      };
      riffNote = bRiff[s] || 0;
      isAccent = s === 2 || s === 6 || s === 10 || s === 14 || s === 15;
      if (bar === 5 && s === 14) riffDur = stepDur * 2.1;
    } else if (bar === 7) {
      const turn = { 0: B2, 2: B2, 3: D3, 4: Bb2, 6: A2, 8: G2, 10: E2, 12: G2, 14: B2, 15: D3 };
      riffNote = turn[s] || 0;
      isAccent = true;
      riffDur = stepDur * 1.35;
    } else {
      const mainRiff = {
        0: E2, 1: E2, 2: E3,
        4: E2, 5: E2, 6: D3,
        8: E2, 9: E2, 10: C3,
        12: E2, 13: E2, 14: Bb2,
        15: (bar % 2 === 0) ? B2 : C3,
      };
      riffNote = mainRiff[s] || 0;
      isAccent = s === 2 || s === 6 || s === 10 || s === 14 || s === 15;
      if (bar % 2 === 1 && s === 14) riffDur = stepDur * 1.9;
    }

    if (riffNote > 0) {
      this._bgmBass(riffNote, t, riffDur, isAccent ? 0.44 : 0.34);
      // Power-chord wall (root + fifth)
      this._bgmGuitar(riffNote * (isAccent ? 1 : 2), t, riffDur * 0.95, isAccent ? 0.26 : 0.17);
      if (isAccent) {
        this._bgmGuitar(riffNote * 1.498, t, riffDur * 0.9, 0.19); // Power chord 5th!
      }
    }

    // --- 3. SCREAMING OCTAVE LEAD (bars 1, 2, 3, 5, 6, 7) ---
    if (bar === 1 || bar === 2 || bar === 3 || bar === 6) {
      const leadMap = { 2: E4, 6: D4, 10: C4, 14: Bb3, 15: (bar % 2 === 0) ? B3 : C4 };
      const lead = leadMap[s] || 0;
      if (lead > 0) {
        this._bgmLead(lead, t, stepDur * 1.9, isBoss ? 0.21 : 0.16);
      }
    } else if (bar === 5) {
      const leadB = { 2: A3, 6: G3, 10: F3, 14: Eb3, 15: F3 };
      const lead = leadB[s] || 0;
      if (lead > 0) {
        this._bgmLead(lead * 2, t, stepDur * 1.8, isBoss ? 0.19 : 0.15);
      }
    } else if (bar === 7) {
      const leadTurn = { 0: B3, 4: Bb3, 6: A3, 8: G3, 12: E4 };
      const lead = leadTurn[s] || 0;
      if (lead > 0) {
        this._bgmLead(lead, t, stepDur * 2.2, 0.18);
      }
    }
  }

  _bgmCrash(t, gainVal) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3400, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.44);
  }

  _bgmKick(t, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.085);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  _bgmSnare(t, gainVal) {
    const ctx = this.ctx;
    // Noise snap
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, t);
    bp.Q.setValueAtTime(0.9, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gainVal, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.14);

    // Body thump
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, t);
    osc.frequency.exponentialRampToValueAtTime(95, t + 0.06);
    og.gain.setValueAtTime(gainVal * 0.7, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    osc.connect(og);
    og.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.09);
  }

  _bgmHat(t, gainVal) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.05);
  }

  _bgmBass(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(750, t);
    lp.frequency.exponentialRampToValueAtTime(220, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _bgmGuitar(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    const shaper = ctx.createWaveShaper();
    shaper.curve = this.distCurve;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1150, t);
    bp.Q.setValueAtTime(1.1, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(shaper);
    shaper.connect(bp);
    bp.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _bgmLead(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc1.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 1.006, t);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2600, t);
    lp.frequency.exponentialRampToValueAtTime(900, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc1.connect(lp);
    osc2.connect(lp);
    lp.connect(g);
    g.connect(this.bgmGain);
    osc1.start(t);
    osc2.start(t);
    osc1.stop(t + dur + 0.02);
    osc2.stop(t + dur + 0.02);
  }

  _bgmSynthNote(freq, t, dur, type, gainVal, cutoff) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(cutoff, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // ==================== LOW-LEVEL SFX HELPERS ====================
  _playNoiseBurst({ delay = 0, duration = 0.15, filterType = 'lowpass', filterFreq = 1000, filterEndFreq = null, q = 1, gain = 0.12, distort = false }) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    if (filterEndFreq !== null) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, filterEndFreq), now + duration);
    }
    filter.Q.setValueAtTime(q, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    if (distort && this.distCurve) {
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.distCurve;
      src.connect(filter);
      filter.connect(shaper);
      shaper.connect(g);
    } else {
      src.connect(filter);
      filter.connect(g);
    }
    g.connect(this.sfxGain || this.ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  playTone({ delay = 0, freq = 440, endFreq = 220, duration = 0.1, type = 'square', gain = 0.08 }) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(g);
    g.connect(this.sfxGain || this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.01);
  }

  // ==================== REALISTIC GUNSHOTS & WEAPONS ====================
  playShoot(weaponId) {
    if (this.muted || !this.ctx) return;
    const pitchJitter = 0.94 + Math.random() * 0.12;

    if (weaponId === 'pistol') {
      // Crisp 9mm pistol crack + sub punch + slide click
      this._playNoiseBurst({ duration: 0.065, filterType: 'bandpass', filterFreq: 1900 * pitchJitter, filterEndFreq: 650, q: 0.9, gain: 0.14, distort: true });
      this.playTone({ freq: 290 * pitchJitter, endFreq: 72, duration: 0.06, type: 'triangle', gain: 0.11 });
      this._playNoiseBurst({ delay: 0.015, duration: 0.025, filterType: 'highpass', filterFreq: 3600, gain: 0.05 });
    } else if (weaponId === 'machinegun') {
      // Punchy assault rifle bark
      this._playNoiseBurst({ duration: 0.06, filterType: 'bandpass', filterFreq: 1650 * pitchJitter, filterEndFreq: 520, q: 0.85, gain: 0.11, distort: true });
      this.playTone({ freq: 230 * pitchJitter, endFreq: 58, duration: 0.055, type: 'sawtooth', gain: 0.075 });
      this._playNoiseBurst({ delay: 0.01, duration: 0.02, filterType: 'highpass', filterFreq: 4200, gain: 0.04 });
    } else if (weaponId === 'gatling') {
      // Ferocious high-RPM rotary cannon bark
      this._playNoiseBurst({ duration: 0.055, filterType: 'bandpass', filterFreq: 2100 * pitchJitter, filterEndFreq: 680, q: 0.7, gain: 0.1, distort: true });
      this.playTone({ freq: 195 * pitchJitter, endFreq: 52, duration: 0.048, type: 'sawtooth', gain: 0.08 });
    } else if (weaponId === 'shotgun' || weaponId === 'double_shotgun') {
      // Heavy 12-gauge boom + pump action clack
      const fireShot = (d) => {
        this._playNoiseBurst({ delay: d, duration: 0.22, filterType: 'lowpass', filterFreq: 2800 * pitchJitter, filterEndFreq: 380, gain: 0.24, distort: true });
        this._playNoiseBurst({ delay: d, duration: 0.09, filterType: 'bandpass', filterFreq: 1400, q: 0.8, gain: 0.16 });
        this.playTone({ delay: d, freq: 155 * pitchJitter, endFreq: 36, duration: 0.16, type: 'triangle', gain: 0.2 });
      };
      fireShot(0);
      if (weaponId === 'double_shotgun') {
        fireShot(0.055);
      }
      // Mechanical shell/pump clack
      this._playNoiseBurst({ delay: weaponId === 'double_shotgun' ? 0.2 : 0.15, duration: 0.035, filterType: 'bandpass', filterFreq: 3200, q: 2.5, gain: 0.06 });
    } else if (weaponId === 'plasma') {
      // Classic Doom 2 energetic plasma pulse + electric sizzle
      this.playTone({ freq: 1150 * pitchJitter, endFreq: 240, duration: 0.095, type: 'sawtooth', gain: 0.085 });
      this.playTone({ freq: 580 * pitchJitter, endFreq: 140, duration: 0.095, type: 'sine', gain: 0.09 });
      this._playNoiseBurst({ duration: 0.05, filterType: 'highpass', filterFreq: 2800, gain: 0.05 });
    } else if (weaponId === 'rocket') {
      // RPG ignition thump + pressurized rocket whoosh
      this.playTone({ freq: 145, endFreq: 42, duration: 0.18, type: 'triangle', gain: 0.18 });
      this._playNoiseBurst({ duration: 0.26, filterType: 'bandpass', filterFreq: 480, filterEndFreq: 1150, q: 1.2, gain: 0.18, distort: true });
    } else if (weaponId === 'railgun') {
      // Supersonic electromagnetic rail snap + metallic ring
      this._playNoiseBurst({ duration: 0.12, filterType: 'highpass', filterFreq: 1600, gain: 0.18, distort: true });
      this.playTone({ freq: 1850, endFreq: 160, duration: 0.2, type: 'sawtooth', gain: 0.13 });
      this.playTone({ freq: 340, endFreq: 75, duration: 0.22, type: 'triangle', gain: 0.14 });
    } else if (weaponId === 'flamethrower') {
      const now = performance.now();
      if (now - this.lastFlameAt > 95) {
        this.lastFlameAt = now;
        this._playNoiseBurst({ duration: 0.14, filterType: 'bandpass', filterFreq: 420 * pitchJitter, filterEndFreq: 860, q: 0.9, gain: 0.1 });
        this._playNoiseBurst({ duration: 0.08, filterType: 'highpass', filterFreq: 2200, gain: 0.035 });
      }
    }
  }

  playCannon() {
    if (this.muted || !this.ctx) return;
    // Tank main gun boom + breech clank
    this._playNoiseBurst({ duration: 0.36, filterType: 'lowpass', filterFreq: 1800, filterEndFreq: 220, gain: 0.28, distort: true });
    this.playTone({ freq: 120, endFreq: 28, duration: 0.28, type: 'triangle', gain: 0.24 });
    this._playNoiseBurst({ delay: 0.18, duration: 0.05, filterType: 'bandpass', filterFreq: 2400, q: 3, gain: 0.07 });
  }

  playExplosion(isNuke = false) {
    if (this.muted || !this.ctx) return;
    if (isNuke) {
      this._playNoiseBurst({ duration: 1.35, filterType: 'lowpass', filterFreq: 1400, filterEndFreq: 140, gain: 0.36, distort: true });
      this.playTone({ freq: 95, endFreq: 22, duration: 1.25, type: 'sawtooth', gain: 0.26 });
      this.playTone({ delay: 0.25, freq: 620, endFreq: 280, duration: 0.65, type: 'sine', gain: 0.08 });
    } else {
      this._playNoiseBurst({ duration: 0.45, filterType: 'lowpass', filterFreq: 2200, filterEndFreq: 200, gain: 0.26, distort: true });
      this.playTone({ freq: 150, endFreq: 30, duration: 0.38, type: 'triangle', gain: 0.22 });
    }
  }

  // ==================== ZOMBIE & CREATURE SFX ====================
  playZombieGrowl(kind = 'normal') {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    const minInterval = kind === 'boss' ? 900 : 1700;
    if (nowMs - this.lastGrowlAt < minInterval) return;
    this.lastGrowlAt = nowMs;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const isBoss = kind === 'boss';
    const isBrute = kind === 'brute';
    const isRunner = kind === 'runner';

    const dur = isBoss ? 0.85 : isBrute ? 0.55 : 0.42;
    const baseFreq = isBoss ? 54 : isBrute ? 74 : isRunner ? 128 : 92 + (Math.random() * 18 - 9);
    const formantFreq = isBoss ? 290 : isBrute ? 370 : isRunner ? 640 : 460;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.linearRampToValueAtTime(baseFreq * 1.18, t + dur * 0.28);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, t + dur);

    // Subtle guttural vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.setValueAtTime(isRunner ? 28 : 19, t);
    lfoGain.gain.setValueAtTime(isBoss ? 8 : 12, t);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(formantFreq, t);
    formant.Q.setValueAtTime(4.2, t);

    const g = ctx.createGain();
    const peak = isBoss ? 0.22 : isBrute ? 0.14 : 0.095;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(formant);
    formant.connect(g);
    g.connect(this.sfxGain || ctx.destination);

    osc.start(t);
    lfo.start(t);
    osc.stop(t + dur + 0.02);
    lfo.stop(t + dur + 0.02);

    // Breathy rasp layer
    this._playNoiseBurst({ duration: dur * 0.85, filterType: 'bandpass', filterFreq: formantFreq * 1.4, q: 2.2, gain: peak * 0.45 });
  }

  playBulletImpact() {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastImpactAt < 55) return;
    this.lastImpactAt = nowMs;
    this._playNoiseBurst({ duration: 0.035, filterType: 'lowpass', filterFreq: 950, gain: 0.05 });
    this.playTone({ freq: 140, endFreq: 60, duration: 0.035, type: 'sine', gain: 0.045 });
  }

  playKill(kind = 'normal') {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastKillAt < 45) return;
    this.lastKillAt = nowMs;
    const freq = kind === 'brute' ? 160 : kind === 'runner' ? 290 : 220;
    this._playNoiseBurst({ duration: 0.075, filterType: 'bandpass', filterFreq: 750, q: 1.5, gain: 0.065 });
    this.playTone({ freq, endFreq: 68, duration: 0.07, type: 'triangle', gain: 0.055 });
  }

  // ==================== VEHICLE, HELI, PICKUP, UI & BOSS SFX ====================
  playHelicopter(isArrival = true) {
    if (this.muted || !this.ctx) return;
    // Rhythmic Chinook dual-rotor chop (6 pulses)
    const count = 6;
    for (let i = 0; i < count; i++) {
      const delay = i * 0.085;
      const env = isArrival ? 0.06 + i * 0.015 : 0.14 - i * 0.016;
      this._playNoiseBurst({ delay, duration: 0.065, filterType: 'lowpass', filterFreq: 420, gain: Math.max(0.03, env) });
      this.playTone({ delay, freq: 88, endFreq: 52, duration: 0.055, type: 'sine', gain: Math.max(0.02, env * 0.6) });
    }
  }

  playPickup(kind) {
    if (this.muted || !this.ctx) return;
    if (kind === 'vehicle') {
      // Engine ignition rev
      this.playTone({ freq: 140, endFreq: 340, duration: 0.16, type: 'sawtooth', gain: 0.09 });
      this.playTone({ delay: 0.09, freq: 440, endFreq: 660, duration: 0.12, type: 'triangle', gain: 0.09 });
    } else if (kind === 'weapon') {
      // Crisp metallic gun cock/reload clack + chime
      this._playNoiseBurst({ duration: 0.035, filterType: 'bandpass', filterFreq: 3200, q: 3, gain: 0.08 });
      this.playTone({ delay: 0.04, freq: 540, endFreq: 860, duration: 0.11, type: 'triangle', gain: 0.09 });
    } else {
      this.playTone({ freq: 520, endFreq: 920, duration: 0.13, type: 'sine', gain: 0.095 });
    }
  }

  playHit() {
    if (this.muted || !this.ctx) return;
    this._playNoiseBurst({ duration: 0.12, filterType: 'lowpass', filterFreq: 900, gain: 0.16, distort: true });
    this.playTone({ freq: 165, endFreq: 48, duration: 0.15, type: 'sawtooth', gain: 0.14 });
  }

  playGameOver() {
    if (this.muted || !this.ctx) return;
    // Heavy Doom-like descending power-down sting
    this.playTone({ delay: 0, freq: 220, endFreq: 196, duration: 0.25, type: 'sawtooth', gain: 0.14 });
    this.playTone({ delay: 0.22, freq: 185, endFreq: 155, duration: 0.28, type: 'sawtooth', gain: 0.14 });
    this.playTone({ delay: 0.46, freq: 146, endFreq: 65, duration: 0.65, type: 'sawtooth', gain: 0.16 });
  }

  playBossAlarm() {
    if (this.muted || !this.ctx) return;
    for (let i = 0; i < 3; i++) {
      const base = i * 0.52;
      this.playTone({ delay: base, freq: 520, endFreq: 880, duration: 0.22, type: 'sawtooth', gain: 0.14 });
      this.playTone({ delay: base + 0.22, freq: 880, endFreq: 420, duration: 0.22, type: 'sawtooth', gain: 0.12 });
    }
    // Deep boss roar right after siren starts
    setTimeout(() => this.playZombieGrowl('boss'), 350);
  }

  playBossKill() {
    if (this.muted || !this.ctx) return;
    this.playExplosion(false);
    this.playTone({ delay: 0.15, freq: 330, endFreq: 330, duration: 0.12, type: 'triangle', gain: 0.12 });
    this.playTone({ delay: 0.28, freq: 440, endFreq: 440, duration: 0.12, type: 'triangle', gain: 0.12 });
    this.playTone({ delay: 0.41, freq: 659, endFreq: 659, duration: 0.35, type: 'triangle', gain: 0.14 });
  }

  playUiClick() {
    if (this.muted || !this.ctx) return;
    this._playNoiseBurst({ duration: 0.02, filterType: 'highpass', filterFreq: 2600, gain: 0.05 });
    this.playTone({ freq: 640, endFreq: 420, duration: 0.04, type: 'triangle', gain: 0.05 });
  }
}

const sound = new SoundEngine();
