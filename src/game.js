const STORAGE_KEY = 'zombie_run_best_v1';
const INTRO_SEEN_KEY = 'zombie_run_intro_seen_v2';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const introOverlay = document.getElementById('intro-overlay');
const introVideo = document.getElementById('intro-video');
const btnIntroPlay = document.getElementById('btn-intro-play');
const btnSkipIntro = document.getElementById('btn-skip-intro');
const btnIntroSound = document.getElementById('btn-intro-sound');

const startScreen = document.getElementById('start-screen');
const pauseScreen = document.getElementById('pause-screen');
const gameoverScreen = document.getElementById('gameover-screen');
const hud = document.getElementById('hud');
const statusHud = document.getElementById('status-hud');

const hudTime = document.getElementById('hud-time');
const hudScore = document.getElementById('hud-score');
const hudLevel = document.getElementById('hud-level');
const hudDiffBar = document.getElementById('hud-diff-bar');
const nukeBanner = document.getElementById('nuke-banner');
const nukeTimerEl = document.getElementById('nuke-timer');
const bossHud = document.getElementById('boss-hud');
const bossTitleEl = document.getElementById('boss-title');
const bossHpText = document.getElementById('boss-hp-text');
const bossHpBar = document.getElementById('boss-hp-bar');
const bossCooldownBanner = document.getElementById('boss-cooldown-banner');
const bossCooldownTimerEl = document.getElementById('boss-cooldown-timer');
const bossAlarmOverlay = document.getElementById('boss-alarm-overlay');
const eventToast = document.getElementById('event-toast');

const hpPill = document.getElementById('hp-pill');
const hudHpText = document.getElementById('hud-hp-text');
const weaponPill = document.getElementById('weapon-pill');
const hudWeaponIcon = document.getElementById('hud-weapon-icon');
const hudWeaponTimer = document.getElementById('hud-weapon-timer');
const vehiclePill = document.getElementById('vehicle-pill');
const hudVehicleIcon = document.getElementById('hud-vehicle-icon');
const hudVehicleHp = document.getElementById('hud-vehicle-hp');
const dronePill = document.getElementById('drone-pill');
const hudDroneTimer = document.getElementById('hud-drone-timer');
const scopePill = document.getElementById('scope-pill');
const hudScopeTimer = document.getElementById('hud-scope-timer');
const allyPill = document.getElementById('ally-pill');
const hudAllyCount = document.getElementById('hud-ally-count');
const specopsPill = document.getElementById('specops-pill');
const hudSpecopsTimer = document.getElementById('hud-specops-timer');

const startBestEl = document.getElementById('start-best');
const gameoverBestEl = document.getElementById('gameover-best');
const finalTimeEl = document.getElementById('final-time');
const finalKillsEl = document.getElementById('final-kills');
const finalScoreEl = document.getElementById('final-score');
const finalLevelEl = document.getElementById('final-level');
const newRecordBadge = document.getElementById('new-record-badge');
const gameoverQuoteEl = document.getElementById('gameover-quote');
const killNormalEl = document.getElementById('kill-normal');
const killRunnerEl = document.getElementById('kill-runner');
const killBruteEl = document.getElementById('kill-brute');

const GAMEOVER_QUOTES = [
  '“나는 생각한다, 고로 도망친다.” — 데카르트 (물리기 3초 전)',
  '“좀비가 나를 죽이지 못하면, 내 발이 느린 탓이다.” — 니체',
  '“왔노라, 보았노라, 물렸노라.” — 율리우스 카이사르',
  '“인생은 B(Birth)와 D(Death) 사이의 R(Run)이다.” — 사르트르',
  '“천재는 1%의 영감과 99%의 전력질주로 이루어진다.” — 에디슨',
  '“내 사전에 포기는 없다… 대신 다시 달리기 버튼은 있다.” — 나폴레옹',
  '“일찍 일어나는 좀비가 늦게 뛰는 생존자를 먹는다.” — 아포칼립스 속담',
  '“총알은 거들 뿐, 중요한 건 무빙이었다.” — 슬램덩크 패러디',
  '“뛰어라, 아무도 너를 안 물 것처럼.” — 시인 류시화 패러디',
  '“동료는 위대하다. 내 대신 물려주니까.” — 생존학 개론',
  '“달리는 자에게 복이 있나니, 탱크가 곧 그의 것이요.” — 탈것의 서',
  '“물릴 줄 알았다면 샷건을 더 가까이서 쏠 걸 그랬다.” — 후회의 철학',
  '“그래도 이 정도면 좀비들 식사로는 훌륭했다.” — 미슐랭 좀비 가이드',
  '“네가 안개를 오래 들여다보면, 안개 속 좀비도 너를 문다.” — 니체',
  '“오늘 쏠 총알을 내일로 미루지 마라… 어차피 자동이니까.” — 프랭클린',
  '“지구는 둥글지만 맵은 3200픽셀에서 끝난다.” — 갈릴레오',
  '“고양이는 발이 4개인데 왜 한 방에 죽을까.” — 치즈냥이 협회',
  '“핵폭탄 30초 평화, 그 후엔 지옥의 배달이 시작된다.” — 핵물리학자',
  '“그대, 왜 그 골목으로 들어갔는가.” — 소크라테스',
  '“다시 시작 버튼을 누르는 자만이 진정한 생존자다.” — 아케이드 성전',
];

const btnStart = document.getElementById('btn-start');
const btnShare = document.getElementById('btn-share');
const shareFeedback = document.getElementById('share-feedback');
const btnRetry = document.getElementById('btn-retry');
const btnHome = document.getElementById('btn-home');
const btnResume = document.getElementById('btn-resume');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnMute = document.getElementById('btn-mute');
const btnPause = document.getElementById('btn-pause');

// Helpers
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function randRange(min, max) {
  return min + Math.random() * (max - min);
}

function normalizeAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  const d = Math.floor((sec * 10) % 10);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${d}`;
}

function loadBest() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { time: 0, score: 0 };
}

function saveBest(time, score) {
  const prev = loadBest();
  let isNew = false;
  const next = { ...prev };
  if (time > prev.time || score > prev.score) {
    if (time > prev.time) next.time = time;
    if (score > prev.score) next.score = score;
    isNew = true;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }
  return { best: next, isNew };
}

function updateBestDisplays() {
  const best = loadBest();
  const txt = `🏆 최고 생존 기록: ${formatTime(best.time)} (${best.score.toLocaleString()}점)`;
  startBestEl.textContent = txt;
  gameoverBestEl.textContent = txt;
}

// Game State
const keys = new Set();
let touchControl = { active: false, startX: 0, startY: 0, dx: 0, dy: 0 };

let gameState = 'start'; // 'start' | 'playing' | 'paused' | 'gameover'
let selectedCharacter = 'male';
let selectedMap = 'city';
let lastFrameTime = 0;

let state = null;

function getViewScale() {
  return window.innerWidth <= 680 ? 0.62 : 1.0;
}

function initCharacterSelect() {
  const cards = document.querySelectorAll('.char-card');
  const previews = document.querySelectorAll('.char-preview');

  previews.forEach((cv) => {
    const cid = cv.dataset.char;
    const spr = getPixelSprite(cid);
    if (!spr) return;
    const cctx = cv.getContext('2d');
    cctx.imageSmoothingEnabled = false;
    cctx.clearRect(0, 0, cv.width, cv.height);
    cctx.save();
    cctx.translate(cv.width / 2, cv.height / 2);
    cctx.rotate(-0.45);
    const scale = 3.2;
    cctx.drawImage(spr, (-spr.width * scale) / 2, (-spr.height * scale) / 2, spr.width * scale, spr.height * scale);
    cctx.restore();
  });

  cards.forEach((card) => {
    card.addEventListener('click', () => {
      selectedCharacter = card.dataset.char;
      cards.forEach((c) => c.classList.toggle('selected', c === card));
    });
  });

  const mapCards = document.querySelectorAll('.map-card');
  mapCards.forEach((mc) => {
    mc.addEventListener('click', () => {
      selectedMap = mc.dataset.map;
      mapCards.forEach((c) => c.classList.toggle('selected', c === mc));
      setMapTheme(selectedMap);
    });
  });
}

initCharacterSelect();

function createInitialState() {
  return {
    elapsed: 0,
    difficultyTime: 0,
    score: 0,
    kills: 0,
    killsByType: { normal: 0, runner: 0, brute: 0 },
    level: 1,
    difficultyRatio: 0,
    camX: 0,
    camY: 0,
    shakeTime: 0,
    shakePower: 0,
    flashAlpha: 0,
    flashColor: '#ffffff',
    toastText: '',
    toastTimer: 0,

    nukePeaceTimer: 0,
    nukeCountdownTimer: 0,
    nukeBeepSec: 0,
    bossActive: false,
    bossCount: 0,
    nextBossTime: BOSS_INTERVAL,
    bossCooldownTimer: 0,
    bossAlarmTimer: 0,
    scopeTimer: 0,
    visionInner: BASE_VISION_INNER,
    visionOuter: BASE_VISION_OUTER,
    zombieSpawnTimer: 0.4,
    itemSpawnTimer: 4.5,

    drone: {
      active: false,
      timer: 0,
      x: 0,
      y: 0,
      orbitAngle: 0,
      fireTimer: 0,
      aimAngle: 0,
    },

    player: {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: PLAYER_RADIUS,
      characterId: selectedCharacter,
      charSpeedMult: (CHARACTER_TRAITS[selectedCharacter] || CHARACTER_TRAITS.male).speedMult,
      defaultWeapon: WEAPONS[(CHARACTER_TRAITS[selectedCharacter] || CHARACTER_TRAITS.male).defaultWeapon],
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      moveAngle: 0,
      aimAngle: 0,
      isMoving: false,
      invulnTimer: 0,
      escapeAngle: 0,

      weapon: WEAPONS[(CHARACTER_TRAITS[selectedCharacter] || CHARACTER_TRAITS.male).defaultWeapon],
      weaponTimer: 0,
      fireTimer: 0,
      muzzleFlashTimer: 0,

      vehicle: null,
      vehicleHp: 0,
      vehicleTimer: 0,
      cannonTimer: 0,
      walkPhase: 0,
    },

    allies: [],
    specOps: {
      phase: 'idle', // 'idle' | 'drop_in' | 'active' | 'drop_out' | 'extract_in' | 'extract_out'
      lzX: 0,
      lzY: 0,
      heliX: 0,
      heliY: 0,
      heliAngle: 0,
      timer: 0,
      phaseTimer: 0,
      units: [],
    },
    beams: [],
    zombies: [],
    bullets: [],
    pickups: [],
    particles: [],
    rings: [],
    decals: [],
    casings: [],
    skidMarks: [],
    floatingTexts: [],
  };
}

function showToast(text, duration = 2.4) {
  if (!state) return;
  state.toastText = text;
  state.toastTimer = duration;
  eventToast.textContent = text;
  eventToast.classList.remove('hidden');
}

function addFloatingText(x, y, text, color = '#ffffff') {
  state.floatingTexts.push({
    x,
    y,
    text,
    color,
    life: 0.9,
    maxLife: 0.9,
  });
}

function addShake(power, duration) {
  state.shakePower = Math.max(state.shakePower, power);
  state.shakeTime = Math.max(state.shakeTime, duration);
}

function resizeCanvas() {
  const viewW = canvas.clientWidth || window.innerWidth;
  const viewH = canvas.clientHeight || window.innerHeight;
  // 모바일에서는 DPR 1로 픽셀 부하 4배 절감 + 픽셀 아트 선명도 유지
  const dpr = viewW <= 680 ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
  const targetW = Math.floor(viewW * dpr);
  const targetH = Math.floor(viewH * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { viewW, viewH };
}

window.addEventListener('resize', resizeCanvas);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeCanvas);
}
resizeCanvas();
updateBestDisplays();

function isIntroOpen() {
  return introOverlay && !introOverlay.classList.contains('hidden');
}

function closeIntro() {
  if (introVideo) {
    introVideo.pause();
    introVideo.innerHTML = '';
    introVideo.removeAttribute('src');
    introVideo.load();
  }
  if (introOverlay) {
    introOverlay.classList.add('hidden');
  }
}

function initIntro() {
  if (!introOverlay || !introVideo) return;

  const tryAutoPlay = () => {
    if (!isIntroOpen()) return;
    introVideo.muted = true;
    introVideo.defaultMuted = true;
    const p = introVideo.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (btnIntroPlay && isIntroOpen()) {
          btnIntroPlay.classList.remove('hidden');
        }
      });
    }
  };

  tryAutoPlay();

  introVideo.addEventListener('loadeddata', () => {
    if (introVideo.paused) tryAutoPlay();
  });
  introVideo.addEventListener('canplay', () => {
    if (introVideo.paused) tryAutoPlay();
  });
  introVideo.addEventListener('playing', () => {
    if (btnIntroPlay) btnIntroPlay.classList.add('hidden');
  });

  if (btnIntroPlay) {
    btnIntroPlay.addEventListener('click', (e) => {
      e.stopPropagation();
      introVideo.muted = true;
      introVideo.play().catch(() => {});
    });
  }

  introOverlay.addEventListener('click', (e) => {
    if (e.target === btnSkipIntro || e.target === btnIntroSound || e.target === btnIntroPlay) return;
    if (introVideo.paused) {
      introVideo.play().catch(() => {});
    }
  });

  introVideo.addEventListener('ended', closeIntro);
  if (btnSkipIntro) {
    btnSkipIntro.addEventListener('click', closeIntro);
  }
  if (btnIntroSound) {
    btnIntroSound.addEventListener('click', () => {
      introVideo.muted = !introVideo.muted;
      btnIntroSound.textContent = introVideo.muted ? '🔇 소리 켜기' : '🔊 소리 끄기';
    });
  }
}

initIntro();

// Input Handling (Keyboard + Touch)
window.addEventListener('keydown', (e) => {
  const code = e.code;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
    e.preventDefault();
  }
  keys.add(code);

  if (isIntroOpen()) {
    if (code === 'Enter' || code === 'Space' || code === 'Escape') {
      closeIntro();
    }
    return;
  }

  if (code === 'KeyM') {
    const muted = sound.toggleMute();
    btnMute.textContent = muted ? '🔇' : '🔊';
  }
  if ((code === 'KeyP' || code === 'Escape') && (gameState === 'playing' || gameState === 'paused')) {
    togglePause();
  }
  if ((code === 'Enter' || code === 'Space') && (gameState === 'start' || gameState === 'gameover')) {
    startGame();
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

canvas.addEventListener('touchstart', (e) => {
  if (gameState !== 'playing') return;
  const t = e.touches[0];
  touchControl.active = true;
  touchControl.startX = t.clientX;
  touchControl.startY = t.clientY;
  touchControl.dx = 0;
  touchControl.dy = 0;
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (!touchControl.active) return;
  const t = e.touches[0];
  const dx = t.clientX - touchControl.startX;
  const dy = t.clientY - touchControl.startY;
  const dist = Math.hypot(dx, dy);
  if (dist > 8) {
    touchControl.dx = dx / dist;
    touchControl.dy = dy / dist;
  }
}, { passive: true });

canvas.addEventListener('touchend', () => {
  touchControl.active = false;
  touchControl.dx = 0;
  touchControl.dy = 0;
});

// UI Buttons
btnStart.addEventListener('click', startGame);
btnRetry.addEventListener('click', startGame);
btnHome.addEventListener('click', goToStartScreen);
btnShare.addEventListener('click', shareRecord);
btnResume.addEventListener('click', togglePause);
btnRestartPause.addEventListener('click', startGame);
btnPause.addEventListener('click', togglePause);
btnMute.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
});

function startGame() {
  sound.init();
  setMapTheme(selectedMap);
  state = createInitialState();
  gameState = 'playing';
  startScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  hud.classList.remove('hidden');
  statusHud.classList.remove('hidden');
  nukeBanner.classList.add('hidden');
  bossHud.classList.add('hidden');
  bossCooldownBanner.classList.add('hidden');
  bossAlarmOverlay.classList.add('hidden');
  eventToast.classList.add('hidden');
  shareFeedback.classList.add('hidden');
  spawnInitialItems();
  lastFrameTime = performance.now();
}

function goToStartScreen() {
  gameState = 'start';
  state = null;
  gameoverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  hud.classList.add('hidden');
  statusHud.classList.add('hidden');
  bossAlarmOverlay.classList.add('hidden');
  startScreen.classList.remove('hidden');
  updateBestDisplays();
}

function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    pauseScreen.classList.remove('hidden');
  } else if (gameState === 'paused') {
    gameState = 'playing';
    pauseScreen.classList.add('hidden');
    lastFrameTime = performance.now();
  }
}

function drawWrappedText(cctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let curY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (cctx.measureText(testLine).width > maxWidth && line) {
      cctx.fillText(line, x, curY);
      line = words[i];
      curY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line) cctx.fillText(line, x, curY);
}

function generateRecordCardBlob() {
  return new Promise((resolve) => {
    const w = 720;
    const h = 920;
    const card = document.createElement('canvas');
    card.width = w;
    card.height = h;
    const cctx = card.getContext('2d');

    // 1. Background
    const bg = cctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0f172a');
    bg.addColorStop(1, '#070a10');
    cctx.fillStyle = bg;
    cctx.fillRect(0, 0, w, h);

    // Subtle grid
    cctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    cctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 32) {
      cctx.beginPath(); cctx.moveTo(gx, 0); cctx.lineTo(gx, h); cctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 32) {
      cctx.beginPath(); cctx.moveTo(0, gy); cctx.lineTo(w, gy); cctx.stroke();
    }

    // Outer neon border
    cctx.strokeStyle = '#4ade80';
    cctx.lineWidth = 4;
    cctx.strokeRect(16, 16, w - 32, h - 32);

    // 2. Header
    cctx.textAlign = 'center';
    cctx.fillStyle = '#f87171';
    cctx.font = 'bold 18px sans-serif';
    cctx.fillText('YOU WERE OVERRUN · SURVIVAL REPORT', w / 2, 66);

    cctx.fillStyle = '#ffffff';
    cctx.font = '900 54px sans-serif';
    cctx.fillText('ZOMBIE RUN', w / 2, 126);

    // 3. Character Sprite & Map Badge
    const charId = state.player.characterId || 'male';
    const charDef = (typeof CHARACTER_DEFS !== 'undefined' && CHARACTER_DEFS[charId]) || { name: '생존자' };
    const mapNames = { city: '🏙️ 시티맵', snow: '❄️ 설원맵', jungle: '🌴 정글맵' };
    const mapLabel = mapNames[selectedMap] || '🏙️ 시티맵';

    cctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    cctx.beginPath();
    cctx.roundRect(56, 152, w - 112, 116, 18);
    cctx.fill();
    cctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
    cctx.lineWidth = 2;
    cctx.stroke();

    const spr = getPixelSprite(charId);
    if (spr) {
      cctx.save();
      cctx.imageSmoothingEnabled = false;
      cctx.translate(132, 210);
      cctx.rotate(-0.35);
      const sc = 4.6;
      cctx.drawImage(spr, (-spr.width * sc) / 2, (-spr.height * sc) / 2, spr.width * sc, spr.height * sc);
      cctx.restore();
    }

    cctx.textAlign = 'left';
    cctx.fillStyle = '#4ade80';
    cctx.font = 'bold 26px sans-serif';
    cctx.fillText(charDef.name, 204, 202);
    cctx.fillStyle = '#94a3b8';
    cctx.font = 'bold 20px sans-serif';
    cctx.fillText(`전장: ${mapLabel}`, 204, 238);

    // 4. Parody Quote
    cctx.fillStyle = 'rgba(250, 204, 21, 0.09)';
    cctx.beginPath();
    cctx.roundRect(56, 290, w - 112, 92, 14);
    cctx.fill();
    cctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    cctx.lineWidth = 1.5;
    cctx.stroke();

    cctx.textAlign = 'center';
    cctx.fillStyle = '#fef08a';
    cctx.font = 'italic bold 20px sans-serif';
    const quote = gameoverQuoteEl.textContent || '“나는 생각한다, 고로 도망친다.”';
    drawWrappedText(cctx, quote, w / 2, 330, w - 160, 28);

    // 5. Main 4 Stats
    const lvLabel = state.level >= MAX_DIFFICULTY_LEVEL ? `LV.${state.level} MAX` : `LV.${state.level}`;
    const stats = [
      { label: '생존 시간', val: formatTime(state.elapsed), color: '#4ade80' },
      { label: '처치한 좀비', val: `${state.kills.toLocaleString()}마리`, color: '#ffffff' },
      { label: '최종 점수', val: state.score.toLocaleString(), color: '#38bdf8' },
      { label: '도달 난이도', val: lvLabel, color: '#fb923c' },
    ];
    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const bx = 56 + col * 314;
      const by = 406 + row * 124;
      cctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      cctx.beginPath();
      cctx.roundRect(bx, by, 294, 108, 16);
      cctx.fill();
      cctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
      cctx.stroke();

      cctx.fillStyle = '#94a3b8';
      cctx.font = 'bold 18px sans-serif';
      cctx.fillText(stats[i].label, bx + 147, by + 38);

      cctx.fillStyle = stats[i].color;
      cctx.font = '900 34px sans-serif';
      cctx.fillText(stats[i].val, bx + 147, by + 84);
    }

    // 6. Zombie Kill Breakdown
    const kills = [
      { label: '🧟 일반 좀비', val: state.killsByType.normal, color: '#4ade80' },
      { label: '⚡ 러너 좀비', val: state.killsByType.runner, color: '#facc15' },
      { label: '💪 브루트 좀비', val: state.killsByType.brute, color: '#f87171' },
    ];
    for (let i = 0; i < 3; i++) {
      const kx = 56 + i * 206;
      const ky = 668;
      cctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      cctx.beginPath();
      cctx.roundRect(kx, ky, 196, 94, 14);
      cctx.fill();
      cctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
      cctx.stroke();

      cctx.fillStyle = '#94a3b8';
      cctx.font = 'bold 17px sans-serif';
      cctx.fillText(kills[i].label, kx + 98, ky + 34);

      cctx.fillStyle = kills[i].color;
      cctx.font = '900 28px sans-serif';
      cctx.fillText(kills[i].val.toLocaleString(), kx + 98, ky + 74);
    }

    // 7. Footer CTA
    cctx.fillStyle = '#fbbf24';
    cctx.font = 'bold 24px sans-serif';
    cctx.fillText('👉 나보다 오래 버틸 수 있어?', w / 2, 830);

    cctx.fillStyle = '#64748b';
    cctx.font = '16px sans-serif';
    cctx.fillText(window.location.origin + window.location.pathname, w / 2, 868);

    card.toBlob((blob) => resolve(blob), 'image/png');
  });
}

async function shareRecord() {
  if (!state) return;
  const lvLabel = state.level >= MAX_DIFFICULTY_LEVEL ? `LV.${state.level} MAX` : `LV.${state.level}`;
  const shareUrl = window.location.href;
  const text =
    `🧟‍♂️ [ZOMBIE RUN] 생존 기록 공유!\n` +
    `⏱️ 생존 시간: ${formatTime(state.elapsed)} | 처치: ${state.kills.toLocaleString()}마리 (${lvLabel})\n` +
    `👉 나보다 오래 버틸 수 있어?\n${shareUrl}`;

  try {
    const blob = await generateRecordCardBlob();
    if (blob) {
      const file = new File([blob], 'zombie-run-record.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: 'ZOMBIE RUN — 내 생존 기록',
            text,
          });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      // 파일 공유 미지원(PC 등): PNG 이미지 자동 다운로드 + 텍스트 클립보드 복사
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'zombie-run-record.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch {}

  if (navigator.share) {
    try {
      await navigator.share({ title: 'ZOMBIE RUN — 내 생존 기록', text });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }

  try {
    await navigator.clipboard.writeText(text);
  } catch {}
  shareFeedback.classList.remove('hidden');
}

function triggerGameOver() {
  gameState = 'gameover';
  hud.classList.add('hidden');
  statusHud.classList.add('hidden');
  gameoverScreen.classList.remove('hidden');

  finalTimeEl.textContent = formatTime(state.elapsed);
  finalKillsEl.textContent = state.kills.toLocaleString();
  finalScoreEl.textContent = state.score.toLocaleString();
  finalLevelEl.textContent = state.level >= MAX_DIFFICULTY_LEVEL ? `LV.${state.level} MAX` : `LV.${state.level}`;

  gameoverQuoteEl.textContent = GAMEOVER_QUOTES[Math.floor(Math.random() * GAMEOVER_QUOTES.length)];
  killNormalEl.textContent = state.killsByType.normal.toLocaleString();
  killRunnerEl.textContent = state.killsByType.runner.toLocaleString();
  killBruteEl.textContent = state.killsByType.brute.toLocaleString();
  shareFeedback.classList.add('hidden');

  const { isNew } = saveBest(state.elapsed, state.score);
  newRecordBadge.classList.toggle('hidden', !isNew);
  updateBestDisplays();
}

// Item Spawning (기본무기=기관총, 드랍무기=화염/샷건/로켓/레일건, 부상자=동료 합류)
const PICKUP_POOL = [
  { kind: 'weapon', sub: 'shotgun', weight: 18, icon: '💥', label: '샷건', color: '#fb923c' },
  { kind: 'weapon', sub: 'double_shotgun', weight: 14, icon: '💢', label: '더블배럴 샷건', color: '#f97316' },
  { kind: 'weapon', sub: 'gatling', weight: 15, icon: '⚙️', label: '개틀링건', color: '#fde047' },
  { kind: 'weapon', sub: 'plasma', weight: 14, icon: '🔵', label: '플라즈마건', color: '#38bdf8' },
  { kind: 'weapon', sub: 'flamethrower', weight: 16, icon: '🔥', label: '화염방사기', color: '#f97316' },
  { kind: 'weapon', sub: 'rocket', weight: 15, icon: '🚀', label: '로켓런처', color: '#ef4444' },
  { kind: 'weapon', sub: 'railgun', weight: 14, icon: '⚡', label: '레일건', color: '#38bdf8' },
  { kind: 'ally', sub: 'wounded', weight: 20, icon: '🆘', label: '부상자', color: '#4ade80' },
  { kind: 'vehicle', sub: 'horse', weight: 16, icon: '🐎', label: '말', color: '#fbbf24' },
  { kind: 'vehicle', sub: 'car', weight: 14, icon: '🚗', label: '자동차', color: '#60a5fa' },
  { kind: 'vehicle', sub: 'tank', weight: 3, icon: '🛡️', label: '탱크', color: '#a3e635' },
  { kind: 'support', sub: 'drone', weight: 15, icon: '🛸', label: '전투 드론', color: '#38bdf8' },
  { kind: 'support', sub: 'scope', weight: 15, icon: '🔭', label: '망원경', color: '#4ade80' },
  { kind: 'support', sub: 'specops', weight: 13, icon: '🚁', label: '특수부대', color: '#84cc16' },
  { kind: 'special', sub: 'bomb', weight: 14, icon: '💣', label: '폭탄', color: '#f87171' },
  { kind: 'special', sub: 'nuke', weight: 6, icon: '☢️', label: '핵폭탄', color: '#fde047' },
  { kind: 'special', sub: 'cooldown', weight: 20, icon: '❄️', label: '난이도 다운', color: '#67e8f9' },
  { kind: 'repair', sub: 'repair', weight: 12, icon: '🔧', label: '수리 키트', color: '#4ade80' },
];

function pickWeightedItem() {
  const total = PICKUP_POOL.reduce((acc, it) => acc + it.weight, 0);
  let r = Math.random() * total;
  for (const item of PICKUP_POOL) {
    r -= item.weight;
    if (r <= 0) return item;
  }
  return PICKUP_POOL[0];
}

function spawnPickup(nearEscape = false) {
  const p = state.player;
  const itemDef = pickWeightedItem();

  let px = p.x;
  let py = p.y;
  let found = false;
  for (let attempt = 0; attempt < 10; attempt++) {
    const baseAngle = nearEscape
      ? p.escapeAngle + randRange(-1.0, 1.0)
      : randRange(0, Math.PI * 2);
    const dist = randRange(250, 480);
    const candX = p.x + Math.cos(baseAngle) * dist;
    const candY = p.y + Math.sin(baseAngle) * dist;
    if (isPointWalkable(candX, candY, 26)) {
      px = candX;
      py = candY;
      found = true;
      break;
    }
  }
  if (!found) return;

  state.pickups.push({
    x: px,
    y: py,
    radius: 20,
    kind: itemDef.kind,
    sub: itemDef.sub,
    icon: itemDef.icon,
    label: itemDef.label,
    color: itemDef.color,
    bobPhase: Math.random() * Math.PI * 2,
    ttl: 42,
  });
}

function spawnInitialItems() {
  spawnPickup(true);
}

// Zombie Spawning with Escape Corridor Guarantee
function pickZombieType() {
  const r = Math.random();
  const lv = state.level;
  const bruteChance = clamp((lv - 3) * 0.032, 0, 0.2);
  const runnerChance = clamp((lv - 1) * 0.05, 0.05, 0.34);
  if (r < bruteChance) return ZOMBIE_TYPES.brute;
  if (r < bruteChance + runnerChance) return ZOMBIE_TYPES.runner;
  return ZOMBIE_TYPES.normal;
}

function spawnZombie() {
  const p = state.player;
  // 최종 난이도(LV.10) 기준 기존 116마리 -> 5배(580마리) 대규모 호드 허용
  const maxZombies = Math.floor(28 + Math.pow(state.difficultyRatio, 1.15) * 552);
  if (state.zombies.length >= maxZombies) return;

  // 시야 안개 경계 바로 바깥에서 스폰 -> 모바일에서도 좀비가 늦지 않고 즉시 시야로 걸어나옴
  const spawnDist = state.visionOuter + randRange(35, 110);

  // 진행 방향(앞쪽)을 포함해 360도 전방위에서 스폰되도록 개선 (정면 ±10도 극소 폭만 제외)
  const tinyFrontGap = 0.17;
  const batchCount = 1 + Math.floor(state.difficultyRatio * 3);
  for (let b = 0; b < batchCount; b++) {
    if (state.zombies.length >= maxZombies) break;

    const type = pickZombieType();
    let zx = 0;
    let zy = 0;
    let valid = false;
    for (let attempt = 0; attempt < 8; attempt++) {
      let angle;
      if (attempt < 5 && p.isMoving && Math.random() < 0.55) {
        // 이동 중일 때 절반 이상은 진행 방향 전방(±10°~±85°)에서 출현!
        const side = Math.random() < 0.5 ? 1 : -1;
        angle = p.moveAngle + side * randRange(tinyFrontGap, 1.48);
      } else {
        angle = randRange(0, Math.PI * 2);
      }
      const dist = attempt < 6 ? spawnDist : randRange(320, 620);
      const candX = p.x + Math.cos(angle) * dist;
      const candY = p.y + Math.sin(angle) * dist;
      if (isPointWalkable(candX, candY, type.radius + 2)) {
        zx = candX;
        zy = candY;
        valid = true;
        break;
      }
    }
    if (!valid) continue;

    const hpMult = 1 + state.difficultyRatio * 0.95;
    const speedMult = 1 + state.difficultyRatio * 0.28;

    state.zombies.push({
      x: zx,
      y: zy,
      radius: type.radius,
      hp: type.hp * hpMult,
      maxHp: type.hp * hpMult,
      speed: type.speed * speedMult * randRange(0.92, 1.08),
      damage: type.damage,
      score: type.score,
      color: type.color,
      headColor: type.headColor,
      typeId: type.id,
      hitFlash: 0,
      vxKnock: 0,
      vyKnock: 0,
      wobble: Math.random() * Math.PI * 2,
      slideSign: Math.random() < 0.5 ? 1 : -1,
    });
  }
}

function spawnBoss() {
  const p = state.player;
  state.bossCount += 1;
  state.bossActive = true;

  // 맵 4면 끝자락 중 플레이어와 충분히 떨어진 위치에서 출현
  let bx = WORLD_MIN + 70;
  let by = WORLD_MIN + 70;
  let bestDist = -1;
  for (let attempt = 0; attempt < 8; attempt++) {
    const edge = Math.floor(Math.random() * 4);
    let cx, cy;
    if (edge === 0) {
      cx = WORLD_MIN + 70;
      cy = randRange(WORLD_MIN + 100, WORLD_MAX - 100);
    } else if (edge === 1) {
      cx = WORLD_MAX - 70;
      cy = randRange(WORLD_MIN + 100, WORLD_MAX - 100);
    } else if (edge === 2) {
      cx = randRange(WORLD_MIN + 100, WORLD_MAX - 100);
      cy = WORLD_MIN + 70;
    } else {
      cx = randRange(WORLD_MIN + 100, WORLD_MAX - 100);
      cy = WORLD_MAX - 70;
    }
    const d = Math.hypot(cx - p.x, cy - p.y);
    if (d > bestDist) {
      bestDist = d;
      bx = cx;
      by = cy;
    }
    if (d >= 750) break;
  }

  const bossHp = BOSS_BASE_HP + (state.bossCount - 1) * BOSS_HP_STEP;

  state.zombies.push({
    x: bx,
    y: by,
    radius: 132,
    hp: bossHp,
    maxHp: bossHp,
    speed: 74 + Math.min(20, (state.bossCount - 1) * 4),
    damage: 45,
    score: 1000 * state.bossCount,
    color: '#991b1b',
    headColor: '#450a0a',
    typeId: 'boss',
    isBoss: true,
    hitFlash: 0,
    vxKnock: 0,
    vyKnock: 0,
    wobble: 0,
    slideSign: 1,
  });

  state.bossAlarmTimer = 3.5;
  bossAlarmOverlay.classList.remove('hidden');
  sound.playBossAlarm();
  addShake(16, 0.6);
  state.flashColor = '#ef4444';
  state.flashAlpha = 0.28;
  showToast(`🚨 BOSS WAVE ${state.bossCount}! 맵 끝에서 초거대 보스 출현! (난이도 정지)`, 3.8);
  addFloatingText(p.x, p.y - 36, '🚨 BOSS AT MAP EDGE!', '#ef4444');
}

function dropBossLoot(bx, by) {
  for (let k = 0; k < 4; k++) {
    const itemDef = pickWeightedItem();
    const ang = (Math.PI * 2 * k) / 4 + randRange(-0.3, 0.3);
    const r = randRange(24, 52);
    const ix = clamp(bx + Math.cos(ang) * r, WORLD_MIN + 26, WORLD_MAX - 26);
    const iy = clamp(by + Math.sin(ang) * r, WORLD_MIN + 26, WORLD_MAX - 26);
    state.pickups.push({
      x: ix,
      y: iy,
      radius: 20,
      kind: itemDef.kind,
      sub: itemDef.sub,
      icon: itemDef.icon,
      label: itemDef.label,
      color: itemDef.color,
      bobPhase: Math.random() * Math.PI * 2,
      ttl: 55,
    });
  }
}

function callSpecOps(lx, ly) {
  const so = state.specOps;
  so.lzX = clamp(lx, WORLD_MIN + 70, WORLD_MAX - 70);
  so.lzY = clamp(ly, WORLD_MIN + 70, WORLD_MAX - 70);
  so.heliX = so.lzX - 540;
  so.heliY = so.lzY - 220;
  so.heliAngle = Math.atan2(so.lzY - so.heliY, so.lzX - so.heliX);
  so.phase = 'drop_in';
  so.phaseTimer = 1.35;
  so.timer = SPECOPS_DURATION;
  so.units = [];
  sound.playPickup('vehicle');
  showToast('🚁 치누크 헬기 접근 중! 특수부대 5명이 강하합니다!', 3.0);
  addFloatingText(so.lzX, so.lzY - 30, '🚁 CHINOOK INBOUND!', '#a3e635');
}

function deploySpecOpsSquad() {
  const so = state.specOps;
  so.units = [];
  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const ux = clamp(so.lzX + Math.cos(a) * 34, WORLD_MIN + 24, WORLD_MAX - 24);
    const uy = clamp(so.lzY + Math.sin(a) * 34, WORLD_MIN + 24, WORLD_MAX - 24);
    so.units.push({
      x: ux,
      y: uy,
      aimAngle: a,
      fireTimer: randRange(0.02, 0.14),
      muzzleFlashTimer: 0,
    });
  }
  showToast('🪖 특수부대 5명 전개 완료! 30초간 거점을 방어합니다!', 2.8);
}

// Explosions & Special Weapons
function explodeAt(x, y, radius, damage, isNuke = false) {
  sound.playExplosion(isNuke);
  addShake(isNuke ? 22 : 12, isNuke ? 0.65 : 0.32);

  state.rings.push({
    x,
    y,
    radius: 10,
    maxRadius: radius,
    life: isNuke ? 0.8 : 0.45,
    maxLife: isNuke ? 0.8 : 0.45,
    color: isNuke ? '#fef08a' : '#fb923c',
  });

  const particleCount = isNuke ? 75 : 32;
  for (let i = 0; i < particleCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = randRange(80, isNuke ? 560 : 340);
    state.particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      radius: randRange(3, isNuke ? 11 : 7),
      color: Math.random() < 0.5 ? '#f97316' : '#fde047',
      life: randRange(0.3, isNuke ? 0.95 : 0.55),
      maxLife: 0.95,
    });
  }

  for (let i = state.zombies.length - 1; i >= 0; i--) {
    const z = state.zombies[i];
    const d = Math.hypot(z.x - x, z.y - y);
    if (isNuke || d <= radius + z.radius) {
      const appliedDmg = z.isBoss ? Math.min(damage, isNuke ? 1200 : 550) : damage;
      damageZombie(i, appliedDmg, 0, 0, true);
    }
  }
}

function startNukeCountdown() {
  const p = state.player;
  if (state.nukeCountdownTimer > 0) {
    state.score += 300;
    addFloatingText(p.x, p.y - 34, '☢️ +300 BONUS!', '#fde047');
    return;
  }
  state.nukeCountdownTimer = 10.0;
  state.nukeBeepSec = 10;
  sound.playTone({ freq: 720, endFreq: 520, duration: 0.16, type: 'sine', gain: 0.1 });
  showToast('☢️ 핵폭탄 투하 요청! 10초 뒤 대폭발이 일어납니다!', 3.2);
  addFloatingText(p.x, p.y - 34, '☢️ NUKE IN 10s!', '#fde047');
}

function triggerNuke() {
  const p = state.player;
  state.nukePeaceTimer = NUKE_PEACE_DURATION;
  state.flashColor = '#fef9c3';
  state.flashAlpha = 0.92;
  explodeAt(p.x, p.y, 900, 99999, true);
  showToast('☢️ 핵폭탄 투하! 30초간 좀비가 나타나지 않습니다!', 3.8);
  addFloatingText(p.x, p.y - 34, '☢️ NUCLEAR STRIKE!', '#fde047');
}

function triggerBomb() {
  const p = state.player;
  state.flashColor = '#fed7aa';
  state.flashAlpha = 0.45;
  explodeAt(p.x, p.y, BOMB_BLAST_RADIUS, 9999, false);
  showToast('💣 폭탄 폭발! 주변 좀비 초토화!', 2.2);
  addFloatingText(p.x, p.y - 34, '💣 BOOM!', '#fb923c');
}

function damageZombie(index, amount, kx = 0, ky = 0, silent = false) {
  const z = state.zombies[index];
  if (!z) return;
  z.hp -= amount;
  z.hitFlash = 0.1;
  const knockMult = z.isBoss ? 0.08 : 1;
  z.vxKnock += kx * knockMult;
  z.vyKnock += ky * knockMult;

  if (z.hp <= 0) {
    state.kills += 1;
    if (state.killsByType[z.typeId] !== undefined) {
      state.killsByType[z.typeId] += 1;
    }
    state.score += z.score;
    if (!silent) sound.playKill();

    if (z.isBoss) {
      state.bossActive = false;
      state.bossCooldownTimer = BOSS_COOLDOWN_DURATION;
      state.nextBossTime = Math.max(state.nextBossTime + BOSS_INTERVAL, state.elapsed + BOSS_INTERVAL);

      // 사망 지점에 무작위 아이템 4개 드랍!
      dropBossLoot(z.x, z.y);

      sound.playExplosion(true);
      addShake(20, 0.6);
      state.flashColor = '#4ade80';
      state.flashAlpha = 0.35;
      addFloatingText(z.x, z.y - 36, '🎉 BOSS DEFEATED! +4 ITEMS!', '#4ade80');
      showToast(`🎉 초거대 보스 처치! 15초 정비 시간 & 아이템 4개 드랍!`, 3.8);

      // 보스 사망 파편 이펙트
      for (let i = 0; i < 40; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = randRange(70, 360);
        state.particles.push({
          x: z.x,
          y: z.y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          radius: randRange(4, 9),
          color: i % 2 === 0 ? '#84cc16' : '#ef4444',
          life: randRange(0.4, 0.9),
          maxLife: 0.9,
        });
      }
      state.zombies.splice(index, 1);
      return;
    }

    // 피 데칼 & 파티클
    if (state.decals.length < 180) {
      state.decals.push({
        x: z.x,
        y: z.y,
        radius: z.radius * randRange(0.8, 1.35),
        alpha: 0.42,
      });
    }
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = randRange(40, 170);
      state.particles.push({
        x: z.x,
        y: z.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        radius: randRange(2.5, 5),
        color: '#ef4444',
        life: randRange(0.2, 0.45),
        maxLife: 0.45,
      });
    }
    state.zombies.splice(index, 1);
  }
}

// Shooting (Randomly toward approaching zombies)
function firePlayerWeapon() {
  const p = state.player;
  const w = p.weapon;

  // 사정거리 내 가장 가까운 좀비(들) 우선 타겟팅 (거대 보스는 외곽 반경 고려)
  const maxCheckDist = w.range + 110;
  let target = null;
  let secondTarget = null;
  let minDist = Infinity;
  let secondDist = Infinity;
  for (let i = 0; i < state.zombies.length; i++) {
    const z = state.zombies[i];
    const d = Math.max(0, Math.hypot(z.x - p.x, z.y - p.y) - z.radius);
    if (d <= maxCheckDist) {
      if (d < minDist) {
        secondDist = minDist;
        secondTarget = target;
        minDist = d;
        target = z;
      } else if (d < secondDist) {
        secondDist = d;
        secondTarget = z;
      }
    }
  }

  if (!target) return false;

  const baseAngle = Math.atan2(target.y - p.y, target.x - p.x);
  p.aimAngle = baseAngle;
  p.muzzleFlashTimer = 0.065;

  // 탄피 배출 (화염방사기 제외)
  if (w.id !== 'flamethrower' && state.casings.length < 140) {
    const ejectAngle = baseAngle + Math.PI * 0.5 + randRange(-0.35, 0.35);
    const spd = randRange(75, 145);
    state.casings.push({
      x: p.x + Math.cos(baseAngle) * 10,
      y: p.y + Math.sin(baseAngle) * 10,
      vx: Math.cos(ejectAngle) * spd,
      vy: Math.sin(ejectAngle) * spd,
      rot: Math.random() * Math.PI * 2,
      vRot: randRange(-14, 14),
      life: 2.2,
      maxLife: 2.2,
    });
  }

  if (w.isDual) {
    // 여자 캐릭터 쌍권총: 동시에 2개의 타겟(1순위, 2순위)을 향해 각각 발사
    const targets = secondTarget ? [target, secondTarget] : [target, target];
    for (let tIdx = 0; tIdx < targets.length; tIdx++) {
      const tgt = targets[tIdx];
      const ang = Math.atan2(tgt.y - p.y, tgt.x - p.x) + randRange(-w.spread * 0.5, w.spread * 0.5);
      const sideOffset = (tIdx === 0 ? -1 : 1) * 6;
      const sx = p.x + Math.cos(ang) * (p.radius + 5) - Math.sin(ang) * sideOffset;
      const sy = p.y + Math.sin(ang) * (p.radius + 5) + Math.cos(ang) * sideOffset;
      state.bullets.push({
        x: sx,
        y: sy,
        prevX: sx - Math.cos(ang) * 4,
        prevY: sy - Math.sin(ang) * 4,
        vx: Math.cos(ang) * w.bulletSpeed,
        vy: Math.sin(ang) * w.bulletSpeed,
        damage: w.damage,
        rangeLeft: w.range,
        radius: w.radius,
        color: w.color,
        knockback: w.knockback,
        pierceLeft: w.pierce,
        isFlame: false,
        isCannon: false,
        blastRadius: 0,
        hitIds: new Set(),
      });
    }
    sound.playShoot('pistol');
    return true;
  }

  if (w.isRailgun) {
    // 레일건: 직선 경로 위 모든 좀비를 일렬 관통!
    const sx = p.x + Math.cos(baseAngle) * (p.radius + 8);
    const sy = p.y + Math.sin(baseAngle) * (p.radius + 8);
    const ex = sx + Math.cos(baseAngle) * w.range;
    const ey = sy + Math.sin(baseAngle) * w.range;
    const dx = ex - sx;
    const dy = ey - sy;
    const lenSq = dx * dx + dy * dy || 1;

    for (let j = state.zombies.length - 1; j >= 0; j--) {
      const z = state.zombies[j];
      const t = clamp(((z.x - sx) * dx + (z.y - sy) * dy) / lenSq, 0, 1);
      const projX = sx + t * dx;
      const projY = sy + t * dy;
      const d = Math.hypot(z.x - projX, z.y - projY);
      if (d <= z.radius + 14) {
        damageZombie(
          j,
          w.damage,
          Math.cos(baseAngle) * w.knockback,
          Math.sin(baseAngle) * w.knockback
        );
      }
    }

    state.beams.push({
      x1: sx,
      y1: sy,
      x2: ex,
      y2: ey,
      color: '#38bdf8',
      life: 0.2,
      maxLife: 0.2,
    });
    addShake(4, 0.08);
    sound.playShoot(w.id);
    return true;
  }

  for (let i = 0; i < w.pellets; i++) {
    const angle = baseAngle + randRange(-w.spread * 0.5, w.spread * 0.5);
    const spdMult = w.isDoubleBarrel ? (i < 7 ? 1.05 : 0.86) : 1;
    state.bullets.push({
      x: p.x + Math.cos(angle) * (p.radius + 6),
      y: p.y + Math.sin(angle) * (p.radius + 6),
      prevX: p.x + Math.cos(angle) * (p.radius + 2),
      prevY: p.y + Math.sin(angle) * (p.radius + 2),
      vx: Math.cos(angle) * w.bulletSpeed * spdMult,
      vy: Math.sin(angle) * w.bulletSpeed * spdMult,
      damage: w.damage,
      rangeLeft: w.range,
      radius: w.radius,
      color: w.color,
      knockback: w.knockback,
      pierceLeft: w.pierce,
      isFlame: Boolean(w.isFlame),
      isPlasma: Boolean(w.isPlasma),
      isCannon: Boolean(w.isRocket),
      blastRadius: w.blastRadius || 0,
      hitIds: new Set(),
    });
  }

  sound.playShoot(w.id);
  return true;
}

function fireTankCannon() {
  const p = state.player;
  if (!p.vehicle || p.vehicle.id !== 'tank' || state.zombies.length === 0) return false;

  let target = null;
  let minDist = Infinity;
  for (let i = 0; i < state.zombies.length; i++) {
    const z = state.zombies[i];
    const d = Math.hypot(z.x - p.x, z.y - p.y);
    if (d < 520 && d < minDist) {
      minDist = d;
      target = z;
    }
  }
  if (!target) return false;

  const angle = Math.atan2(target.y - p.y, target.x - p.x);
  p.aimAngle = angle;

  state.bullets.push({
    x: p.x + Math.cos(angle) * 32,
    y: p.y + Math.sin(angle) * 32,
    prevX: p.x + Math.cos(angle) * 26,
    prevY: p.y + Math.sin(angle) * 26,
    vx: Math.cos(angle) * 560,
    vy: Math.sin(angle) * 560,
    damage: VEHICLES.tank.cannonDamage,
    rangeLeft: 520,
    radius: 8,
    color: '#bef264',
    knockback: 180,
    pierceLeft: 1,
    isFlame: false,
    isCannon: true,
    blastRadius: VEHICLES.tank.cannonBlastRadius,
    hitIds: new Set(),
  });
  sound.playCannon();
  return true;
}

// Pickup Collection
function collectPickup(item) {
  const p = state.player;
  if (item.kind === 'weapon') {
    const w = WEAPONS[item.sub];
    p.weapon = w;
    p.weaponTimer = w.duration;
    sound.playPickup('weapon');
    showToast(`${w.icon} ${w.name} 장착! (${w.duration}초)`);
    addFloatingText(p.x, p.y - 26, `${w.icon} ${w.name}!`, item.color);
  } else if (item.kind === 'vehicle') {
    const v = VEHICLES[item.sub];
    p.vehicle = v;
    p.vehicleHp = v.maxHp;
    p.vehicleTimer = VEHICLE_DURATION;
    p.radius = v.radius;
    p.cannonTimer = 0.2;
    sound.playPickup('vehicle');
    showToast(`${v.icon} ${v.name} 탑승! (30초 제한)`);
    addFloatingText(p.x, p.y - 26, `${v.icon} ${v.name}!`, item.color);
  } else if (item.kind === 'support') {
    sound.playPickup('weapon');
    if (item.sub === 'drone') {
      if (!state.drone.active) {
        state.drone.x = p.x + 36;
        state.drone.y = p.y - 36;
      }
      state.drone.active = true;
      state.drone.timer = DRONE_DURATION;
      state.drone.fireTimer = 0.1;
      showToast(`🛸 전투 드론 출격! (${DRONE_DURATION}초간 함께 싸웁니다)`);
      addFloatingText(p.x, p.y - 26, '🛸 DRONE ONLINE!', '#38bdf8');
    } else if (item.sub === 'scope') {
      state.scopeTimer = SCOPE_DURATION;
      showToast(`🔭 망원경 장착! (${SCOPE_DURATION}초간 시야 대폭 확장)`);
      addFloatingText(p.x, p.y - 26, '🔭 VISION UP!', '#4ade80');
    } else if (item.sub === 'specops') {
      callSpecOps(item.x, item.y);
    }
  } else if (item.kind === 'ally') {
    sound.playPickup('vehicle');
    if (state.allies.length < 6) {
      state.allies.push({
        x: item.x,
        y: item.y,
        radius: 13,
        aimAngle: p.aimAngle,
        fireTimer: randRange(0.05, 0.25),
        muzzleFlashTimer: 0,
        walkPhase: Math.random() * Math.PI * 2,
      });
      showToast(`🤝 부상자 구출! 권총 동료가 합류했습니다! (총 ${state.allies.length}명)`);
      addFloatingText(p.x, p.y - 26, '🤝 +1 ALLY!', '#4ade80');
    } else {
      state.score += 150;
      addFloatingText(p.x, p.y - 26, '🤝 SQUAD FULL +150!', '#4ade80');
    }
  } else if (item.kind === 'repair') {
    sound.playPickup('heal');
    if (p.vehicle) {
      p.vehicleHp = Math.min(p.vehicle.maxHp, p.vehicleHp + 45);
      addFloatingText(p.x, p.y - 26, '🔧 차량 수리 +45!', '#4ade80');
      showToast('🔧 수리 키트로 탈것 내구도를 회복했습니다!', 1.8);
    } else {
      state.score += 100;
      addFloatingText(p.x, p.y - 26, '🔧 +100 PTS!', '#4ade80');
    }
  } else if (item.kind === 'special') {
    if (item.sub === 'bomb') {
      triggerBomb();
    } else if (item.sub === 'nuke') {
      startNukeCountdown();
    } else if (item.sub === 'cooldown') {
      state.difficultyTime = Math.max(0, state.difficultyTime - DIFFICULTY_STEP_SECONDS);
      state.difficultyRatio = clamp(state.difficultyTime / MAX_DIFFICULTY_TIME, 0, 1);
      state.level = Math.max(1, Math.min(MAX_DIFFICULTY_LEVEL, 1 + Math.floor(state.difficultyTime / DIFFICULTY_STEP_SECONDS)));
      sound.playPickup('heal');
      addFloatingText(p.x, p.y - 28, `❄️ 난이도 -1 (LV.${state.level})`, '#67e8f9');
      showToast(`❄️ 위협 레벨 1단계 하락! 현재 난이도 LV.${state.level}`, 2.4);
    }
  }
}

// Update Loop
function update(dt) {
  const p = state.player;

  // 1. Time Attack & Difficulty Progression (Steps every 15s, Paused during Boss, Caps at 135s)
  state.elapsed += dt;
  if (!state.bossActive) {
    state.difficultyTime = Math.min(MAX_DIFFICULTY_TIME, state.difficultyTime + dt);
    state.difficultyRatio = clamp(state.difficultyTime / MAX_DIFFICULTY_TIME, 0, 1);
    const nextLevel = Math.min(
      MAX_DIFFICULTY_LEVEL,
      1 + Math.floor(state.difficultyTime / DIFFICULTY_STEP_SECONDS)
    );
    if (nextLevel > state.level) {
      state.level = nextLevel;
      if (state.level >= MAX_DIFFICULTY_LEVEL) {
        showToast('🔥 최고 난이도 LV.10 MAX 도달! (난이도 고정)', 3.0);
      } else {
        showToast(`⚠️ 난이도 상승! LV.${state.level}`, 1.8);
      }
    }
  }

  if (state.bossAlarmTimer > 0) {
    state.bossAlarmTimer -= dt;
    if (state.bossAlarmTimer <= 0) {
      bossAlarmOverlay.classList.add('hidden');
    }
  }

  // 2. Player Movement (Only Direction Controlled)
  let ix = 0;
  let iy = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iy += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;

  if (touchControl.active && (touchControl.dx !== 0 || touchControl.dy !== 0)) {
    ix = touchControl.dx;
    iy = touchControl.dy;
  }

  const mag = Math.hypot(ix, iy);
  p.isMoving = mag > 0.05;
  const onIce = isPointOnIce(p.x, p.y);
  const speed = PLAYER_BASE_SPEED * (p.charSpeedMult || 1) * (p.vehicle ? p.vehicle.speedMult : 1) * (onIce ? 1.12 : 1);
  const targetVx = p.isMoving ? (ix / mag) * speed : 0;
  const targetVy = p.isMoving ? (iy / mag) * speed : 0;

  if (onIce) {
    // 설원 얼어붙은 호수 위: 관성이 강하게 유지되어 더 멀리 부드럽게 미끄러짐
    const iceLerp = Math.min(1, dt * 1.45);
    p.vx += (targetVx - p.vx) * iceLerp;
    p.vy += (targetVy - p.vy) * iceLerp;
  } else {
    p.vx = targetVx;
    p.vy = targetVy;
  }

  p.x += p.vx * dt;
  p.y += p.vy * dt;

  if (p.isMoving) {
    p.moveAngle = Math.atan2(iy, ix);
    p.walkPhase += dt * (p.vehicle ? 14 : 11);

    // 탈출구 방향을 플레이어 진행 방향 쪽으로 부드럽게 맞춤
    const diff = normalizeAngle(p.moveAngle - p.escapeAngle);
    p.escapeAngle = normalizeAngle(p.escapeAngle + diff * Math.min(1, dt * 4.5));
  }

  // 건물 및 강 지형 충돌 처리 (벽/강변 타고 부드럽게 이동)
  resolveWorldCollision(p, p.radius);

  // 탈것 주행 타이어 자국 / 말 먼지 이펙트
  if (p.isMoving && p.vehicle) {
    if ((p.vehicle.id === 'car' || p.vehicle.id === 'tank') && Math.random() < 0.55) {
      const perpX = -Math.sin(p.moveAngle) * (p.vehicle.id === 'tank' ? 18 : 13);
      const perpY = Math.cos(p.moveAngle) * (p.vehicle.id === 'tank' ? 18 : 13);
      if (state.skidMarks.length > 180) state.skidMarks.shift();
      state.skidMarks.push({
        x1: p.x + perpX,
        y1: p.y + perpY,
        x2: p.x - perpX,
        y2: p.y - perpY,
        angle: p.moveAngle,
        w: p.vehicle.id === 'tank' ? 8 : 5,
        life: 3.5,
        maxLife: 3.5,
      });
    } else if (p.vehicle.id === 'horse' && Math.random() < 0.35) {
      state.particles.push({
        x: p.x - Math.cos(p.moveAngle) * 18 + randRange(-6, 6),
        y: p.y - Math.sin(p.moveAngle) * 18 + randRange(-6, 6),
        vx: randRange(-18, 18),
        vy: randRange(-18, 18),
        radius: randRange(3, 6),
        color: 'rgba(180, 150, 110, 0.45)',
        life: 0.35,
        maxLife: 0.35,
      });
    }
  }

  if (p.invulnTimer > 0) p.invulnTimer -= dt;
  if (p.muzzleFlashTimer > 0) p.muzzleFlashTimer -= dt;

  // 3. Weapon & Vehicle Timers + Auto Nearest Shooting
  if (!p.weapon.isDefault) {
    p.weaponTimer -= dt;
    if (p.weaponTimer <= 0) {
      p.weapon = p.defaultWeapon;
      p.weaponTimer = 0;
      showToast(`${p.defaultWeapon.icon} ${p.defaultWeapon.name}(으)로 전환되었습니다.`, 1.6);
    }
  }

  p.fireTimer -= dt;
  if (p.fireTimer <= 0) {
    const fired = firePlayerWeapon();
    p.fireTimer = fired ? p.weapon.fireInterval : 0.08;
  }

  if (p.vehicle && p.vehicle.id === 'tank') {
    p.cannonTimer -= dt;
    if (p.cannonTimer <= 0) {
      const fired = fireTankCannon();
      p.cannonTimer = fired ? VEHICLES.tank.cannonInterval : 0.15;
    }
  }

  // 탈것 30초 제한시간 체크
  if (p.vehicle) {
    p.vehicleTimer -= dt;
    if (p.vehicleTimer <= 0) {
      const vName = p.vehicle.name;
      p.vehicle = null;
      p.vehicleHp = 0;
      p.vehicleTimer = 0;
      p.radius = PLAYER_RADIUS;
      p.invulnTimer = 0.9;
      showToast(`⏱️ ${vName} 탑승 시간이 만료되었습니다! (1방 즉사 주의)`, 2.2);
    }
  }

  // 전투 드론 AI (플레이어 추적 & 자동 사격)
  if (state.drone.active) {
    const d = state.drone;
    d.timer -= dt;
    if (d.timer <= 0) {
      d.active = false;
      showToast('🛸 전투 드론 배터리가 소진되었습니다.', 1.8);
    } else {
      d.orbitAngle += dt * 2.2;
      const targetX = p.x + Math.cos(d.orbitAngle) * 52;
      const targetY = p.y + Math.sin(d.orbitAngle) * 52;
      d.x += (targetX - d.x) * Math.min(1, dt * 8);
      d.y += (targetY - d.y) * Math.min(1, dt * 8);

      d.fireTimer -= dt;
      if (d.fireTimer <= 0) {
        let nearest = null;
        let minD = 360;
        for (let i = 0; i < state.zombies.length; i++) {
          const z = state.zombies[i];
          const distZ = Math.hypot(z.x - d.x, z.y - d.y);
          if (distZ < minD) {
            minD = distZ;
            nearest = z;
          }
        }
        if (nearest) {
          const ang = Math.atan2(nearest.y - d.y, nearest.x - d.x);
          d.aimAngle = ang;
          state.bullets.push({
            x: d.x + Math.cos(ang) * 10,
            y: d.y + Math.sin(ang) * 10,
            prevX: d.x,
            prevY: d.y,
            vx: Math.cos(ang) * 840,
            vy: Math.sin(ang) * 840,
            damage: 24,
            rangeLeft: 380,
            radius: 3.5,
            color: '#22d3ee',
            knockback: 55,
            pierceLeft: 1,
            isFlame: false,
            isCannon: false,
            hitIds: new Set(),
          });
          sound.playTone({ freq: 880, endFreq: 320, duration: 0.045, type: 'sine', gain: 0.03 });
          d.fireTimer = 0.25;
        } else {
          d.fireTimer = 0.08;
        }
      }
    }
  }

  // 동료(구출된 생존자) AI: 플레이어 추적 & 권총 자동 사격
  for (let i = 0; i < state.allies.length; i++) {
    const a = state.allies[i];
    if (a.muzzleFlashTimer > 0) a.muzzleFlashTimer -= dt;

    // 플레이어 주변 가까운 대열로 따라다님
    const formAngle = p.moveAngle + Math.PI + (i - (state.allies.length - 1) / 2) * 0.65;
    const formDist = 30 + Math.floor(i / 3) * 20;
    const targetX = p.x + Math.cos(formAngle) * formDist;
    const targetY = p.y + Math.sin(formAngle) * formDist;
    const dx = targetX - a.x;
    const dy = targetY - a.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 200) {
      // 안개 밖으로 밀려나지 않게 즉시 복귀
      a.x = targetX;
      a.y = targetY;
    } else if (dist > 5) {
      const spd = Math.min(dist * 5.5, PLAYER_BASE_SPEED * (p.vehicle ? p.vehicle.speedMult : 1.05));
      a.x += (dx / dist) * spd * dt;
      a.y += (dy / dist) * spd * dt;
      a.walkPhase += dt * 11;
    }
    resolveWorldCollision(a, a.radius);

    // 권총 자동 사격
    a.fireTimer -= dt;
    if (a.fireTimer <= 0) {
      let nearest = null;
      let minD = ALLY_PISTOL.range;
      for (let j = 0; j < state.zombies.length; j++) {
        const z = state.zombies[j];
        const dz = Math.hypot(z.x - a.x, z.y - a.y);
        if (dz < minD) {
          minD = dz;
          nearest = z;
        }
      }
      if (nearest) {
        const ang = Math.atan2(nearest.y - a.y, nearest.x - a.x);
        a.aimAngle = ang;
        a.muzzleFlashTimer = 0.05;
        state.bullets.push({
          x: a.x + Math.cos(ang) * 12,
          y: a.y + Math.sin(ang) * 12,
          prevX: a.x + Math.cos(ang) * 6,
          prevY: a.y + Math.sin(ang) * 6,
          vx: Math.cos(ang) * ALLY_PISTOL.bulletSpeed,
          vy: Math.sin(ang) * ALLY_PISTOL.bulletSpeed,
          damage: ALLY_PISTOL.damage,
          rangeLeft: ALLY_PISTOL.range,
          radius: 3.5,
          color: ALLY_PISTOL.color,
          knockback: ALLY_PISTOL.knockback,
          pierceLeft: 1,
          isFlame: false,
          isCannon: false,
          hitIds: new Set(),
        });
        a.fireTimer = ALLY_PISTOL.fireInterval;
      } else {
        a.fireTimer = 0.1;
      }
    }
  }

  // 치누크 헬기 & 특수부대 5명 작전 (고정 거점 기관총 방어 30초 후 회수)
  {
    const so = state.specOps;
    if (so.phase !== 'idle') {
      if (so.phase === 'drop_in') {
        so.phaseTimer -= dt;
        const t = 1 - clamp(so.phaseTimer / 1.35, 0, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        so.heliX = (so.lzX - 540) + 540 * ease;
        so.heliY = (so.lzY - 220) + 220 * ease;
        if (so.phaseTimer <= 0) {
          deploySpecOpsSquad();
          so.phase = 'drop_out';
          so.phaseTimer = 1.1;
        }
      } else if (so.phase === 'drop_out') {
        so.phaseTimer -= dt;
        so.heliX += Math.cos(so.heliAngle) * 520 * dt;
        so.heliY += Math.sin(so.heliAngle) * 520 * dt;
        if (so.phaseTimer <= 0) {
          so.phase = 'active';
        }
      } else if (so.phase === 'active') {
        so.timer -= dt;
        if (so.timer <= 0) {
          so.timer = 0;
          so.phase = 'extract_in';
          so.phaseTimer = 1.35;
          so.heliX = so.lzX - 540;
          so.heliY = so.lzY - 220;
          so.heliAngle = Math.atan2(so.lzY - so.heliY, so.lzX - so.heliX);
          showToast('🚁 회수 치누크 헬기 도착! 특수부대가 복귀합니다!', 2.6);
        }
      } else if (so.phase === 'extract_in') {
        so.phaseTimer -= dt;
        const t = 1 - clamp(so.phaseTimer / 1.35, 0, 1);
        const ease = 1 - Math.pow(1 - t, 3);
        so.heliX = (so.lzX - 540) + 540 * ease;
        so.heliY = (so.lzY - 220) + 220 * ease;
        if (so.phaseTimer <= 0) {
          so.units = [];
          so.phase = 'extract_out';
          so.phaseTimer = 1.2;
          addFloatingText(so.lzX, so.lzY - 28, '🚁 MISSION COMPLETE!', '#a3e635');
        }
      } else if (so.phase === 'extract_out') {
        so.phaseTimer -= dt;
        so.heliX += Math.cos(so.heliAngle) * 560 * dt;
        so.heliY += Math.sin(so.heliAngle) * 560 * dt;
        if (so.phaseTimer <= 0) {
          so.phase = 'idle';
        }
      }

      // 전개된 특수부대원 5명: 그 자리 고정 + 가장 가까운 좀비에게 기관총 사격
      for (let i = 0; i < so.units.length; i++) {
        const u = so.units[i];
        if (u.muzzleFlashTimer > 0) u.muzzleFlashTimer -= dt;
        u.fireTimer -= dt;
        if (u.fireTimer <= 0) {
          let nearest = null;
          let minD = 460;
          for (let j = 0; j < state.zombies.length; j++) {
            const z = state.zombies[j];
            const dz = Math.max(0, Math.hypot(z.x - u.x, z.y - u.y) - z.radius);
            if (dz < minD) {
              minD = dz;
              nearest = z;
            }
          }
          if (nearest) {
            const ang = Math.atan2(nearest.y - u.y, nearest.x - u.x) + randRange(-0.08, 0.08);
            u.aimAngle = ang;
            u.muzzleFlashTimer = 0.045;
            state.bullets.push({
              x: u.x + Math.cos(ang) * 14,
              y: u.y + Math.sin(ang) * 14,
              prevX: u.x + Math.cos(ang) * 8,
              prevY: u.y + Math.sin(ang) * 8,
              vx: Math.cos(ang) * 860,
              vy: Math.sin(ang) * 860,
              damage: 22,
              rangeLeft: 480,
              radius: 3.8,
              color: '#a3e635',
              knockback: 55,
              pierceLeft: 1,
              isFlame: false,
              isPlasma: false,
              isCannon: false,
              hitIds: new Set(),
            });
            u.fireTimer = 0.14;
          } else {
            u.fireTimer = 0.1;
          }
        }
      }
    }
  }

  // 망원경 시야 보간 (부드럽게 확장/축소)
  if (state.scopeTimer > 0) {
    state.scopeTimer = Math.max(0, state.scopeTimer - dt);
  }
  const targetInner = state.scopeTimer > 0 ? SCOPE_VISION_INNER : BASE_VISION_INNER;
  const targetOuter = state.scopeTimer > 0 ? SCOPE_VISION_OUTER : BASE_VISION_OUTER;
  state.visionInner += (targetInner - state.visionInner) * Math.min(1, dt * 4);
  state.visionOuter += (targetOuter - state.visionOuter) * Math.min(1, dt * 4);

  // 4. Boss Wave Trigger (Every 2 mins), Boss Cooldown (15s), Nuke Peace & Zombie Spawning
  if (!state.bossActive && state.elapsed >= state.nextBossTime) {
    spawnBoss();
  }

  if (state.bossCooldownTimer > 0) {
    state.bossCooldownTimer = Math.max(0, state.bossCooldownTimer - dt);
  }
  if (state.nukeCountdownTimer > 0) {
    state.nukeCountdownTimer = Math.max(0, state.nukeCountdownTimer - dt);
    const secCeil = Math.ceil(state.nukeCountdownTimer);
    if (secCeil < state.nukeBeepSec && secCeil > 0 && secCeil <= 5) {
      state.nukeBeepSec = secCeil;
      sound.playTone({ freq: 920, endFreq: 860, duration: 0.08, type: 'square', gain: 0.07 });
    }
    if (state.nukeCountdownTimer <= 0) {
      triggerNuke();
    }
  }
  if (state.nukePeaceTimer > 0) {
    state.nukePeaceTimer = Math.max(0, state.nukePeaceTimer - dt);
  }

  if (!state.bossActive && state.bossCooldownTimer <= 0 && state.nukePeaceTimer <= 0) {
    state.zombieSpawnTimer -= dt;
    if (state.zombieSpawnTimer <= 0) {
      spawnZombie();
      // 시간이 지날수록 폭발적으로 스폰 속도가 빨라지다 90초(MAX)에서 고정 (0.75s -> 0.11s)
      const interval = 0.75 - state.difficultyRatio * 0.64;
      state.zombieSpawnTimer = Math.max(0.11, interval);
    }
  }

  // 5. Item Spawning & Pickup (Improved frequency)
  state.itemSpawnTimer -= dt;
  if (state.itemSpawnTimer <= 0) {
    if (state.pickups.length < 4) {
      spawnPickup(Math.random() < 0.65);
    }
    state.itemSpawnTimer = randRange(7.5, 12.0);
  }

  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const it = state.pickups[i];
    it.bobPhase += dt * 3.5;
    it.ttl -= dt;
    const d = Math.hypot(it.x - p.x, it.y - p.y);
    if (d <= p.radius + it.radius + 6) {
      collectPickup(it);
      state.pickups.splice(i, 1);
      continue;
    }
    if (it.ttl <= 0 || d > 1500) {
      state.pickups.splice(i, 1);
    }
  }

  // 6. Bullets
  for (let i = state.bullets.length - 1; i >= 0; i--) {
    const b = state.bullets[i];
    b.prevX = b.x;
    b.prevY = b.y;
    const stepX = b.vx * dt;
    const stepY = b.vy * dt;
    b.x += stepX;
    b.y += stepY;
    b.rangeLeft -= Math.hypot(stepX, stepY);

    let removeBullet = b.rangeLeft <= 0;

    // 건물 벽에 맞으면 소멸 (강 위로는 통과)
    if (!removeBullet && isPointBlockedByBuilding(b.x, b.y)) {
      if (b.isCannon) {
        explodeAt(b.x, b.y, b.blastRadius, b.damage, false);
      }
      removeBullet = true;
    }

    if (!removeBullet) {
      for (let j = state.zombies.length - 1; j >= 0; j--) {
      const z = state.zombies[j];
      if (b.hitIds.has(z)) continue;
      const d = Math.hypot(z.x - b.x, z.y - b.y);
      if (d <= z.radius + b.radius) {
        b.hitIds.add(z);

        if (b.isCannon) {
          explodeAt(b.x, b.y, b.blastRadius, b.damage, false);
          removeBullet = true;
          break;
        } else {
          const bSpeed = Math.hypot(b.vx, b.vy) || 1;
          damageZombie(j, b.damage, (b.vx / bSpeed) * b.knockback, (b.vy / bSpeed) * b.knockback);
          b.pierceLeft -= 1;
          if (b.pierceLeft <= 0) {
            removeBullet = true;
            break;
          }
        }
      }
    }
    }

    if (removeBullet) {
      state.bullets.splice(i, 1);
    }
  }

  // 7. Zombies Movement (with Escape Corridor Steering) & Collision
  const escapeHalfCone = 0.62;
  for (let i = state.zombies.length - 1; i >= 0; i--) {
    const z = state.zombies[i];
    z.wobble += dt * 6;
    if (z.hitFlash > 0) z.hitFlash -= dt;

    const dx = p.x - z.x;
    const dy = p.y - z.y;
    const dist = Math.hypot(dx, dy) || 1;
    let dirX = dx / dist;
    let dirY = dy / dist;

    // 좀비가 플레이어의 탈출구 방향(콘) 안에 있으면 정면을 막지 않고 측면으로 비켜서 포위함 (단, 보스는 직진!)
    const angleFromPlayer = Math.atan2(z.y - p.y, z.x - p.x);
    const angleDiff = normalizeAngle(angleFromPlayer - p.escapeAngle);
    if (!z.isBoss && Math.abs(angleDiff) < escapeHalfCone && dist > 85 && dist < 420) {
      const sideSign = angleDiff >= 0 ? 1 : -1;
      const tangX = -dirY * sideSign;
      const tangY = dirX * sideSign;
      const steerStrength = 1.35 * (1 - Math.abs(angleDiff) / escapeHalfCone);
      dirX += tangX * steerStrength;
      dirY += tangY * steerStrength;
      const nMag = Math.hypot(dirX, dirY) || 1;
      dirX /= nMag;
      dirY /= nMag;
    }

    const prevX = z.x;
    const prevY = z.y;
    z.x += (dirX * z.speed + z.vxKnock) * dt;
    z.y += (dirY * z.speed + z.vyKnock) * dt;
    z.vxKnock *= Math.pow(0.02, dt);
    z.vyKnock *= Math.pow(0.02, dt);

    if (z.isBoss) {
      // 초거대 보스는 건물·강 지형지물을 모두 무시하고 직진! (맵 외곽 경계만 제한)
      z.x = clamp(z.x, WORLD_MIN + z.radius, WORLD_MAX - z.radius);
      z.y = clamp(z.y, WORLD_MIN + z.radius, WORLD_MAX - z.radius);

      // 보스가 지나가는 경로의 일반 좀비들을 밟아 죽임 (팀킬)
      for (let j = state.zombies.length - 1; j >= 0; j--) {
        const other = state.zombies[j];
        if (other.isBoss) continue;
        const od = Math.hypot(other.x - z.x, other.y - z.y);
        if (od < z.radius + other.radius - 4) {
          if (state.decals.length < 180) {
            state.decals.push({ x: other.x, y: other.y, radius: other.radius * 1.2, alpha: 0.48 });
          }
          for (let k = 0; k < 5; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = randRange(35, 140);
            state.particles.push({
              x: other.x,
              y: other.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: randRange(2.5, 4.5),
              color: '#ef4444',
              life: 0.35,
              maxLife: 0.35,
            });
          }
          state.zombies.splice(j, 1);
          if (j < i) i--;
        }
      }
    } else {
      // 일반 좀비: 건물/강 충돌 시 우회 슬라이드
      if (resolveWorldCollision(z, z.radius)) {
        const movedDist = Math.hypot(z.x - prevX, z.y - prevY);
        if (movedDist < z.speed * dt * 0.35) {
          const sDirX = -dirY * z.slideSign;
          const sDirY = dirX * z.slideSign;
          z.x += sDirX * z.speed * 0.85 * dt;
          z.y += sDirY * z.speed * 0.85 * dt;
          resolveWorldCollision(z, z.radius);
        }
      }

      // 너무 멀어진 일반 좀비는 정리
      if (dist > 1400) {
        state.zombies.splice(i, 1);
        continue;
      }
    }

    // 플레이어 / 탈것 충돌
    if (dist < p.radius + z.radius) {
      if (p.vehicle) {
        // 탈것으로 좀비 뭉개기!
        const v = p.vehicle;
        const pushAngle = Math.atan2(z.y - p.y, z.x - p.x);
        damageZombie(i, v.collisionDamage, Math.cos(pushAngle) * 260, Math.sin(pushAngle) * 260);
        p.vehicleHp -= z.damage * 0.45;
        addShake(4, 0.08);
        if (p.vehicleHp <= 0) {
          showToast(`💥 ${v.name} 파괴! 도보로 전환됩니다 (1방 즉사 주의!)`, 2.2);
          p.vehicle = null;
          p.vehicleHp = 0;
          p.radius = PLAYER_RADIUS;
          p.invulnTimer = 0.9;
        }
      } else if (p.invulnTimer <= 0) {
        if (state.allies.length > 0) {
          // 동료가 목숨을 대신해 먼저 희생!
          const sacrificed = state.allies.pop();
          p.invulnTimer = 1.1;
          sound.playHit();
          addShake(10, 0.25);
          state.flashColor = '#ef4444';
          state.flashAlpha = 0.38;

          // 희생된 동료 위치에 피 파티클 & 데칼
          if (state.decals.length < 180) {
            state.decals.push({ x: sacrificed.x, y: sacrificed.y, radius: 16, alpha: 0.55 });
          }
          for (let k = 0; k < 12; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = randRange(50, 190);
            state.particles.push({
              x: sacrificed.x,
              y: sacrificed.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: randRange(3, 5.5),
              color: '#ef4444',
              life: randRange(0.25, 0.5),
              maxLife: 0.5,
            });
          }

          addFloatingText(p.x, p.y - 28, '💔 동료 희생!', '#f87171');
          showToast(
            state.allies.length > 0
              ? `💔 동료가 대신 물렸습니다! (남은 동료 ${state.allies.length}명)`
              : '⚠️ 마지막 동료가 희생했습니다! 다음 피격 시 즉사합니다!',
            2.4
          );
        } else {
          // 탈것 미탑승 & 동료 없음 -> 1방 즉사!
          p.hp = 0;
          sound.playHit();
          addShake(14, 0.35);
          state.flashColor = '#ef4444';
          state.flashAlpha = 0.55;
          triggerGameOver();
          return;
        }
      }
    }
  }

  // 좀비 간 간단한 겹침 해소 (뭉침 방지, 보스 및 원거리 좀비 제외로 모바일 최적화)
  for (let i = 0; i < state.zombies.length; i++) {
    const a = state.zombies[i];
    if (a.isBoss) continue;
    if (Math.abs(a.x - p.x) > 650 || Math.abs(a.y - p.y) > 650) continue;
    for (let j = i + 1; j < Math.min(i + 8, state.zombies.length); j++) {
      const b = state.zombies[j];
      if (b.isBoss) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const minD = a.radius + b.radius;
      const dSq = dx * dx + dy * dy;
      if (dSq > 0.01 && dSq < minD * minD) {
        const d = Math.sqrt(dSq);
        const overlap = (minD - d) * 0.35;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * overlap;
        a.y -= ny * overlap;
        b.x += nx * overlap;
        b.y += ny * overlap;
      }
    }
  }

  // 8. Effects & Camera
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.pow(0.15, dt);
    pt.vy *= Math.pow(0.15, dt);
    pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }

  for (let i = state.casings.length - 1; i >= 0; i--) {
    const c = state.casings[i];
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vx *= Math.pow(0.03, dt);
    c.vy *= Math.pow(0.03, dt);
    c.rot += c.vRot * dt;
    c.vRot *= Math.pow(0.05, dt);
    c.life -= dt;
    if (c.life <= 0) state.casings.splice(i, 1);
  }

  for (let i = state.skidMarks.length - 1; i >= 0; i--) {
    const sk = state.skidMarks[i];
    sk.life -= dt;
    if (sk.life <= 0) state.skidMarks.splice(i, 1);
  }

  for (let i = state.rings.length - 1; i >= 0; i--) {
    const r = state.rings[i];
    r.life -= dt;
    const progress = 1 - r.life / r.maxLife;
    r.radius = r.maxRadius * progress;
    if (r.life <= 0) state.rings.splice(i, 1);
  }

  for (let i = state.beams.length - 1; i >= 0; i--) {
    state.beams[i].life -= dt;
    if (state.beams[i].life <= 0) state.beams.splice(i, 1);
  }

  for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
    const ft = state.floatingTexts[i];
    ft.y -= 32 * dt;
    ft.life -= dt;
    if (ft.life <= 0) state.floatingTexts.splice(i, 1);
  }

  if (state.toastTimer > 0) {
    state.toastTimer -= dt;
    if (state.toastTimer <= 0) eventToast.classList.add('hidden');
  }

  if (state.flashAlpha > 0) {
    state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.4);
  }

  if (state.shakeTime > 0) {
    state.shakeTime -= dt;
    if (state.shakeTime <= 0) state.shakePower = 0;
  }

  // Camera smooth follow
  state.camX += (p.x - state.camX) * Math.min(1, dt * 10);
  state.camY += (p.y - state.camY) * Math.min(1, dt * 10);

  updateHUD();
}

function updateHUD() {
  const p = state.player;
  hudTime.textContent = formatTime(state.elapsed);
  hudScore.textContent = `${state.kills} / ${state.score.toLocaleString()}`;

  const isMax = state.level >= MAX_DIFFICULTY_LEVEL;
  hudLevel.textContent = isMax ? `LV.${state.level} MAX` : `LV.${state.level}`;
  hudLevel.classList.toggle('maxed', isMax);
  hudDiffBar.style.width = `${Math.round(state.difficultyRatio * 100)}%`;

  const boss = state.zombies.find((z) => z.isBoss);
  if (boss) {
    bossHud.classList.remove('hidden');
    bossTitleEl.textContent = `🧬 MUTANT COLOSSUS (LV.${state.bossCount})`;
    bossHpText.textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
    bossHpBar.style.width = `${clamp((boss.hp / boss.maxHp) * 100, 0, 100)}%`;
  } else {
    bossHud.classList.add('hidden');
  }

  if (state.bossCooldownTimer > 0) {
    bossCooldownBanner.classList.remove('hidden');
    bossCooldownTimerEl.textContent = state.bossCooldownTimer.toFixed(1);
  } else {
    bossCooldownBanner.classList.add('hidden');
  }

  if (state.nukeCountdownTimer > 0) {
    nukeBanner.classList.remove('hidden');
    nukeBanner.innerHTML = `☢️ NUCLEAR INCOMING — DETONATION IN <span>${state.nukeCountdownTimer.toFixed(1)}</span>s`;
  } else if (state.nukePeaceTimer > 0) {
    nukeBanner.classList.remove('hidden');
    nukeBanner.innerHTML = `☢️ NUCLEAR PEACE — NO ZOMBIES: <span>${state.nukePeaceTimer.toFixed(1)}</span>s`;
  } else {
    nukeBanner.classList.add('hidden');
  }

  if (p.vehicle) {
    hudHpText.textContent = 'SAFE';
    hpPill.style.setProperty('--pct', 100);
    hpPill.style.setProperty('--ring-color', '#4ade80');
  } else if (state.allies.length > 0) {
    hudHpText.textContent = `+${state.allies.length}`;
    hpPill.style.setProperty('--pct', 100);
    hpPill.style.setProperty('--ring-color', '#4ade80');
  } else {
    hudHpText.textContent = p.hp > 0 ? '1HIT' : 'DEAD';
    hpPill.style.setProperty('--pct', p.hp > 0 ? 100 : 0);
    hpPill.style.setProperty('--ring-color', '#ef4444');
  }

  hudWeaponIcon.textContent = p.weapon.icon;
  if (p.weapon.isDefault) {
    hudWeaponTimer.textContent = '∞';
    weaponPill.style.setProperty('--pct', 100);
  } else {
    hudWeaponTimer.textContent = `${Math.ceil(p.weaponTimer)}s`;
    weaponPill.style.setProperty('--pct', clamp((p.weaponTimer / p.weapon.duration) * 100, 0, 100));
  }

  if (state.allies.length > 0) {
    allyPill.classList.remove('hidden');
    hudAllyCount.textContent = `${state.allies.length}명`;
    allyPill.style.setProperty('--pct', clamp((state.allies.length / 6) * 100, 0, 100));
  } else {
    allyPill.classList.add('hidden');
  }

  if (p.vehicle) {
    vehiclePill.classList.remove('hidden');
    hudVehicleIcon.textContent = p.vehicle.icon;
    const hpPct = clamp((p.vehicleHp / p.vehicle.maxHp) * 100, 0, 100);
    const timePct = clamp((p.vehicleTimer / VEHICLE_DURATION) * 100, 0, 100);
    hudVehicleHp.textContent = `${Math.max(0, Math.ceil(p.vehicleTimer))}s`;
    vehiclePill.style.setProperty('--pct', Math.min(hpPct, timePct));
  } else {
    vehiclePill.classList.add('hidden');
  }

  if (state.drone.active) {
    dronePill.classList.remove('hidden');
    hudDroneTimer.textContent = `${Math.ceil(state.drone.timer)}s`;
    dronePill.style.setProperty('--pct', clamp((state.drone.timer / DRONE_DURATION) * 100, 0, 100));
  } else {
    dronePill.classList.add('hidden');
  }

  if (state.scopeTimer > 0) {
    scopePill.classList.remove('hidden');
    hudScopeTimer.textContent = `${Math.ceil(state.scopeTimer)}s`;
    scopePill.style.setProperty('--pct', clamp((state.scopeTimer / SCOPE_DURATION) * 100, 0, 100));
  } else {
    scopePill.classList.add('hidden');
  }

  if (state.specOps.phase !== 'idle') {
    specopsPill.classList.remove('hidden');
    const sec = Math.max(0, Math.ceil(state.specOps.timer));
    hudSpecopsTimer.textContent = state.specOps.phase === 'active' ? `${sec}s` : '🚁';
    specopsPill.style.setProperty('--pct', clamp((state.specOps.timer / SPECOPS_DURATION) * 100, 0, 100));
  } else {
    specopsPill.classList.add('hidden');
  }
}

// Rendering
function render() {
  const { viewW, viewH } = resizeCanvas();
  const viewScale = getViewScale();
  const effW = viewW / viewScale;
  const effH = viewH / viewScale;

  if (!state) {
    ctx.save();
    ctx.scale(viewScale, viewScale);
    drawInfiniteMap(ctx, 0, 0, effW, effH, 0);
    ctx.restore();
    return;
  }

  let shakeX = 0;
  let shakeY = 0;
  if (state.shakeTime > 0) {
    shakeX = randRange(-state.shakePower, state.shakePower);
    shakeY = randRange(-state.shakePower, state.shakePower);
  }

  const cx = state.camX + shakeX;
  const cy = state.camY + shakeY;

  ctx.save();
  ctx.scale(viewScale, viewScale);

  drawInfiniteMap(ctx, cx, cy, effW, effH, state.nukePeaceTimer, state.elapsed);

  const toScreenX = (wx) => wx - cx + effW / 2;
  const toScreenY = (wy) => wy - cy + effH / 2;

  // Skid Marks (Tires / Tank treads)
  for (const sk of state.skidMarks) {
    const a = clamp(sk.life / sk.maxLife, 0, 1) * 0.35;
    ctx.strokeStyle = `rgba(15, 23, 42, ${a})`;
    ctx.lineWidth = sk.w;
    ctx.beginPath();
    ctx.arc(toScreenX(sk.x1), toScreenY(sk.y1), sk.w * 0.45, 0, Math.PI * 2);
    ctx.arc(toScreenX(sk.x2), toScreenY(sk.y2), sk.w * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Decals (blood stains with irregular splatter)
  for (const d of state.decals) {
    const sx = toScreenX(d.x);
    const sy = toScreenY(d.y);
    if (sx < -40 || sx > effW + 40 || sy < -40 || sy > effH + 40) continue;
    ctx.fillStyle = `rgba(110, 18, 22, ${d.alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, d.radius, 0, Math.PI * 2);
    ctx.arc(sx + d.radius * 0.45, sy - d.radius * 0.25, d.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brass Shell Casings
  for (const c of state.casings) {
    const sx = toScreenX(c.x);
    const sy = toScreenY(c.y);
    if (sx < -20 || sx > effW + 20 || sy < -20 || sy > effH + 20) continue;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(c.rot);
    ctx.globalAlpha = clamp(c.life / c.maxLife, 0, 1);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-2.5, -1, 5, 2);
    ctx.restore();
  }

  // Pickups (Glowing tactical crate / beacon)
  for (const it of state.pickups) {
    const sx = toScreenX(it.x);
    const sy = toScreenY(it.y) + Math.sin(it.bobPhase) * 4;
    if (sx < -60 || sx > effW + 60 || sy < -60 || sy > effH + 60) continue;

    ctx.save();
    // Floor shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(sx, sy + 12, it.radius * 0.85, it.radius * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Outer glow aura
    const aura = ctx.createRadialGradient(sx, sy, 4, sx, sy, it.radius * 1.9);
    aura.addColorStop(0, `${it.color}55`);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(sx, sy, it.radius * 1.9, 0, Math.PI * 2);
    ctx.fill();

    // Rotating dashed ring
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(state.elapsed * 1.8);
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, it.radius + 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Inner tactical badge
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(sx, sy, it.radius - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (it.kind === 'ally') {
      const wSpr = getPixelSprite('wounded');
      if (wSpr) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(wSpr, sx - 18, sy - 12, 36, 22);
      }
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🆘', sx, sy - 16);
    } else {
      ctx.font = '19px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(it.icon, sx, sy + 1);
    }
    ctx.restore();
  }

  // Zombies
  for (const z of state.zombies) {
    const sx = toScreenX(z.x);
    const sy = toScreenY(z.y);
    const cullPad = z.isBoss ? 190 : 60;
    if (sx < -cullPad || sx > effW + cullPad || sy < -cullPad || sy > effH + cullPad) continue;
    drawZombie(z, sx, sy);
  }

  // Player Tactical Flashlight / Ambient Glow
  {
    const px = toScreenX(state.player.x);
    const py = toScreenY(state.player.y);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.translate(px, py);
    ctx.rotate(state.player.aimAngle);
    const fl = ctx.createLinearGradient(0, 0, 260, 0);
    fl.addColorStop(0, 'rgba(224, 242, 254, 0.14)');
    fl.addColorStop(1, 'rgba(224, 242, 254, 0)');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.moveTo(8, -8);
    ctx.lineTo(260, -90);
    ctx.lineTo(260, 90);
    ctx.lineTo(8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Bullets (Additive Glowing tracers, flames, & Doom2 plasma orbs)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const b of state.bullets) {
    const sx = toScreenX(b.x);
    const sy = toScreenY(b.y);
    if (sx < -40 || sx > effW + 40 || sy < -40 || sy > effH + 40) continue;

    if (b.isFlame) {
      const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, b.radius * 1.9);
      grad.addColorStop(0, '#fef9c3');
      grad.addColorStop(0.4, '#f97316');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, b.radius * 1.9, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.isPlasma) {
      const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, b.radius * 2.1);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.35, '#bae6fd');
      grad.addColorStop(0.7, '#0284c7');
      grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, b.radius * 2.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (b.isCannon) {
      const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, b.radius * 2.2);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, '#bef264');
      grad.addColorStop(1, 'rgba(132, 204, 22, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, b.radius * 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const px = toScreenX(b.prevX ?? b.x);
      const py = toScreenY(b.prevY ?? b.y);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = b.radius * 1.05;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(sx, sy, b.radius * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // Railgun Beams (Additive Glow)
  if (state.beams.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const bm of state.beams) {
      const a = clamp(bm.life / bm.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 10 * a + 2;
      ctx.beginPath();
      ctx.moveTo(toScreenX(bm.x1), toScreenY(bm.y1));
      ctx.lineTo(toScreenX(bm.x2), toScreenY(bm.y2));
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * a + 1;
      ctx.beginPath();
      ctx.moveTo(toScreenX(bm.x1), toScreenY(bm.y1));
      ctx.lineTo(toScreenX(bm.x2), toScreenY(bm.y2));
      ctx.stroke();
    }
    ctx.restore();
  }

  // Allies (Rescued Survivors with Pistols)
  for (const al of state.allies) {
    drawAlly(al, toScreenX(al.x), toScreenY(al.y));
  }

  // Spec-Ops LZ & 5 Fixed Squad Members
  if (state.specOps.phase !== 'idle') {
    const so = state.specOps;
    const lzx = toScreenX(so.lzX);
    const lzy = toScreenY(so.lzY);
    ctx.save();
    ctx.strokeStyle = 'rgba(132, 204, 22, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(lzx, lzy, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    for (const u of so.units) {
      drawSpecOps(u, toScreenX(u.x), toScreenY(u.y));
    }
  }

  // Player / Vehicle
  drawPlayer(toScreenX(state.player.x), toScreenY(state.player.y));

  // Companion Drone
  if (state.drone.active) {
    drawDrone(toScreenX(state.drone.x), toScreenY(state.drone.y));
  }

  // Explosion Rings (Additive Glow)
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const r of state.rings) {
    const sx = toScreenX(r.x);
    const sy = toScreenY(r.y);
    const alpha = clamp(r.life / r.maxLife, 0, 1);
    ctx.strokeStyle = r.color;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 9 * alpha + 2;
    ctx.beginPath();
    ctx.arc(sx, sy, r.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = r.color;
    ctx.globalAlpha = alpha * 0.22;
    ctx.fill();
  }
  ctx.restore();

  // Particles (Crisp Pixel Squares)
  for (const pt of state.particles) {
    const sx = Math.round(toScreenX(pt.x));
    const sy = Math.round(toScreenY(pt.y));
    const sz = Math.max(2, Math.round(pt.radius * 1.6));
    ctx.save();
    ctx.globalAlpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.fillStyle = pt.color;
    ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
    ctx.restore();
  }

  // Fog of War (일정 반경 밖을 가리는 짙은 안개)
  {
    const px = toScreenX(state.player.x);
    const py = toScreenY(state.player.y);
    const fogGrad = ctx.createRadialGradient(
      px,
      py,
      state.visionInner,
      px,
      py,
      state.visionOuter
    );
    fogGrad.addColorStop(0, 'rgba(5, 8, 14, 0)');
    fogGrad.addColorStop(0.6, 'rgba(5, 8, 14, 0.72)');
    fogGrad.addColorStop(1, 'rgba(5, 8, 14, 0.96)');
    ctx.fillStyle = fogGrad;
    ctx.fillRect(0, 0, effW, effH);
  }

  // Floating Texts (rendered above fog for readability)
  for (const ft of state.floatingTexts) {
    const sx = toScreenX(ft.x);
    const sy = toScreenY(ft.y);
    ctx.save();
    ctx.globalAlpha = clamp(ft.life / ft.maxLife, 0, 1);
    ctx.font = 'bold 15px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.lineWidth = 3;
    ctx.strokeText(ft.text, sx, sy);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, sx, sy);
    ctx.restore();
  }

  // Off-screen / Fog-obscured Boss Location Marker (Rendered above Fog!)
  drawItemIndicators(toScreenX, toScreenY, effW, effH);

  // Chinook Helicopter (Flying above Fog)
  if (state.specOps.phase === 'drop_in' || state.specOps.phase === 'drop_out' || state.specOps.phase === 'extract_in' || state.specOps.phase === 'extract_out') {
    drawChinook(toScreenX(state.specOps.heliX), toScreenY(state.specOps.heliY), state.specOps.heliAngle);
  }
  for (const z of state.zombies) {
    if (!z.isBoss) continue;
    const sx = toScreenX(z.x);
    const sy = toScreenY(z.y);
    const distToPlayer = Math.hypot(z.x - state.player.x, z.y - state.player.y);
    if (distToPlayer < state.visionOuter - 20 && sx >= 30 && sx <= effW - 30 && sy >= 30 && sy <= effH - 30) {
      continue;
    }
    const margin = 44;
    const angle = Math.atan2(sy - effH / 2, sx - effW / 2);
    const ix = clamp(sx, margin, effW - margin);
    const iy = clamp(sy, margin + 64, effH - margin - 64);
    const pulse = 1 + Math.sin(state.elapsed * 8) * 0.1;

    ctx.save();
    ctx.translate(ix, iy);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = 'rgba(127, 29, 29, 0.94)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🧬', 0, -1);

    ctx.font = 'bold 9px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(`${Math.round(distToPlayer / 10)}m`, 0, 13);

    ctx.rotate(angle);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(27, 0);
    ctx.lineTo(19, -7);
    ctx.lineTo(19, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Screen flash
  if (state.flashAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = state.flashAlpha;
    ctx.fillStyle = state.flashColor;
    ctx.fillRect(0, 0, effW, effH);
    ctx.restore();
  }

  ctx.restore(); // end viewScale
}

