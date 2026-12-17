class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.bgmGain = null;
    this.bgmGuitarBus = null;
    this.bgmBassBus = null;
    this.sfxGain = null;
    this.sfxDistBus = null;
    this.noiseBuffer = null;
    this.distCurve = null;

    this.muted = false;
    this.lastFlameAt = 0;
    this.lastShotAt = 0;
    this.lastGrowlAt = 0;
    this.lastImpactAt = 0;
    this.lastKillAt = 0;
    this.activeSfxVoices = 0;
    this.maxSfxVoices = 14;

    // BGM Sequencer state (32-bar / 512-step Doom 1 E1M1 inspired multi-section arrangement)
    this.bgmPlaying = false;
    this.bgmPaused = false;
    this.bgmMode = 'normal'; // 'menu' | 'normal' | 'boss' | 'nuke'
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.nextNoteTime = 0;
    this._sirenState = null;
    this._rockBuffer = null;
    this._rockLoading = false;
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
    const t = ctx.currentTime;

    // Pre-generate 2s white noise buffer for zero-allocation SFX
    const length = ctx.sampleRate * 2;
    this.noiseBuffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Smooth overdrive curve (warm saturation, not harsh digital clipping)
    const samples = 256;
    this.distCurve = new Float32Array(samples);
    const k = 16;
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      this.distCurve[i] = ((3 + k) * x * 20 * (Math.PI / 180)) / (Math.PI + k * Math.abs(x));
    }

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-6, t);
    compressor.knee.setValueAtTime(12, t);
    compressor.ratio.setValueAtTime(4, t);
    compressor.attack.setValueAtTime(0.004, t);
    compressor.release.setValueAtTime(0.2, t);

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(this.muted ? 0 : 1.35, t);

    this.bgmGain = ctx.createGain();
    this.bgmGain.gain.setValueAtTime(0.62, t);

    this.sfxGain = ctx.createGain();
    this.sfxGain.gain.setValueAtTime(1.2, t);

    // Persistent shared BGM Guitar Bus (1 WaveShaper + warm cabinet LP filter -> zero per-note DSP allocation!)
    const bgmShaper = ctx.createWaveShaper();
    bgmShaper.curve = this.distCurve;
    const bgmCab = ctx.createBiquadFilter();
    bgmCab.type = 'lowpass';
    bgmCab.frequency.setValueAtTime(2100, t);
    bgmCab.Q.setValueAtTime(0.7, t);
    this.bgmGuitarBus = ctx.createGain();
    this.bgmGuitarBus.gain.setValueAtTime(0.65, t);
    this.bgmGuitarBus.connect(bgmShaper);
    bgmShaper.connect(bgmCab);
    bgmCab.connect(this.bgmGain);

    // Persistent shared BGM Bass Bus
    const bassLp = ctx.createBiquadFilter();
    bassLp.type = 'lowpass';
    bassLp.frequency.setValueAtTime(480, t);
    this.bgmBassBus = ctx.createGain();
    this.bgmBassBus.gain.setValueAtTime(0.95, t);
    this.bgmBassBus.connect(bassLp);
    bassLp.connect(this.bgmGain);

    // Persistent shared SFX Distortion Bus
    const sfxShaper = ctx.createWaveShaper();
    sfxShaper.curve = this.distCurve;
    this.sfxDistBus = ctx.createGain();
    this.sfxDistBus.gain.setValueAtTime(0.85, t);
    this.sfxDistBus.connect(sfxShaper);
    sfxShaper.connect(this.sfxGain);

    this.bgmGain.connect(compressor);
    this.sfxGain.connect(compressor);
    compressor.connect(this.masterGain);
    this.masterGain.connect(ctx.destination);
    this._preloadRockVoice();
  }

  _preloadRockVoice() {
    if (this._rockBuffer || this._rockLoading || !this.ctx) return;
    this._rockLoading = true;
    fetch('assets/rocknroll.mp3?v=87')
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
      .then((decoded) => {
        if (decoded) this._rockBuffer = decoded;
      })
      .catch(() => {})
      .finally(() => {
        this._rockLoading = false;
      });
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1.35, this.ctx.currentTime, 0.02);
    }
    return this.muted;
  }

  // ==================== BGM SEQUENCER (32-BAR E1M1 VARIATION) ====================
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
    }, 30);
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
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
      return;
    }

    const bpm = this.bgmMode === 'menu' ? 88 : this.bgmMode === 'boss' ? 172 : this.bgmMode === 'nuke' ? 108 : 156;
    const stepDur = 60 / bpm / 4; // 16th note duration
    const lookAhead = 0.14;

    // Catch up safely if tab was backgrounded
    if (this.nextNoteTime < this.ctx.currentTime - 0.3) {
      this.nextNoteTime = this.ctx.currentTime + 0.05;
    }

    while (this.nextNoteTime < this.ctx.currentTime + lookAhead) {
      this._playBgmStep(this.bgmStep, this.nextNoteTime, stepDur);
      this.nextNoteTime += stepDur;
      this.bgmStep = (this.bgmStep + 1) % 512; // 32 bars (~49 seconds before loop!)
    }
  }

  _playMenuSuspenseStep(bar, s, t, stepDur) {
    // DOOM (1993) E1M5 "Suspense" inspired dark ambient synth arrangement (E Phrygian / E Minor)
    const E2 = 82.41, F2 = 87.31, G2 = 98.00, A2 = 110.00, B2 = 123.47, C3 = 130.81, D3 = 146.83, Eb3 = 155.56, E3 = 164.81;
    const F3 = 174.61, G3 = 196.00, A3 = 220.00, B3 = 246.94, C4 = 261.63, D4 = 293.66, Eb4 = 311.13, E4 = 329.63, F4 = 349.23, G4 = 392.00;

    const section = Math.floor(bar / 8); // 0..3
    const b = bar % 8;

    // 1. Deep brooding pad & sub-bass pulse
    if (s === 0) {
      const rootProgression = [E2, E2, F2, E2, G2, F2, Eb3 * 0.5, E2];
      const padFreq = rootProgression[b];
      this._bgmPad(padFreq, t, stepDur * 15.5, 0.24);
    }
    if (s === 0 || s === 8 || (section >= 1 && s === 12)) {
      const bassNotes = [E2, E2, F2, E2, G2, F2, D3 * 0.5, B2 * 0.5];
      this._bgmBass(bassNotes[b], t, stepDur * 3.5, s === 0 ? 0.34 : 0.2);
    }

    // 2. Haunting sparse arpeggio / electric piano motif
    const arpA = [E3, null, G3, null, B3, null, C4, null, B3, null, G3, null, E3, null, F3, null];
    const arpB = [F3, null, A3, null, C4, null, D4, null, C4, null, A3, null, F3, null, E3, null];
    const arpC = [E3, null, G3, null, Eb4, null, B3, null, G3, null, B3, null, Eb4, null, E4, null];
    const pattern = (b === 2 || b === 5) ? arpB : (b === 6 ? arpC : arpA);
    const note = pattern[s];
    if (note) {
      this._bgmLead(note, t, stepDur * 2.8, section >= 2 ? 0.11 : 0.085);
    }

    // 3. High eerie melody in sections 1 & 3
    if (section === 1 || section === 3) {
      const melodyBar = b % 4;
      const mel = [
        [E4, null, null, null, G4, null, null, null, F4, null, null, null, E4, null, null, null],
        [D4, null, null, null, B3, null, null, null, C4, null, null, null, B3, null, null, null],
        [E4, null, null, null, Eb4, null, null, null, B3, null, null, null, G3, null, null, null],
        [A3, null, null, null, F3, null, null, null, E3, null, null, null, null, null, null, null],
      ][melodyBar];
      if (mel[s]) {
        this._bgmLead(mel[s], t, stepDur * 4.5, 0.095);
      }
    }

    // 4. Slow suspenseful heartbeat drums (enters softly in section 1+)
    if (section >= 1 || b >= 4) {
      if (s === 0 || s === 10) this._bgmKick(t, 0.28);
      if (s === 8) this._bgmSnare(t, 0.14);
      if (s % 4 === 2) this._bgmHat(t, 0.045);
    }
  }

  _playBgmStep(step, t, stepDur) {
    const E2 = 82.41, F2 = 87.31, G2 = 98.00, A2 = 110.00, Bb2 = 116.54, B2 = 123.47, C3 = 130.81, D3 = 146.83, Eb3 = 155.56, E3 = 164.81;
    const F3 = 174.61, G3 = 196.00, A3 = 220.00, Bb3 = 233.08, B3 = 246.94, C4 = 261.63, D4 = 293.66, E4 = 329.63, F4 = 349.23, G4 = 392.00;

    const bar = Math.floor(step / 16); // 0..31
    const s = step % 16;

    if (this.bgmMode === 'menu') {
      this._playMenuSuspenseStep(bar, s, t, stepDur);
      return;
    }

    if (this.bgmMode === 'nuke') {
      if (s === 0) {
        const padFreq = bar % 2 === 0 ? E2 : G2;
        this._bgmPad(padFreq, t, stepDur * 15, 0.22);
      }
      if (s === 8 && bar % 2 === 1) {
        this._bgmLead(E4, t, stepDur * 6, 0.07);
      }
      return;
    }

    const isBoss = this.bgmMode === 'boss';
    const section = Math.floor(bar / 8); // 0: E1M1 Riff, 1: Melodic Lift, 2: A-Minor Heavy Groove, 3: Bridge & Climax
    const barInSec = bar % 8;

    // --- 1. DYNAMIC DRUMS (with section-specific groove & fills) ---
    if (s === 0 && barInSec === 0) {
      this._bgmCrash(t, 0.18);
    }

    let kickHit = false;
    if (section === 2 && barInSec < 4) {
      // Half-time heavy breakdown groove
      kickHit = s === 0 || s === 3 || s === 6 || s === 10 || (isBoss && s === 14);
    } else {
      kickHit = s === 0 || s === 2 || s === 6 || s === 8 || s === 10 || (isBoss && s === 14);
    }
    if (kickHit) this._bgmKick(t, isBoss ? 0.52 : 0.44);

    // Snare with fills at the end of every 4th/8th bar
    if (s === 4 || s === 12 || (barInSec === 7 && (s === 14 || s === 15)) || (barInSec === 3 && s === 14)) {
      this._bgmSnare(t, s >= 14 ? 0.24 : 0.36);
    }

    // Hi-hat (open/closed feel)
    if (s % 2 === 0 || (isBoss && s % 4 === 3)) {
      this._bgmHat(t, s % 4 === 2 ? 0.1 : 0.055);
    }

    // --- 2. MULTI-SECTION GUITAR & BASS ARRANGEMENT ---
    let root = 0;
    let accent = false;
    let dur = stepDur * 1.25;

    if (section === 0) {
      // Section A (Bars 0-7): Classic Doom E1M1 E-minor riff
      if (barInSec === 7) {
        const turn = { 0: B2, 2: B2, 4: Bb2, 6: A2, 8: G2, 10: E2, 12: G2, 14: B2 };
        root = turn[s] || 0;
        accent = true;
        dur = stepDur * 1.6;
      } else {
        const riffA = {
          0: E2, 1: E2, 2: E3,
          4: E2, 5: E2, 6: D3,
          8: E2, 9: E2, 10: C3,
          12: E2, 13: E2, 14: Bb2,
          15: (barInSec % 2 === 0) ? B2 : 0,
        };
        root = riffA[s] || 0;
        accent = s === 2 || s === 6 || s === 10 || s === 14 || s === 15;
        if (barInSec % 2 === 1 && s === 14) dur = stepDur * 2.2;
      }
      if (barInSec >= 4 && barInSec <= 6) {
        const leadA = { 2: E4, 6: D4, 10: C4, 14: Bb3, 15: barInSec % 2 === 0 ? B3 : 0 };
        if (leadA[s]) this._bgmLead(leadA[s], t, stepDur * 2.1, 0.13);
      }
    } else if (section === 1) {
      // Section B (Bars 8-15): Melodic Chorus Lift (Em -> C -> D -> B)
      const prog = [E2, E2, C3, D3, E2, C3, G2, B2][barInSec];
      const pat = { 0: prog, 3: prog, 6: prog * 1.5, 8: prog, 10: prog, 12: prog * 2, 14: prog };
      root = pat[s] || 0;
      accent = s === 0 || s === 6 || s === 12;
      dur = stepDur * 1.65;
      // Warm sustained pad + soaring melody
      if (s === 0) this._bgmPad(prog * 2, t, stepDur * 14, 0.12);
      const melB = [
        { 0: E4, 4: G4, 8: F4, 12: E4 },
        { 0: D4, 4: E4, 8: D4, 12: B3 },
        { 0: C4, 4: E4, 8: G4, 12: E4 },
        { 0: D4, 4: F4, 8: D4, 12: B3 },
        { 0: E4, 4: G4, 8: E4, 12: D4 },
        { 0: C4, 4: D4, 8: E4, 12: G4 },
        { 0: B3, 4: D4, 8: G3, 12: B3 },
        { 0: B3, 6: D4, 10: E4, 14: F4 },
      ][barInSec];
      if (melB && melB[s]) this._bgmLead(melB[s], t, stepDur * 3.2, 0.14);
    } else if (section === 2) {
      // Section C (Bars 16-23): Heavy A-minor E1M1 B-section + Breakdown
      if (barInSec === 7) {
        const turnC = { 0: E3, 2: Eb3, 4: D3, 6: C3, 8: B2, 10: A2, 12: G2, 14: E2 };
        root = turnC[s] || 0;
        accent = true;
        dur = stepDur * 1.6;
      } else {
        const riffC = {
          0: A2, 1: A2, 2: A3,
          4: A2, 5: A2, 6: G3,
          8: A2, 9: A2, 10: F3,
          12: A2, 13: A2, 14: Eb3,
          15: (barInSec % 2 === 0) ? E3 : 0,
        };
        root = riffC[s] || 0;
        accent = s === 2 || s === 6 || s === 10 || s === 14 || s === 15;
        if (barInSec % 2 === 1 && s === 14) dur = stepDur * 2.2;
      }
      if (barInSec >= 4) {
        const leadC = { 2: A3, 6: G3, 10: F3, 14: Eb3 };
        if (leadC[s]) this._bgmLead(leadC[s] * 2, t, stepDur * 2.0, 0.12);
      }
    } else {
      // Section D (Bars 24-31): Tension Climb (C -> D -> Em -> B7) & Climax
      const chordRoots = [C3, C3, D3, D3, E2, G2, A2, B2];
      const cr = chordRoots[barInSec];
      const patD = { 0: cr, 2: cr, 4: cr * 1.5, 6: cr, 8: cr, 10: cr * 2, 12: cr, 14: cr };
      root = patD[s] || 0;
      accent = s === 0 || s === 4 || s === 10;
      dur = stepDur * 1.5;
      if (s === 0) this._bgmPad(cr * 2, t, stepDur * 14, 0.13);
      if (barInSec >= 4) {
        const solo = { 0: E4, 3: D4, 6: C4, 8: B3, 11: D4, 14: E4 };
        if (solo[s]) this._bgmLead(solo[s], t, stepDur * 2.4, 0.15);
      }
    }

    if (root > 0) {
      this._bgmBass(root, t, dur, accent ? 0.42 : 0.3);
      this._bgmGuitar(root * (accent ? 1 : 2), t, dur * 0.9, accent ? 0.24 : 0.15);
      if (accent && isBoss) {
        this._bgmGuitar(root * 1.498, t, dur * 0.85, 0.16);
      }
    }
  }

  _bgmKick(t, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(42, t + 0.085);
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  _bgmSnare(t, gainVal) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1700, t);
    bp.Q.setValueAtTime(0.9, t);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(gainVal, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.13);

    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.055);
    og.gain.setValueAtTime(gainVal * 0.65, t);
    og.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
    osc.connect(og);
    og.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + 0.085);
  }

  _bgmHat(t, gainVal) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(7200, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.045);
  }

  _bgmCrash(t, gainVal) {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(3800, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.bgmGain);
    src.start(t);
    src.stop(t + 0.47);
  }

  _bgmBass(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.bgmBassBus);
    osc.start(t);
    osc.stop(t + dur + 0.015);
  }

  _bgmGuitar(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.bgmGuitarBus);
    osc.start(t);
    osc.stop(t + dur + 0.015);
  }

  _bgmLead(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.015);
  }

  _bgmPad(freq, t, dur, gainVal) {
    const ctx = this.ctx;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(gainVal, t + 0.18);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(this.bgmGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  // ==================== LOW-LEVEL SFX HELPERS (VOICE-CAPPED) ====================
  _trackVoice(durationSec) {
    if (this.activeSfxVoices >= this.maxSfxVoices) return false;
    this.activeSfxVoices += 1;
    setTimeout(() => {
      if (this.activeSfxVoices > 0) this.activeSfxVoices -= 1;
    }, Math.ceil(durationSec * 1000) + 30);
    return true;
  }

  _playNoiseBurst({ delay = 0, duration = 0.15, filterType = 'lowpass', filterFreq = 1000, filterEndFreq = null, q = 1, gain = 0.12, distort = false }) {
    if (this.muted || !this.ctx || !this.noiseBuffer) return;
    if (!this._trackVoice(delay + duration)) return;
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

    src.connect(filter);
    filter.connect(g);
    g.connect(distort && this.sfxDistBus ? this.sfxDistBus : (this.sfxGain || this.ctx.destination));
    src.start(now);
    src.stop(now + duration + 0.01);
  }

  playTone({ delay = 0, freq = 440, endFreq = 220, duration = 0.1, type = 'square', gain = 0.08 }) {
    if (this.muted || !this.ctx) return;
    if (!this._trackVoice(delay + duration)) return;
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
    const nowMs = performance.now();
    // Rate-limit ultra-fast weapons so audio thread never saturates
    if ((weaponId === 'gatling' || weaponId === 'machinegun') && nowMs - this.lastShotAt < 48) {
      return;
    }
    this.lastShotAt = nowMs;
    const pitchJitter = 0.94 + Math.random() * 0.12;

    if (weaponId === 'pistol') {
      this._playNoiseBurst({ duration: 0.06, filterType: 'bandpass', filterFreq: 1850 * pitchJitter, filterEndFreq: 620, q: 0.9, gain: 0.14, distort: true });
      this.playTone({ freq: 280 * pitchJitter, endFreq: 70, duration: 0.055, type: 'triangle', gain: 0.1 });
    } else if (weaponId === 'machinegun') {
      this._playNoiseBurst({ duration: 0.055, filterType: 'bandpass', filterFreq: 1650 * pitchJitter, filterEndFreq: 520, q: 0.85, gain: 0.11, distort: true });
      this.playTone({ freq: 225 * pitchJitter, endFreq: 58, duration: 0.05, type: 'sawtooth', gain: 0.07 });
    } else if (weaponId === 'gatling') {
      this._playNoiseBurst({ duration: 0.048, filterType: 'bandpass', filterFreq: 2050 * pitchJitter, filterEndFreq: 680, q: 0.7, gain: 0.1, distort: true });
      this.playTone({ freq: 190 * pitchJitter, endFreq: 52, duration: 0.044, type: 'sawtooth', gain: 0.07 });
    } else if (weaponId === 'shotgun' || weaponId === 'double_shotgun') {
      const fireShot = (d) => {
        this._playNoiseBurst({ delay: d, duration: 0.2, filterType: 'lowpass', filterFreq: 2600 * pitchJitter, filterEndFreq: 380, gain: 0.22, distort: true });
        this.playTone({ delay: d, freq: 155 * pitchJitter, endFreq: 36, duration: 0.15, type: 'triangle', gain: 0.19 });
      };
      fireShot(0);
      if (weaponId === 'double_shotgun') fireShot(0.055);
      this._playNoiseBurst({ delay: weaponId === 'double_shotgun' ? 0.2 : 0.15, duration: 0.032, filterType: 'bandpass', filterFreq: 3200, q: 2.2, gain: 0.055 });
    } else if (weaponId === 'plasma') {
      this.playTone({ freq: 1100 * pitchJitter, endFreq: 240, duration: 0.09, type: 'sawtooth', gain: 0.085 });
      this.playTone({ freq: 560 * pitchJitter, endFreq: 140, duration: 0.09, type: 'sine', gain: 0.085 });
    } else if (weaponId === 'chain_lightning') {
      // Crisp electric arc crackle + high-voltage zap
      this._playNoiseBurst({ duration: 0.09, filterType: 'bandpass', filterFreq: 3400 * pitchJitter, filterEndFreq: 1100, q: 1.6, gain: 0.14, distort: true });
      this.playTone({ freq: 1450 * pitchJitter, endFreq: 380, duration: 0.11, type: 'sawtooth', gain: 0.09 });
      this.playTone({ delay: 0.035, freq: 980 * pitchJitter, endFreq: 520, duration: 0.08, type: 'square', gain: 0.05 });
    } else if (weaponId === 'rocket') {
      this.playTone({ freq: 145, endFreq: 42, duration: 0.18, type: 'triangle', gain: 0.17 });
      this._playNoiseBurst({ duration: 0.24, filterType: 'bandpass', filterFreq: 480, filterEndFreq: 1100, q: 1.1, gain: 0.17, distort: true });
    } else if (weaponId === 'railgun') {
      this._playNoiseBurst({ duration: 0.11, filterType: 'highpass', filterFreq: 1600, gain: 0.17, distort: true });
      this.playTone({ freq: 1800, endFreq: 160, duration: 0.19, type: 'sawtooth', gain: 0.12 });
      this.playTone({ freq: 330, endFreq: 75, duration: 0.2, type: 'triangle', gain: 0.13 });
    } else if (weaponId === 'flamethrower') {
      if (nowMs - this.lastFlameAt > 105) {
        this.lastFlameAt = nowMs;
        this._playNoiseBurst({ duration: 0.13, filterType: 'bandpass', filterFreq: 440 * pitchJitter, filterEndFreq: 860, q: 0.9, gain: 0.095 });
      }
    }
  }

  playCannon() {
    if (this.muted || !this.ctx) return;
    this._playNoiseBurst({ duration: 0.34, filterType: 'lowpass', filterFreq: 1700, filterEndFreq: 220, gain: 0.26, distort: true });
    this.playTone({ freq: 120, endFreq: 28, duration: 0.26, type: 'triangle', gain: 0.22 });
  }

  playExplosion(isNuke = false) {
    if (this.muted || !this.ctx) return;
    if (isNuke) {
      this._playNoiseBurst({ duration: 1.25, filterType: 'lowpass', filterFreq: 1300, filterEndFreq: 140, gain: 0.34, distort: true });
      this.playTone({ freq: 95, endFreq: 22, duration: 1.15, type: 'sawtooth', gain: 0.24 });
    } else {
      this._playNoiseBurst({ duration: 0.4, filterType: 'lowpass', filterFreq: 2000, filterEndFreq: 200, gain: 0.24, distort: true });
      this.playTone({ freq: 150, endFreq: 30, duration: 0.35, type: 'triangle', gain: 0.2 });
    }
  }

  // ==================== ZOMBIE & CREATURE SFX ====================
  playZombieGrowl(kind = 'normal') {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    const minInterval = kind === 'boss' ? 1200 : 2400;
    if (nowMs - this.lastGrowlAt < minInterval) return;
    if (!this._trackVoice(0.65)) return;
    this.lastGrowlAt = nowMs;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const isBoss = kind === 'boss';
    const isBrute = kind === 'brute';
    const isRunner = kind === 'runner';

    const dur = isBoss ? 0.78 : isBrute ? 0.5 : 0.38;
    const baseFreq = isBoss ? 56 : isBrute ? 74 : isRunner ? 128 : 92 + (Math.random() * 16 - 8);
    const formantFreq = isBoss ? 300 : isBrute ? 370 : isRunner ? 620 : 450;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.linearRampToValueAtTime(baseFreq * 1.16, t + dur * 0.28);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.68, t + dur);

    const formant = ctx.createBiquadFilter();
    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(formantFreq, t);
    formant.Q.setValueAtTime(3.8, t);

    const g = ctx.createGain();
    const peak = isBoss ? 0.2 : isBrute ? 0.13 : 0.085;
    g.gain.setValueAtTime(0.001, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.055);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);

    osc.connect(formant);
    formant.connect(g);
    g.connect(this.sfxGain || ctx.destination);

    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  playBulletImpact() {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastImpactAt < 95) return;
    this.lastImpactAt = nowMs;
    this.playTone({ freq: 135, endFreq: 58, duration: 0.035, type: 'sine', gain: 0.045 });
  }

  playKill(kind = 'normal') {
    if (this.muted || !this.ctx) return;
    const nowMs = performance.now();
    if (nowMs - this.lastKillAt < 85) return;
    this.lastKillAt = nowMs;
    const freq = kind === 'brute' ? 160 : kind === 'runner' ? 280 : 210;
    this.playTone({ freq, endFreq: 68, duration: 0.065, type: 'triangle', gain: 0.055 });
  }

  // ==================== VEHICLE, HELI, PICKUP, UI & BOSS SFX ====================
  playHelicopter(isArrival = true) {
    if (this.muted || !this.ctx) return;
    for (let i = 0; i < 5; i++) {
      const delay = i * 0.095;
      const env = isArrival ? 0.06 + i * 0.015 : 0.13 - i * 0.018;
      this._playNoiseBurst({ delay, duration: 0.065, filterType: 'lowpass', filterFreq: 420, gain: Math.max(0.03, env) });
    }
  }

  playPickup(kind) {
    if (this.muted || !this.ctx) return;
    if (kind === 'vehicle') {
      this.playTone({ freq: 140, endFreq: 340, duration: 0.15, type: 'sawtooth', gain: 0.09 });
      this.playTone({ delay: 0.08, freq: 440, endFreq: 660, duration: 0.11, type: 'triangle', gain: 0.09 });
    } else if (kind === 'weapon') {
      this._playNoiseBurst({ duration: 0.035, filterType: 'bandpass', filterFreq: 3200, q: 2.5, gain: 0.075 });
      this.playTone({ delay: 0.04, freq: 540, endFreq: 860, duration: 0.1, type: 'triangle', gain: 0.085 });
    } else {
      this.playTone({ freq: 520, endFreq: 920, duration: 0.12, type: 'sine', gain: 0.09 });
    }
  }

  playHit() {
    if (this.muted || !this.ctx) return;
    this._playNoiseBurst({ duration: 0.11, filterType: 'lowpass', filterFreq: 900, gain: 0.15, distort: true });
    this.playTone({ freq: 165, endFreq: 48, duration: 0.14, type: 'sawtooth', gain: 0.13 });
  }

  playGameOver() {
    if (this.muted || !this.ctx) return;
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
    this.playTone({ freq: 640, endFreq: 420, duration: 0.04, type: 'triangle', gain: 0.05 });
  }

  playRockAndRollVoice() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    // Heavy distorted rock power-chord sting + Red Alert style radio click
    this._playNoiseBurst({ duration: 0.045, filterType: 'bandpass', filterFreq: 2400, gain: 0.14, distort: false });
    this.playTone({ delay: 0.0, freq: 110.0, endFreq: 110.0, duration: 0.18, type: 'sawtooth', gain: 0.13, distort: true });
    this.playTone({ delay: 0.12, freq: 146.83, endFreq: 164.81, duration: 0.28, type: 'sawtooth', gain: 0.14, distort: true });

    const playBuf = (buffer) => {
      if (!buffer || !this.ctx || this.muted) return;
      const t = this.ctx.currentTime + 0.03;
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      // Red Alert 2 tactical radio EQ (mid-punch + crisp grit)
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.setValueAtTime(210, t);

      const presence = this.ctx.createBiquadFilter();
      presence.type = 'peaking';
      presence.frequency.setValueAtTime(1650, t);
      presence.Q.setValueAtTime(1.2, t);
      presence.gain.setValueAtTime(6, t);

      const cleanGain = this.ctx.createGain();
      cleanGain.gain.setValueAtTime(1.25, t);
      src.connect(hp);
      hp.connect(presence);
      presence.connect(cleanGain);
      cleanGain.connect(this.sfxGain);

      if (this.sfxDistBus) {
        const gritGain = this.ctx.createGain();
        gritGain.gain.setValueAtTime(0.55, t);
        presence.connect(gritGain);
        gritGain.connect(this.sfxDistBus);
      }

      src.start(t);
    };

    if (this._rockBuffer) {
      playBuf(this._rockBuffer);
    } else {
      fetch('assets/rocknroll.mp3?v=87')
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) {
            this._rockBuffer = decoded;
            playBuf(decoded);
          }
        })
        .catch(() => {});
    }
  }

  stopAirRaidSiren() {
    if (!this._sirenState) return;
    const { osc1, osc2, gain } = this._sirenState;
    this._sirenState = null;
    try {
      if (this.ctx && gain) {
        const now = this.ctx.currentTime;
        gain.gain.cancelScheduledValues(now);
        gain.gain.setTargetAtTime(0.0001, now, 0.05);
      }
      setTimeout(() => {
        try { osc1.stop(); } catch {}
        try { osc2.stop(); } catch {}
      }, 150);
    } catch {}
  }

  playAirRaidSiren(duration = 9.8) {
    this.init();
    if (this.muted || !this.ctx || !this.sfxGain) return;
    this.stopAirRaidSiren();

    const ctx = this.ctx;
    const t0 = ctx.currentTime + 0.02;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    // Dual detuned sawtooth waves through warm horn bandpass/lowpass filter
    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc2.detune.setValueAtTime(9, t0);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, t0);
    filter.Q.setValueAtTime(1.1, t0);

    // Classic civil defense air-raid siren wail sweeps over ~9.8s
    osc1.frequency.setValueAtTime(240, t0);
    osc2.frequency.setValueAtTime(240, t0);
    const cycles = [
      { up: 2.1, down: 3.6, peak: 690, low: 250 },
      { up: 5.5, down: 7.2, peak: 720, low: 260 },
      { up: 8.8, down: duration, peak: 740, low: 220 },
    ];
    for (const c of cycles) {
      osc1.frequency.exponentialRampToValueAtTime(c.peak, t0 + c.up);
      osc2.frequency.exponentialRampToValueAtTime(c.peak, t0 + c.up);
      osc1.frequency.exponentialRampToValueAtTime(c.low, t0 + Math.min(duration, c.down));
      osc2.frequency.exponentialRampToValueAtTime(c.low, t0 + Math.min(duration, c.down));
    }

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(0.14, t0 + 0.45);
    gain.gain.setValueAtTime(0.14, t0 + Math.max(0.5, duration - 0.55));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + duration + 0.05);
    osc2.stop(t0 + duration + 0.05);

    this._sirenState = { osc1, osc2, gain };
    osc1.onended = () => {
      if (this._sirenState && this._sirenState.osc1 === osc1) {
        this._sirenState = null;
      }
    };
  }
}

const sound = new SoundEngine();
