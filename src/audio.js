class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.lastFlameAt = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone({ freq = 440, endFreq = 220, duration = 0.1, type = 'square', gain = 0.08 }) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  playNoise({ duration = 0.15, filterFreq = 800, gain = 0.12 }) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const sampleRate = this.ctx.sampleRate;
    const length = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterFreq, now);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.ctx.destination);
    src.start(now);
  }

  playShoot(weaponId) {
    if (this.muted || !this.ctx) return;
    if (weaponId === 'pistol') {
      this.playTone({ freq: 520, endFreq: 140, duration: 0.07, type: 'triangle', gain: 0.06 });
    } else if (weaponId === 'machinegun' || weaponId === 'gatling') {
      this.playTone({ freq: weaponId === 'gatling' ? 740 : 680, endFreq: 190, duration: 0.045, type: 'sawtooth', gain: 0.045 });
    } else if (weaponId === 'shotgun' || weaponId === 'double_shotgun') {
      this.playNoise({ duration: 0.16, filterFreq: 1100, gain: 0.14 });
      this.playTone({ freq: 240, endFreq: 55, duration: 0.13, type: 'square', gain: 0.09 });
      if (weaponId === 'double_shotgun') {
        setTimeout(() => {
          this.playNoise({ duration: 0.14, filterFreq: 1000, gain: 0.12 });
        }, 65);
      }
    } else if (weaponId === 'plasma') {
      this.playTone({ freq: 920, endFreq: 280, duration: 0.08, type: 'sine', gain: 0.065 });
    } else if (weaponId === 'rocket') {
      this.playNoise({ duration: 0.22, filterFreq: 500, gain: 0.14 });
      this.playTone({ freq: 180, endFreq: 50, duration: 0.2, type: 'sawtooth', gain: 0.1 });
    } else if (weaponId === 'railgun') {
      this.playTone({ freq: 1100, endFreq: 220, duration: 0.18, type: 'sawtooth', gain: 0.12 });
      this.playTone({ freq: 440, endFreq: 110, duration: 0.2, type: 'sine', gain: 0.1 });
    } else if (weaponId === 'flamethrower') {
      const now = performance.now();
      if (now - this.lastFlameAt > 110) {
        this.lastFlameAt = now;
        this.playNoise({ duration: 0.12, filterFreq: 550, gain: 0.06 });
      }
    }
  }

  playCannon() {
    this.playNoise({ duration: 0.28, filterFreq: 420, gain: 0.18 });
    this.playTone({ freq: 140, endFreq: 36, duration: 0.25, type: 'sawtooth', gain: 0.12 });
  }

  playExplosion(isNuke = false) {
    if (isNuke) {
      this.playNoise({ duration: 0.95, filterFreq: 350, gain: 0.28 });
      this.playTone({ freq: 110, endFreq: 24, duration: 0.9, type: 'sawtooth', gain: 0.2 });
      setTimeout(() => {
        this.playTone({ freq: 660, endFreq: 440, duration: 0.35, type: 'sine', gain: 0.07 });
      }, 220);
    } else {
      this.playNoise({ duration: 0.4, filterFreq: 550, gain: 0.2 });
      this.playTone({ freq: 160, endFreq: 32, duration: 0.35, type: 'square', gain: 0.12 });
    }
  }

  playPickup(kind) {
    if (kind === 'vehicle') {
      this.playTone({ freq: 330, endFreq: 660, duration: 0.16, type: 'triangle', gain: 0.1 });
    } else {
      this.playTone({ freq: 520, endFreq: 880, duration: 0.12, type: 'sine', gain: 0.09 });
    }
  }

  playHit() {
    this.playTone({ freq: 150, endFreq: 55, duration: 0.12, type: 'sawtooth', gain: 0.1 });
  }

  playKill() {
    this.playTone({ freq: 260, endFreq: 120, duration: 0.045, type: 'sine', gain: 0.035 });
  }

  playBossAlarm() {
    if (this.muted || !this.ctx) return;
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        this.playTone({ freq: 520, endFreq: 880, duration: 0.22, type: 'sawtooth', gain: 0.14 });
        setTimeout(() => {
          this.playTone({ freq: 880, endFreq: 420, duration: 0.22, type: 'sawtooth', gain: 0.12 });
        }, 220);
      }, i * 520);
    }
  }
}

const sound = new SoundEngine();