function drawSpecOps(u, sx, sy) {
  const spr = getPixelSprite('specops');
  const rx = Math.round(sx);
  const ry = Math.round(sy);

  ctx.save();
  ctx.translate(rx, ry);
  ctx.imageSmoothingEnabled = false;

  ctx.strokeStyle = 'rgba(163, 230, 53, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(-10, 4, 20, 8);

  ctx.save();
  ctx.rotate(u.aimAngle);
  // 기관총
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(8, -3, 18, 6);
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(14, 2, 5, 4);
  if (u.muzzleFlashTimer > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(26, -3, 6, 6);
  }
  if (spr) {
    const scale = 2.25;
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  }
  ctx.restore();
  ctx.restore();
}

function drawChinook(sx, sy, angle) {
  ctx.save();
  ctx.translate(sx, sy);

  // 바닥 그림자
  ctx.save();
  ctx.translate(18, 28);
  ctx.rotate(angle);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.rotate(angle);

  // 치누크 동체 (올리브 그린 탠덤 로터 헬기)
  ctx.fillStyle = '#365314';
  ctx.strokeStyle = '#84cc16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-44, -14, 88, 28, 12);
  ctx.fill();
  ctx.stroke();

  // 조종석 유리
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.roundRect(26, -10, 14, 20, 6);
  ctx.fill();

  // 후방 램프 도어
  ctx.fillStyle = '#1f2937';
  ctx.fillRect(-44, -8, 10, 16);

  // 앞/뒤 2개의 거대한 회전 로터 (치누크 시그니처)
  const rot = state.elapsed * 26;
  for (const rx of [-28, 28]) {
    ctx.save();
    ctx.translate(rx, 0);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(rot + (rx > 0 ? 0.6 : 0));
    ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
    ctx.fillRect(-34, -2, 68, 4);
    ctx.fillRect(-2, -34, 4, 68);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawAlly(al, sx, sy) {
  const spr = getPixelSprite('ally');
  const rx = Math.round(sx);
  const ry = Math.round(sy);

  ctx.save();
  ctx.translate(rx, ry);
  ctx.imageSmoothingEnabled = false;

  // 밝은 아군 식별 링 (어둠 속에서도 동료 위치가 한눈에 보이도록)
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(-10, 4, 20, 8);

  ctx.save();
  ctx.rotate(al.aimAngle);
  // 권총
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(8, -2, 11, 4);
  if (al.muzzleFlashTimer > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(19, -3, 5, 6);
  }
  if (spr) {
    const scale = 2.2;
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  }
  ctx.restore();

  // 머리 위 작은 아군 표시 점
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(-3, -22, 6, 4);

  ctx.restore();
}

function drawDrone(sx, sy) {
  const d = state.drone;
  const hover = Math.sin(state.elapsed * 8) * 3;
  const spr = getPixelSprite('drone');

  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy + hover));
  ctx.imageSmoothingEnabled = false;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(-8, 14 - hover, 16, 5);

  ctx.rotate(d.aimAngle);
  if (spr) {
    const scale = 2.1;
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  }
  ctx.restore();
}

function drawZombie(z, sx, sy) {
  const angle = Math.atan2(state.player.y - z.y, state.player.x - z.x);
  const r = z.radius;
  const flash = z.hitFlash > 0;
  const frame = Math.floor(z.wobble * 1.1) % 2;
  const sprKey = z.isBoss ? 'zombie_boss' : `zombie_${z.typeId}_w${frame}`;
  const spr = getPixelSprite(sprKey, flash);

  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.imageSmoothingEnabled = false;

  if (z.isBoss) {
    // 초거대 보스 (기존 대비 3배 크기 + 거대 촉수 + 독성/핏빛 오라)
    const pulse = 1 + Math.sin(state.elapsed * 6) * 0.08;
    const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.45 * pulse);
    aura.addColorStop(0, 'rgba(132, 204, 22, 0.28)');
    aura.addColorStop(0.6, 'rgba(153, 27, 27, 0.28)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.45 * pulse, 0, Math.PI * 2);
    ctx.fill();

    // Pixel Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.fillRect(-r * 0.9, r * 0.35, r * 1.8, r * 0.8);

    ctx.rotate(angle + Math.sin(z.wobble * 0.6) * 0.08);

    // 꿈틀거리는 6개의 거대한 촉수
    for (let t = 0; t < 6; t++) {
      const baseA = ((t - 2.5) / 3) * 0.95;
      const wriggle = Math.sin(state.elapsed * 8 + t * 1.7) * 0.22;
      ctx.save();
      ctx.rotate(baseA + wriggle);
      ctx.fillStyle = flash ? '#ffffff' : (t % 2 === 0 ? '#7f1d1d' : '#db2777');
      ctx.fillRect(r * 0.5, -10, r * 0.72, 20);
      ctx.fillStyle = flash ? '#fef08a' : '#84cc16';
      ctx.fillRect(r * 1.12, -8, 16, 16);
      ctx.restore();
    }

    if (spr) {
      const scale = 12.2;
      const dw = spr.width * scale;
      const dh = spr.height * scale;
      ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
    }
    ctx.restore();
    return;
  }

  // Pixel Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(-r * 0.75, r * 0.25, r * 1.5, r * 0.7);

  // 걷는 느낌의 좌우 몸통 흔들림 + 보행 바운스
  const walkBob = Math.sin(z.wobble * 2.2) * 1.6;
  ctx.translate(0, walkBob);
  ctx.rotate(angle + Math.sin(z.wobble * 1.3) * 0.16);

  if (spr) {
    const scale = z.typeId === 'brute' ? 2.85 : z.typeId === 'runner' ? 2.15 : 2.4;
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  }

  ctx.restore();

  // Brute HP bar
  if (z.typeId === 'brute' && z.hp < z.maxHp) {
    const bw = 36;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(sx - bw / 2, sy - r - 12, bw, 5);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(sx - bw / 2 + 1, sy - r - 11, (bw - 2) * clamp(z.hp / z.maxHp, 0, 1), 3);
  }
}

function drawPlayer(sx, sy) {
  const p = state.player;
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0 && !p.vehicle) {
    return;
  }

  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.imageSmoothingEnabled = false;

  // Pixel Drop Shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(-p.radius * 0.85, p.radius * 0.3, p.radius * 1.7, p.radius * 0.75);

  if (p.vehicle) {
    ctx.save();
    ctx.rotate(p.moveAngle);
    const v = p.vehicle;

    if (v.id === 'car') {
      const coneGrad = ctx.createLinearGradient(26, 0, 175, 0);
      coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.35)');
      coneGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(26, -11);
      ctx.lineTo(175, -52);
      ctx.lineTo(175, 52);
      ctx.lineTo(26, 11);
      ctx.closePath();
      ctx.fill();
    }

    const vKey = v.id === 'tank' ? 'tank_hull' : v.id;
    const vSpr = getPixelSprite(vKey);
    if (vSpr) {
      const scale = v.id === 'horse' ? 2.6 : 2.9;
      const dw = vSpr.width * scale;
      const dh = vSpr.height * scale;
      ctx.drawImage(vSpr, -dw / 2, -dh / 2, dw, dh);
    }
    ctx.restore();

    if (v.id === 'tank') {
      ctx.save();
      ctx.rotate(p.aimAngle);
      const tSpr = getPixelSprite('tank_turret');
      if (tSpr) {
        const scale = 2.9;
        const dw = tSpr.width * scale;
        const dh = tSpr.height * scale;
        ctx.drawImage(tSpr, -16, -dh / 2, dw, dh);
      }
      ctx.restore();
    }
  }

  // Rider / Foot Soldier Pixel Sprite
  ctx.save();
  ctx.rotate(p.aimAngle);

  // Walking pixel boots (when on foot)
  if (!p.vehicle && p.isMoving) {
    const stride = Math.round(Math.sin(p.walkPhase) * 5);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(stride - 3, -9, 6, 4);
    ctx.fillRect(-stride - 3, 5, 6, 4);
  }

  // Cat animated pixel tail
  if (p.characterId === 'cat') {
    const tailWag = Math.round(Math.sin(state.elapsed * 9) * 3);
    ctx.fillStyle = '#0b0f17';
    ctx.fillRect(-24, -2 + tailWag, 10, 6);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-23, -1 + tailWag, 8, 4);
  }

  // Weapon pixel model
  const wid = p.weapon.id;
  if (wid === 'shotgun' || wid === 'double_shotgun') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(6, -3, 10, 6);
    ctx.fillStyle = '#cbd5e1';
    if (wid === 'double_shotgun') {
      ctx.fillRect(12, -4, 17, 3);
      ctx.fillRect(12, 1, 17, 3);
    } else {
      ctx.fillRect(12, -2, 16, 4);
    }
  } else if (wid === 'gatling') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, -5, 14, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(18, -4, 14, 2);
    ctx.fillRect(18, -1, 14, 2);
    ctx.fillRect(18, 2, 14, 2);
  } else if (wid === 'plasma') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(6, -4, 22, 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(12, -3, 12, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(26, -2, 4, 4);
  } else if (wid === 'flamethrower') {
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(-14, -9, 8, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(8, -3, 20, 6);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(26, -2, 4, 4);
  } else if (wid === 'rocket') {
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(-4, -5, 28, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(22, -4, 5, 8);
  } else if (wid === 'railgun') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(6, -4, 24, 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(12, -2, 18, 4);
  } else if (wid === 'dual_pistol') {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(10, -10, 12, 4);
    ctx.fillRect(10, 6, 12, 4);
  } else if (wid === 'pistol') {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(10, -2, 12, 4);
  } else {
    // 기본 기관총
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(8, -4, 22, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(14, 3, 6, 5);
  }

  // Muzzle Flash (Pixel Burst)
  if (p.muzzleFlashTimer > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(26, -5, 8, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, -2, 6, 4);
  }

  const charSpr = getPixelSprite(p.characterId || 'male');
  if (charSpr) {
    const scale = p.vehicle ? 1.8 : 2.5;
    const dw = charSpr.width * scale;
    const dh = charSpr.height * scale;
    ctx.drawImage(charSpr, -dw / 2, -dh / 2, dw, dh);
  }

  ctx.restore();
  ctx.restore();
}

function drawItemIndicators(toScreenX, toScreenY, viewW, viewH) {
  const margin = 38;
  for (const it of state.pickups) {
    const sx = toScreenX(it.x);
    const sy = toScreenY(it.y);
    if (sx >= 20 && sx <= viewW - 20 && sy >= 20 && sy <= viewH - 20) continue;

    const angle = Math.atan2(sy - viewH / 2, sx - viewW / 2);
    const ix = clamp(sx, margin, viewW - margin);
    const iy = clamp(sy, margin + 45, viewH - margin - 45);

    ctx.save();
    ctx.translate(ix, iy);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = it.color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.font = '14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(it.icon, 0, 1);

    // Small direction tip
    ctx.rotate(angle);
    ctx.fillStyle = it.color;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(15, -5);
    ctx.lineTo(15, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function loop(now) {
  if (!lastFrameTime) lastFrameTime = now;
  const dt = Math.min(0.05, (now - lastFrameTime) / 1000);
  lastFrameTime = now;

  if (gameState === 'playing') {
    update(dt);
  }
  render();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
