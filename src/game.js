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
const killCarrierEl = document.getElementById('kill-carrier');
const usedItemsListEl = document.getElementById('used-items-list');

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
const soloScreen = document.getElementById('solo-screen');
const btnSoloGo = document.getElementById('btn-solo-go');
const btnCloseSolo = document.getElementById('btn-close-solo');
const btnShare = document.getElementById('btn-share');
const shareFeedback = document.getElementById('share-feedback');
const btnRetry = document.getElementById('btn-retry');
const btnHome = document.getElementById('btn-home');
const btnHomePause = document.getElementById('btn-home-pause');
const btnResume = document.getElementById('btn-resume');
const btnRestartPause = document.getElementById('btn-restart-pause');
const btnManual = document.getElementById('btn-manual');
const manualScreen = document.getElementById('manual-screen');
const btnCloseManual = document.getElementById('btn-close-manual');
const btnRanking = document.getElementById('btn-ranking');
const rankingScreen = document.getElementById('ranking-screen');
const btnCloseRanking = document.getElementById('btn-close-ranking');
const newsTickerBtn = document.getElementById('news-ticker-btn');
const newsTickerBadge = document.getElementById('news-ticker-badge');
const newsTickerText = document.getElementById('news-ticker-text');
const changelogScreen = document.getElementById('changelog-screen');
const changelogListEl = document.getElementById('changelog-list');
const btnCloseChangelog = document.getElementById('btn-close-changelog');
const rankingListEl = document.getElementById('ranking-list');
const rankingSourceNote = document.getElementById('ranking-source-note');
const rankingModeTabs = document.getElementById('ranking-mode-tabs');
const rankingSortTabs = document.getElementById('ranking-sort-tabs');
const rankSubmitName = document.getElementById('rank-submit-name');
const btnSubmitRank = document.getElementById('btn-submit-rank');
const rankSubmitFeedback = document.getElementById('rank-submit-feedback');
const btnMute = document.getElementById('btn-mute');
const btnPause = document.getElementById('btn-pause');

// Multiplayer Lobby Elements
const btnMulti = document.getElementById('btn-multi');
const multiScreen = document.getElementById('multi-screen');
const multiErrorEl = document.getElementById('multi-error');
const multiEntryView = document.getElementById('multi-entry-view');
const multiRoomView = document.getElementById('multi-room-view');
const multiNicknameInput = document.getElementById('multi-nickname');
const soloNicknameInput = document.getElementById('solo-nickname');
const startTop5TitleEl = document.getElementById('top5-title');
const startTop5DotsEl = document.getElementById('top5-dots');
const startTop5ListEl = document.getElementById('top5-list');
const btnQuickMatch = document.getElementById('btn-quick-match');
const btnCreateRoom = document.getElementById('btn-create-room');
const multiCodeInput = document.getElementById('multi-code-input');
const btnJoinRoom = document.getElementById('btn-join-room');
const btnCloseMulti = document.getElementById('btn-close-multi');
const multiRoomCodeEl = document.getElementById('multi-room-code');
const btnCopyInvite = document.getElementById('btn-copy-invite');
const multiCopyFeedback = document.getElementById('multi-copy-feedback');
const multiMapSelect = document.getElementById('multi-map-select');
const multiPlayerList = document.getElementById('multi-player-list');
const btnMultiReady = document.getElementById('btn-multi-ready');
const btnMultiStart = document.getElementById('btn-multi-start');
const btnMultiLeave = document.getElementById('btn-multi-leave');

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
    runToken: null,
    antiCheat: {
      startedWallMs: performance.now(),
      webdriver: Boolean(navigator.webdriver),
      untrustedInputs: 0,
      humanInputs: 0,
      pausedMs: 0,
    },
    openingFadeTimer: 0.65,
    openingBannerTimer: 3.45,
    dyingTimer: 0,
    difficultyTime: 0,
    score: 0,
    kills: 0,
    killsByType: { normal: 0, runner: 0, brute: 0, carrier: 0 },
    usedItems: [],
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
    itemSpawnTimer: 3.0,

    drone: {
      active: false,
      type: 'basic', // 'basic' | 'rocket' | 'lightning'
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
      characterId: getActiveCharacterId(),
      charSpeedMult: (CHARACTER_TRAITS[getActiveCharacterId()] || CHARACTER_TRAITS.male).speedMult,
      defaultWeapon: WEAPONS[(CHARACTER_TRAITS[getActiveCharacterId()] || CHARACTER_TRAITS.male).defaultWeapon],
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      hasArmor: false,
      moveAngle: 0,
      aimAngle: 0,
      isMoving: false,
      invulnTimer: 0,
      escapeAngle: 0,

      weapon: WEAPONS[(CHARACTER_TRAITS[getActiveCharacterId()] || CHARACTER_TRAITS.male).defaultWeapon],
      weaponTimer: 0,
      fireTimer: 0,
      muzzleFlashTimer: 0,

      vehicle: null,
      vehicleHp: 0,
      vehicleTimer: 0,
      cannonTimer: 0,
      walkPhase: 0,
      dead: false,
      revivesUsed: 0,
      chatText: '',
      chatTimer: 0,
    },
    chatWheelOpen: false,
    chatWheelHover: -1,

    nextEntityId: 1,
    remotePlayers: new Map(),
    multi: {
      enabled: false,
      isHost: false,
      myId: null,
      playerCount: 1,
      playerSyncTimer: 0,
      worldSyncTimer: 0,
      collectedPickupIds: new Set(),
    },

    allies: [],
    specOpsList: [],
    reinforcements: [],
    beams: [],
    barrels: [],
    barrelRespawns: [],
    outposts: [],
    napalmZones: [],
    zombies: [],
    corpses: [],
    bullets: [],
    pickups: [],
    particles: [],
    rings: [],
    nukeEffects: [],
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
  if (gameState === 'start') {
    sound.init();
    sound.startBgm('menu');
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

function initStudioSplash() {
  const splash = document.getElementById('studio-splash');
  const appVerEl = document.getElementById('app-version');
  if (appVerEl && typeof window.GAME_CLIENT_VERSION === 'string') {
    appVerEl.textContent = window.GAME_CLIENT_VERSION;
  }
  const hasInvite = new URLSearchParams(window.location.search).get('room');
  if (!splash || hasInvite) {
    if (splash) splash.classList.add('hidden');
    initIntro();
    return;
  }

  if (introVideo) {
    try { introVideo.pause(); } catch {}
  }

  let finished = false;
  const finishSplash = () => {
    if (finished) return;
    finished = true;
    splash.classList.remove('is-visible');
    setTimeout(() => {
      splash.classList.add('hidden');
      initIntro();
    }, 700);
  };

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      splash.classList.add('is-visible');
    });
  });

  const holdTimer = setTimeout(finishSplash, 2100);
  splash.addEventListener('click', () => {
    clearTimeout(holdTimer);
    finishSplash();
  });
}

initStudioSplash();

// Unlock & start menu BGM (DOOM Suspense) on first user interaction while on start screen
const ensureMenuBgm = () => {
  if (gameState === 'start' && !isIntroOpen()) {
    const splash = document.getElementById('studio-splash');
    if (!splash || splash.classList.contains('hidden')) {
      sound.init();
      if (!sound.bgmPlaying || sound.bgmMode !== 'menu') {
        sound.startBgm('menu');
      }
    }
  }
};
window.addEventListener('pointerdown', ensureMenuBgm);
window.addEventListener('keydown', ensureMenuBgm);

// Input Handling (Keyboard + Touch)
window.addEventListener('keydown', (e) => {
  if (gameState === 'playing' && state && state.antiCheat) {
    if (!e.isTrusted) state.antiCheat.untrustedInputs += 1;
    else state.antiCheat.humanInputs += 1;
  }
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

const QUICK_CHAT_OPTIONS = [
  { text: '따라와!', startDeg: -172, endDeg: -117, color: '#38bdf8' },
  { text: '오예!', startDeg: -117, endDeg: -63, color: '#facc15' },
  { text: '안녕!', startDeg: -63, endDeg: -8, color: '#4ade80' },
];
let lastTouchTapAt = 0;

function getCanvasLogicalPos(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const vs = typeof getViewScale === 'function' ? getViewScale() : 1;
  return {
    lx: (clientX - rect.left) / vs,
    ly: (clientY - rect.top) / vs,
    effW: rect.width / vs,
    effH: rect.height / vs,
  };
}

function getChatWheelSector(clientX, clientY) {
  if (!state || !state.player) return { onPlayer: false, sectorIdx: -1 };
  const { lx, ly, effW, effH } = getCanvasLogicalPos(clientX, clientY);
  const psx = state.player.x - state.camX + effW * 0.5;
  const psy = state.player.y - state.camY + effH * 0.5;
  const dx = lx - psx;
  const dy = ly - psy;
  const dist = Math.hypot(dx, dy);
  if (dist <= 52) return { onPlayer: true, sectorIdx: -1 };
  if (dist >= 32 && dist <= 165) {
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    for (let i = 0; i < QUICK_CHAT_OPTIONS.length; i++) {
      const opt = QUICK_CHAT_OPTIONS[i];
      if (deg >= opt.startDeg && deg <= opt.endDeg) {
        return { onPlayer: false, sectorIdx: i };
      }
    }
  }
  return { onPlayer: false, sectorIdx: -1 };
}

function triggerQuickChat(text) {
  if (!state || !state.player) return;
  state.player.chatText = text;
  state.player.chatTimer = 3.0;
  state.chatWheelOpen = false;
  state.chatWheelHover = -1;
  sound.playUiClick();
  if (state.multi && state.multi.enabled && typeof multiClient !== 'undefined') {
    multiClient.relay({ t: 'chat', text });
  }
}

function handleChatWheelTap(clientX, clientY) {
  if (gameState !== 'playing' || !state) return false;
  const { onPlayer, sectorIdx } = getChatWheelSector(clientX, clientY);
  if (state.chatWheelOpen) {
    if (sectorIdx >= 0) {
      triggerQuickChat(QUICK_CHAT_OPTIONS[sectorIdx].text);
      return true;
    }
    state.chatWheelOpen = false;
    state.chatWheelHover = -1;
    return onPlayer;
  }
  if (onPlayer) {
    state.chatWheelOpen = true;
    state.chatWheelHover = -1;
    sound.playUiClick();
    return true;
  }
  return false;
}

canvas.addEventListener('click', (e) => {
  if (performance.now() - lastTouchTapAt < 450) return;
  handleChatWheelTap(e.clientX, e.clientY);
});

canvas.addEventListener('mousemove', (e) => {
  if (gameState !== 'playing' || !state || !state.chatWheelOpen) return;
  const { sectorIdx } = getChatWheelSector(e.clientX, e.clientY);
  state.chatWheelHover = sectorIdx;
});

canvas.addEventListener('touchstart', (e) => {
  if (gameState !== 'playing') return;
  if (state && state.antiCheat) {
    if (!e.isTrusted) state.antiCheat.untrustedInputs += 1;
    else state.antiCheat.humanInputs += 1;
  }
  const t = e.touches[0];
  if (state && state.chatWheelOpen) {
    const { sectorIdx } = getChatWheelSector(t.clientX, t.clientY);
    if (sectorIdx >= 0) {
      lastTouchTapAt = performance.now();
      triggerQuickChat(QUICK_CHAT_OPTIONS[sectorIdx].text);
      return;
    }
  }
  touchControl.active = true;
  touchControl.startX = t.clientX;
  touchControl.startY = t.clientY;
  touchControl.lastX = t.clientX;
  touchControl.lastY = t.clientY;
  touchControl.movedDist = 0;
  touchControl.dx = 0;
  touchControl.dy = 0;
}, { passive: true });

canvas.addEventListener('touchmove', (e) => {
  if (!touchControl.active) return;
  const t = e.touches[0];
  const dx = t.clientX - touchControl.startX;
  const dy = t.clientY - touchControl.startY;
  const dist = Math.hypot(dx, dy);
  touchControl.lastX = t.clientX;
  touchControl.lastY = t.clientY;
  if (dist > (touchControl.movedDist || 0)) touchControl.movedDist = dist;
  if (dist > 8) {
    touchControl.dx = dx / dist;
    touchControl.dy = dy / dist;
  }
}, { passive: true });

canvas.addEventListener('touchend', () => {
  if (touchControl.active && (touchControl.movedDist || 0) < 12) {
    lastTouchTapAt = performance.now();
    handleChatWheelTap(touchControl.lastX ?? touchControl.startX, touchControl.lastY ?? touchControl.startY);
  }
  touchControl.active = false;
  touchControl.dx = 0;
  touchControl.dy = 0;
});

// UI Buttons
function openSoloModal() {
  if (!soloScreen) {
    startGame();
    return;
  }
  sound.init();
  sound.playUiClick();
  soloScreen.classList.remove('hidden');
}

btnStart.addEventListener('click', openSoloModal);
if (btnSoloGo) {
  btnSoloGo.addEventListener('click', () => {
    if (soloScreen) soloScreen.classList.add('hidden');
    startGame();
  });
}
if (btnCloseSolo && soloScreen) {
  btnCloseSolo.addEventListener('click', () => {
    sound.playUiClick();
    soloScreen.classList.add('hidden');
  });
}
if (soloNicknameInput) {
  soloNicknameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (soloScreen) soloScreen.classList.add('hidden');
      startGame();
    }
  });
}
btnRetry.addEventListener('click', startGame);
btnHome.addEventListener('click', goToStartScreen);
if (btnHomePause) btnHomePause.addEventListener('click', goToStartScreen);
if (btnManual && manualScreen) {
  btnManual.addEventListener('click', () => {
    sound.init();
    sound.playUiClick();
    manualScreen.classList.remove('hidden');
  });
}
if (btnCloseManual && manualScreen) {
  btnCloseManual.addEventListener('click', () => {
    sound.playUiClick();
    manualScreen.classList.add('hidden');
  });
}

// Leaderboard Logic
let rankFilterMode = 'all';
let rankSortBy = 'score';
let rankSubmittedThisRun = false;

async function loadAndRenderRankings() {
  if (!rankingListEl || typeof window.rankingClient === 'undefined') return;
  rankingListEl.innerHTML = '<div class="ranking-empty">불러오는 중...</div>';
  try {
    const { source, rows } = await window.rankingClient.fetchRankings({
      mode: rankFilterMode,
      sortBy: rankSortBy,
      limit: 0,
    });
    if (rankingSourceNote) {
      if (source === 'local') {
        rankingSourceNote.textContent = 'ℹ️ 오프라인/로컬 임시 랭킹입니다. 온라인 연결 시 실시간 공유됩니다.';
        rankingSourceNote.classList.remove('hidden');
      } else {
        rankingSourceNote.classList.add('hidden');
      }
    }
    if (!rows || rows.length === 0) {
      rankingListEl.innerHTML = '<div class="ranking-empty">아직 등록된 기록이 없습니다. 첫 생존 기록을 남겨보세요!</div>';
      return;
    }
    rankingListEl.innerHTML = '';
    const mapIcons = { city: '🏙️', snow: '❄️', jungle: '🌴' };
    const frag = document.createDocumentFragment();
    rows.forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = 'ranking-row' + (idx === 0 ? ' top-1' : '');
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : String(idx + 1);
      const cIcon = CHAR_ICONS[r.char_id] || '👨';
      const mIcon = mapIcons[r.map] || '🏙️';
      const modeTag = r.mode === 'multi' ? '🌐 멀티' : '🎮 솔로';
      row.innerHTML = `
        <div class="ranking-rank">${medal}</div>
        <div>
          <div class="ranking-name"></div>
          <div class="ranking-meta">${modeTag} · ${mIcon} · LV.${r.level || 1} · ${r.kills || 0}킬</div>
        </div>
        <div class="ranking-stat">
          <div>${Number(r.score || 0).toLocaleString()}점</div>
          <div class="ranking-meta">${formatTime(Number(r.survival_time || 0))}</div>
        </div>
      `;
      row.querySelector('.ranking-name').textContent = `${cIcon} ${r.name || '생존자'}`;
      frag.appendChild(row);
    });
    rankingListEl.appendChild(frag);
  } catch (err) {
    rankingListEl.innerHTML = `<div class="ranking-empty">⚠️ ${err?.message || '랭킹을 불러오지 못했습니다.'}</div>`;
  }
}

if (btnRanking && rankingScreen) {
  btnRanking.addEventListener('click', () => {
    sound.init();
    sound.playUiClick();
    rankingScreen.classList.remove('hidden');
    loadAndRenderRankings();
  });
}

if (btnCloseRanking && rankingScreen) {
  btnCloseRanking.addEventListener('click', () => {
    sound.playUiClick();
    rankingScreen.classList.add('hidden');
  });
}

function initChangelogTicker() {
  const history = typeof VERSION_HISTORY !== 'undefined' && Array.isArray(VERSION_HISTORY) ? VERSION_HISTORY : [];
  if (history.length === 0) return;
  const latest = history[0];
  if (newsTickerBadge) {
    newsTickerBadge.textContent = `NEW ${latest.version}`;
  }
  if (newsTickerText) {
    newsTickerText.textContent = `좀비지옥에 오신걸 환영합니다. 글로벌 랭킹에 도전하세요!  ···  [${latest.version}] ${latest.headline}  ···  클릭해서 전체 버전별 업데이트 일람 보기 📰`;
  }
}

function renderChangelogModal() {
  if (!changelogListEl) return;
  const history = typeof VERSION_HISTORY !== 'undefined' && Array.isArray(VERSION_HISTORY) ? VERSION_HISTORY : [];
  changelogListEl.innerHTML = '';
  if (history.length === 0) {
    changelogListEl.innerHTML = '<div class="ranking-empty">업데이트 내역이 없습니다.</div>';
    return;
  }
  const frag = document.createDocumentFragment();
  history.forEach((entry, idx) => {
    const item = document.createElement('div');
    item.className = 'changelog-item' + (idx === 0 ? ' is-latest' : '');

    const head = document.createElement('div');
    head.className = 'changelog-item-head';
    const ver = document.createElement('span');
    ver.className = 'changelog-ver';
    ver.textContent = entry.version;
    const title = document.createElement('span');
    title.className = 'changelog-headline';
    title.textContent = entry.headline;
    head.appendChild(ver);
    head.appendChild(title);
    item.appendChild(head);

    if (Array.isArray(entry.changes) && entry.changes.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'changelog-bullets';
      entry.changes.forEach((line) => {
        const li = document.createElement('li');
        li.textContent = line;
        ul.appendChild(li);
      });
      item.appendChild(ul);
    }
    frag.appendChild(item);
  });
  changelogListEl.appendChild(frag);
}

initChangelogTicker();

if (newsTickerBtn && changelogScreen) {
  newsTickerBtn.addEventListener('click', () => {
    sound.init();
    sound.playUiClick();
    renderChangelogModal();
    changelogScreen.classList.remove('hidden');
  });
}
if (btnCloseChangelog && changelogScreen) {
  btnCloseChangelog.addEventListener('click', () => {
    sound.playUiClick();
    changelogScreen.classList.add('hidden');
  });
}

if (rankingModeTabs) {
  rankingModeTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.rank-tab');
    if (!btn) return;
    sound.playUiClick();
    rankFilterMode = btn.dataset.mode || 'all';
    rankingModeTabs.querySelectorAll('.rank-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadAndRenderRankings();
  });
}

if (rankingSortTabs) {
  rankingSortTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.rank-tab');
    if (!btn) return;
    sound.playUiClick();
    rankSortBy = btn.dataset.sort || 'score';
    rankingSortTabs.querySelectorAll('.rank-tab').forEach((b) => b.classList.toggle('active', b === btn));
    loadAndRenderRankings();
  });
}

if (btnSubmitRank) {
  btnSubmitRank.addEventListener('click', async () => {
    if (!state || rankSubmittedThisRun || typeof window.rankingClient === 'undefined') return;
    sound.playUiClick();
    const isMultiMode = !!(state.multi && state.multi.enabled);
    const rawName = (rankSubmitName && rankSubmitName.value.trim()) || (isMultiMode ? getMultiNickname() : getSoloNickname());
    const cleanName = isMultiMode ? getDisplayPlayerName(rawName) : rawName;
    btnSubmitRank.disabled = true;
    btnSubmitRank.textContent = '등록 중...';
    try {
      await window.rankingClient.submitRanking({
        name: cleanName,
        mode: isMultiMode ? 'multi' : 'solo',
        score: state.score,
        survival_time: state.elapsed,
        kills: state.kills,
        level: state.level,
        map: selectedMap,
        char_id: state.player.characterId,
        runToken: state.runToken,
        antiCheat: state.antiCheat
          ? {
              ...state.antiCheat,
              realElapsedSec: Math.max(0, (performance.now() - state.antiCheat.startedWallMs - state.antiCheat.pausedMs) / 1000),
            }
          : null,
      });
      rankSubmittedThisRun = true;
      btnSubmitRank.textContent = '✅ 등록 완료';
      if (rankSubmitFeedback) {
        rankSubmitFeedback.textContent = '🏆 온라인 랭킹보드에 기록이 등록되었습니다!';
        rankSubmitFeedback.classList.remove('hidden');
      }
      if (typeof renderStartTop5Slide === 'function') renderStartTop5Slide();
    } catch (err) {
      btnSubmitRank.disabled = false;
      btnSubmitRank.textContent = '🏆 온라인 랭킹 남기기';
      if (rankSubmitFeedback) {
        rankSubmitFeedback.textContent = `⚠️ ${err?.message || '등록 실패'}`;
        rankSubmitFeedback.classList.remove('hidden');
      }
    }
  });
}

// Start Screen Rotating Top 5 Leaderboard (Solo Time -> Solo Score -> Multi Time -> Multi Score)
const TOP5_SLIDES = [
  { mode: 'solo', sortBy: 'survival_time', title: '🎮 솔로 · 최장 생존시간 TOP 5' },
  { mode: 'solo', sortBy: 'score', title: '🎮 솔로 · 최고 점수 TOP 5' },
  { mode: 'multi', sortBy: 'survival_time', title: '🌐 멀티 · 최장 생존시간 TOP 5' },
  { mode: 'multi', sortBy: 'score', title: '🌐 멀티 · 최고 점수 TOP 5' },
];
let top5SlideIdx = 0;

async function renderStartTop5Slide() {
  if (!startTop5ListEl || typeof window.rankingClient === 'undefined') return;
  const slide = TOP5_SLIDES[top5SlideIdx % TOP5_SLIDES.length];
  if (startTop5TitleEl) startTop5TitleEl.textContent = slide.title;
  if (startTop5DotsEl) {
    startTop5DotsEl.querySelectorAll('.top5-dot').forEach((d, idx) => {
      d.classList.toggle('active', idx === top5SlideIdx);
    });
  }
  try {
    const { rows } = await window.rankingClient.fetchRankings({
      mode: slide.mode,
      sortBy: slide.sortBy,
      limit: 5,
    });
    if (!rows || rows.length === 0) {
      startTop5ListEl.innerHTML = '<div class="top5-empty">아직 등록된 기록이 없습니다.</div>';
      return;
    }
    startTop5ListEl.innerHTML = '';
    rows.slice(0, 5).forEach((r, idx) => {
      const row = document.createElement('div');
      row.className = 'top5-row' + (idx === 0 ? ' is-first' : '');
      const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : String(idx + 1);
      const cIcon = CHAR_ICONS[r.char_id] || '👨';
      row.innerHTML = `
        <span class="top5-rank">${medal}</span>
        <span class="top5-name">${cIcon} ${r.name}</span>
        <span class="top5-time">${formatTime(Number(r.survival_time || 0))}</span>
        <span class="top5-score">${Number(r.score || 0).toLocaleString()}점</span>
      `;
      startTop5ListEl.appendChild(row);
    });
  } catch {
    startTop5ListEl.innerHTML = '<div class="top5-empty">랭킹을 불러오는 중...</div>';
  }
}

if (startTop5DotsEl) {
  startTop5DotsEl.addEventListener('click', (e) => {
    const dot = e.target.closest('.top5-dot');
    if (!dot) return;
    top5SlideIdx = Number(dot.dataset.idx || 0) % TOP5_SLIDES.length;
    renderStartTop5Slide();
  });
}

renderStartTop5Slide();
setInterval(() => {
  if (gameState === 'start' && startScreen && !startScreen.classList.contains('hidden')) {
    top5SlideIdx = (top5SlideIdx + 1) % TOP5_SLIDES.length;
    renderStartTop5Slide();
  }
}, 3500);
btnShare.addEventListener('click', shareRecord);
btnResume.addEventListener('click', togglePause);
btnRestartPause.addEventListener('click', startGame);
btnPause.addEventListener('click', togglePause);
btnMute.addEventListener('click', () => {
  const muted = sound.toggleMute();
  btnMute.textContent = muted ? '🔇' : '🔊';
});

// Multiplayer Lobby Logic (Step 1: Room, Matchmaking, Invite Links)
let currentMultiRoom = null;
const CHAR_ICONS = { male: '👨', female: '👩', cat: '🐱', jjwfly: '💪' };
const CHAR_NAMES = { male: '남자 (기관총)', female: '여자 (쌍권총)', cat: '고양이 (고속)', jjwfly: 'JJWFLY (쌍기관총)' };

function isJjwflyName(name) {
  return /jjwfly/i.test(String(name || ''));
}

function getDisplayPlayerName(name) {
  const cleaned = String(name || '').replace(/jjwfly/ig, '').trim();
  return cleaned || (isJjwflyName(name) ? 'JJWFLY' : '생존자');
}

function getEffectiveChar(name, fallback) {
  return isJjwflyName(name) ? 'jjwfly' : (fallback || 'male');
}

function getActiveCharacterId() {
  if (typeof multiClient !== 'undefined' && multiClient.room) {
    const me = (multiClient.room.players || []).find((pl) => pl.id === multiClient.myId);
    if (me) return getEffectiveChar(me.name, me.char || selectedCharacter);
  }
  return selectedCharacter;
}

function showMultiError(msg) {
  if (!multiErrorEl) return;
  if (!msg) {
    multiErrorEl.textContent = '';
    multiErrorEl.classList.add('hidden');
    return;
  }
  multiErrorEl.textContent = msg;
  multiErrorEl.classList.remove('hidden');
}

function getMultiNickname() {
  const raw =
    (multiNicknameInput && multiNicknameInput.value.trim()) ||
    (soloNicknameInput && soloNicknameInput.value.trim()) ||
    '';
  return raw || '생존자';
}

function getSoloNickname() {
  const raw =
    (soloNicknameInput && soloNicknameInput.value.trim()) ||
    (multiNicknameInput && multiNicknameInput.value.trim()) ||
    '';
  return raw || '생존자';
}

if (soloNicknameInput && multiNicknameInput) {
  soloNicknameInput.addEventListener('input', () => {
    multiNicknameInput.value = soloNicknameInput.value;
  });
  multiNicknameInput.addEventListener('input', () => {
    soloNicknameInput.value = multiNicknameInput.value;
  });
}

function openMultiModal() {
  if (!multiScreen) return;
  showMultiError('');
  multiScreen.classList.remove('hidden');
  if (typeof multiClient !== 'undefined') {
    multiClient.connect().catch((err) => {
      showMultiError(err?.message || 'P2P 연결을 초기화할 수 없습니다.');
    });
  }
}

function closeMultiModal() {
  if (!multiScreen) return;
  multiScreen.classList.add('hidden');
  showMultiError('');
}

function renderMultiRoom(room) {
  currentMultiRoom = room;
  if (!room) {
    if (multiEntryView) multiEntryView.classList.remove('hidden');
    if (multiRoomView) multiRoomView.classList.add('hidden');
    return;
  }
  if (multiEntryView) multiEntryView.classList.add('hidden');
  if (multiRoomView) multiRoomView.classList.remove('hidden');
  if (multiRoomCodeEl) multiRoomCodeEl.textContent = `${room.code} (${(room.players || []).length}/3명)`;

  const isHost = typeof multiClient !== 'undefined' && room.hostId === multiClient.myId;
  const hostPlayer = (room.players || []).find((pl) => pl.id === room.hostId);
  const hostVer = (hostPlayer && hostPlayer.ver) || '';
  const myVer = typeof window.GAME_CLIENT_VERSION === 'string' ? window.GAME_CLIENT_VERSION : '';
  const hasVerMismatch = !!hostVer && (room.players || []).some((pl) => (pl.ver || '') !== hostVer);

  if (multiMapSelect) {
    multiMapSelect.value = room.map || 'city';
    multiMapSelect.disabled = !isHost;
  }

  if (multiPlayerList) {
    multiPlayerList.innerHTML = '';
    for (const p of room.players || []) {
      const slot = document.createElement('div');
      slot.className = 'multi-player-slot' + (p.ready ? ' is-ready' : '');
      const isMe = typeof multiClient !== 'undefined' && p.id === multiClient.myId;
      const isSlotHost = p.id === room.hostId;
      const icon = CHAR_ICONS[p.char] || '👦';
      const charLabel = CHAR_NAMES[p.char] || p.char;
      const verMismatch = !!hostVer && (p.ver || '') !== hostVer;
      const verTag = p.ver ? ` · ${p.ver}` : '';
      slot.innerHTML = `
        <div class="multi-player-info">
          <span class="multi-player-icon">${icon}</span>
          <div>
            <div class="multi-player-name">${isSlotHost ? '👑 ' : ''}${p.name}${isMe ? ' (나)' : ''}</div>
            <div class="multi-player-char">${charLabel}${verTag}${verMismatch ? ' ⚠️ 업데이트 필요' : ''}</div>
          </div>
        </div>
        <span class="multi-ready-tag ${p.ready ? 'ready' : ''}">${isSlotHost ? '방장' : (p.ready ? '준비 완료' : '대기 중')}</span>
      `;
      multiPlayerList.appendChild(slot);
    }
  }

  const me = (room.players || []).find((p) => typeof multiClient !== 'undefined' && p.id === multiClient.myId);
  const iAmMismatched = !isHost && !!hostVer && (me ? me.ver !== hostVer : myVer !== hostVer);

  if (iAmMismatched) {
    const msg = `⚠️ 버전이 맞지 않습니다! (방장: ${hostVer}, 내 버전: ${myVer || '구버전'}) — 페이지를 새로고침해 버전을 업데이트해주세요.`;
    showMultiError(msg);
    if (window._lastVerAlertRoom !== room.code) {
      window._lastVerAlertRoom = room.code;
      setTimeout(() => alert(msg), 60);
    }
  } else if (isHost && hasVerMismatch) {
    showMultiError('⚠️ 버전이 맞지 않는 팀원이 있어 게임을 시작할 수 없습니다. 팀원에게 새로고침(업데이트)을 요청하세요.');
  }

  if (btnMultiReady) {
    btnMultiReady.classList.toggle('hidden', isHost);
    btnMultiReady.disabled = iAmMismatched;
    btnMultiReady.textContent = iAmMismatched ? '버전 업데이트 필요' : (me && me.ready ? '준비 취소' : '준비 완료');
  }
  if (btnMultiStart) {
    btnMultiStart.classList.toggle('hidden', !isHost);
    const othersReady = (room.players || []).every((p) => p.id === room.hostId || p.ready);
    btnMultiStart.disabled = !othersReady || hasVerMismatch;
    btnMultiStart.textContent = hasVerMismatch
      ? '⚠️ 팀원 버전 업데이트 대기 중'
      : (othersReady ? '🚀 게임 시작' : '팀원 준비 대기 중...');
  }
}

if (btnMulti) {
  btnMulti.addEventListener('click', () => {
    sound.init();
    sound.playUiClick();
    openMultiModal();
  });
}

if (btnCloseMulti) {
  btnCloseMulti.addEventListener('click', () => {
    sound.playUiClick();
    if (currentMultiRoom && typeof multiClient !== 'undefined') {
      multiClient.leaveRoom();
    }
    closeMultiModal();
  });
}

if (btnQuickMatch) {
  btnQuickMatch.addEventListener('click', () => {
    sound.playUiClick();
    showMultiError('');
    const nick = getMultiNickname();
    multiClient.quickMatch({ name: getDisplayPlayerName(nick), char: getEffectiveChar(nick, selectedCharacter), map: selectedMap });
  });
}

if (btnCreateRoom) {
  btnCreateRoom.addEventListener('click', () => {
    sound.playUiClick();
    showMultiError('');
    const nick = getMultiNickname();
    multiClient.createRoom({ name: getDisplayPlayerName(nick), char: getEffectiveChar(nick, selectedCharacter), map: selectedMap, isPublic: false });
  });
}

if (btnJoinRoom) {
  btnJoinRoom.addEventListener('click', () => {
    sound.playUiClick();
    showMultiError('');
    const code = multiCodeInput ? multiCodeInput.value.trim() : '';
    if (!code) {
      showMultiError('4자리 방 코드를 입력하세요.');
      return;
    }
    const nick = getMultiNickname();
    multiClient.joinRoom({ code, name: getDisplayPlayerName(nick), char: getEffectiveChar(nick, selectedCharacter) });
  });
}

if (btnCopyInvite) {
  btnCopyInvite.addEventListener('click', async () => {
    if (!currentMultiRoom || typeof multiClient === 'undefined') return;
    const url = multiClient.getInviteUrl(currentMultiRoom.code);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const tmp = document.createElement('input');
      tmp.value = url;
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      tmp.remove();
    }
    if (multiCopyFeedback) {
      multiCopyFeedback.classList.remove('hidden');
      setTimeout(() => multiCopyFeedback.classList.add('hidden'), 2000);
    }
  });
}

if (multiMapSelect) {
  multiMapSelect.addEventListener('change', () => {
    if (typeof multiClient !== 'undefined') {
      multiClient.setMap(multiMapSelect.value);
    }
  });
}

if (btnMultiReady) {
  btnMultiReady.addEventListener('click', () => {
    sound.playUiClick();
    multiClient.toggleReady();
  });
}

if (btnMultiStart) {
  btnMultiStart.addEventListener('click', () => {
    sound.playUiClick();
    multiClient.startGame();
  });
}

if (btnMultiLeave) {
  btnMultiLeave.addEventListener('click', () => {
    sound.playUiClick();
    multiClient.leaveRoom();
  });
}

if (typeof multiClient !== 'undefined') {
  multiClient.on('room_state', (room) => {
    showMultiError('');
    renderMultiRoom(room);
    if (state && state.multi && state.multi.enabled && room && Array.isArray(room.players)) {
      const activeIds = new Set(room.players.map((pl) => pl.id));
      for (const [rpId, rp] of state.remotePlayers.entries()) {
        if (!activeIds.has(rpId)) {
          state.remotePlayers.delete(rpId);
          showToast(`🚪 ${rp.name || '플레이어'}님이 퇴장하였습니다.`, 2.8);
        }
      }
      state.multi.playerCount = Math.max(1, Math.min(3, room.players.length));
      const wasHost = state.multi.isHost;
      state.multi.isHost = room.hostId === state.multi.myId;
      if (!wasHost && state.multi.isHost) {
        showToast('👑 방장이 퇴장하여 당신이 새 방장이 되었습니다!', 3.0);
      }
      if (state.player.dead) {
        let anyAlive = false;
        for (const rp of state.remotePlayers.values()) {
          if (!rp.dead) {
            anyAlive = true;
            break;
          }
        }
        if (!anyAlive) {
          triggerGameOver();
        }
      }
    }
  });
  multiClient.on('left_room', () => {
    renderMultiRoom(null);
  });
  multiClient.on('error', (msg) => {
    showMultiError(msg);
  });
  multiClient.on('game_started', (room) => {
    if (room && room.map) {
      selectedMap = room.map;
    }
    if (room && room.players) {
      const me = room.players.find((pl) => pl.id === multiClient.myId);
      if (me && me.char) selectedCharacter = me.char;
    }
    closeMultiModal();
    startGame();
  });
  multiClient.on('relay', (msg) => {
    if (typeof handleMultiRelay === 'function') handleMultiRelay(msg);
  });

  // Auto-open & join if ?room=XXXX is present in invite URL
  const inviteParams = new URLSearchParams(window.location.search);
  const inviteCode = inviteParams.get('room');
  if (inviteCode && /^\d{4}$/.test(inviteCode.trim())) {
    if (typeof closeIntro === 'function') closeIntro();
    if (multiCodeInput) multiCodeInput.value = inviteCode.trim();
    openMultiModal();
    const nick = getMultiNickname();
    multiClient.joinRoom({ code: inviteCode.trim(), name: getDisplayPlayerName(nick), char: getEffectiveChar(nick, selectedCharacter) });
  }
}

function startGame() {
  sound.init();
  sound.startBgm('normal');
  setMapTheme(selectedMap);
  state = createInitialState();

  const isMulti = typeof multiClient !== 'undefined' && multiClient.room && multiClient.room.started;
  if (isMulti) {
    const room = multiClient.room;
    state.multi.enabled = true;
    state.multi.isHost = multiClient.isHost;
    state.multi.myId = multiClient.myId;
    const players = room.players || [];
    state.multi.playerCount = Math.max(1, Math.min(3, players.length));
    players.forEach((pl, idx) => {
      const offsetX = (idx - (players.length - 1) / 2) * 56;
      if (pl.id === multiClient.myId) {
        state.player.x = offsetX;
        state.player.y = 0;
      } else {
        const ch = pl.char || 'male';
        const trait = CHARACTER_TRAITS[ch] || CHARACTER_TRAITS.male;
        state.remotePlayers.set(pl.id, {
          id: pl.id,
          name: pl.name || '생존자',
          isHost: pl.id === room.hostId,
          x: offsetX,
          y: 0,
          tx: offsetX,
          ty: 0,
          vx: 0,
          vy: 0,
          radius: PLAYER_RADIUS,
          characterId: ch,
          moveAngle: 0,
          aimAngle: 0,
          isMoving: false,
          invulnTimer: 0,
          muzzleFlashTimer: 0,
          walkPhase: 0,
          hasArmor: false,
          weapon: WEAPONS[trait.defaultWeapon] || WEAPONS.machinegun,
          vehicle: null,
          hp: PLAYER_MAX_HP,
          dead: false,
          revivesUsed: 0,
          allies: [],
          specOpsList: [],
          chatText: '',
          chatTimer: 0,
        });
      }
    });
  }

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
  if (!state.multi.enabled || state.multi.isHost) {
    spawnInitialItems();
  }
  if (typeof window.rankingClient !== 'undefined' && typeof window.rankingClient.startRunSession === 'function') {
    window.rankingClient.startRunSession().then((token) => {
      if (state && token) state.runToken = token;
    }).catch(() => {});
  }
  sound.playRockAndRollVoice();
  if (state.player.characterId === 'jjwfly') {
    showToast('💪 HIDDEN HERO [JJWFLY] 출격! (근육질 · 쌍기관총)', 3.2);
  }
  if (state.multi.enabled && state.multi.playerCount > 1) {
    const defBonus = (state.multi.playerCount - 1) * 25;
    showToast(`🛡️ ${state.multi.playerCount}인 협동전! (좀비 강화 +${defBonus}%)`, 3.0);
  }
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'game_start', {
      mode: state.multi.enabled ? 'multi' : 'solo',
      map: selectedMap,
      character: state.player.characterId,
      players: state.multi.playerCount || 1,
    });
  }
  lastFrameTime = performance.now();
}

function goToStartScreen() {
  if (typeof multiClient !== 'undefined' && multiClient.room) {
    multiClient.leaveRoom();
  }
  sound.init();
  sound.stopAirRaidSiren();
  sound.playUiClick();
  sound.startBgm('menu');
  gameState = 'start';
  state = null;
  gameoverScreen.classList.add('hidden');
  pauseScreen.classList.add('hidden');
  hud.classList.add('hidden');
  statusHud.classList.add('hidden');
  bossAlarmOverlay.classList.add('hidden');
  startScreen.classList.remove('hidden');
  updateBestDisplays();
  if (typeof renderStartTop5Slide === 'function') renderStartTop5Slide();
}

function togglePause() {
  if (gameState === 'playing') {
    gameState = 'paused';
    sound.setBgmPaused(true);
    sound.playUiClick();
    pauseScreen.classList.remove('hidden');
  } else if (gameState === 'paused') {
    gameState = 'playing';
    sound.setBgmPaused(false);
    sound.playUiClick();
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
  if (gameState === 'dying' || gameState === 'gameover') return;
  gameState = 'dying';
  state.dyingTimer = 0;
  sound.stopAirRaidSiren();
  sound.stopBgm();
  sound.playGameOver();
  hud.classList.add('hidden');
  statusHud.classList.add('hidden');
  bossAlarmOverlay.classList.add('hidden');

  const p = state.player;
  if (state.decals.length < 180) {
    state.decals.push({ x: p.x, y: p.y, radius: 24, alpha: 0.72 });
  }
  for (let k = 0; k < 18; k++) {
    const a = Math.random() * Math.PI * 2;
    const spd = randRange(55, 220);
    state.particles.push({
      x: p.x,
      y: p.y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd,
      radius: randRange(3, 6.5),
      color: '#ef4444',
      life: randRange(0.35, 0.8),
      maxLife: 0.8,
    });
  }
}

function finalizeGameOver() {
  gameState = 'gameover';
  gameoverScreen.classList.remove('hidden');
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'game_over', {
      mode: state.multi && state.multi.enabled ? 'multi' : 'solo',
      survival_sec: Math.round(state.elapsed),
      score: state.score,
      kills: state.kills,
      level: state.level,
    });
  }
  rankSubmittedThisRun = false;
  if (btnSubmitRank) {
    btnSubmitRank.disabled = false;
    btnSubmitRank.textContent = '🏆 온라인 랭킹 남기기';
  }
  if (rankSubmitFeedback) rankSubmitFeedback.classList.add('hidden');
  if (rankSubmitName) {
    const isMultiMode = !!(state.multi && state.multi.enabled);
    const nick = isMultiMode ? getMultiNickname() : getSoloNickname();
    rankSubmitName.value = nick && nick !== '생존자' ? (isMultiMode ? getDisplayPlayerName(nick) : nick) : '';
  }

  finalTimeEl.textContent = formatTime(state.elapsed);
  finalKillsEl.textContent = state.kills.toLocaleString();
  finalScoreEl.textContent = state.score.toLocaleString();
  finalLevelEl.textContent = state.level >= MAX_DIFFICULTY_LEVEL ? `LV.${state.level} MAX` : `LV.${state.level}`;

  gameoverQuoteEl.textContent = GAMEOVER_QUOTES[Math.floor(Math.random() * GAMEOVER_QUOTES.length)];
  killNormalEl.textContent = state.killsByType.normal.toLocaleString();
  killRunnerEl.textContent = state.killsByType.runner.toLocaleString();
  killBruteEl.textContent = state.killsByType.brute.toLocaleString();
  if (killCarrierEl) killCarrierEl.textContent = (state.killsByType.carrier || 0).toLocaleString();
  if (usedItemsListEl) {
    usedItemsListEl.innerHTML = '';
    if (!state.usedItems || state.usedItems.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'used-items-empty';
      empty.textContent = '이번 판에서 사용한 아이템이 없습니다.';
      usedItemsListEl.appendChild(empty);
    } else {
      for (const ui of state.usedItems) {
        const chip = document.createElement('span');
        chip.className = 'used-item-chip';
        chip.innerHTML = `<span>${ui.icon}</span><span>${ui.label}</span>${ui.count > 1 ? `<span class="item-cnt">x${ui.count}</span>` : ''}`;
        usedItemsListEl.appendChild(chip);
      }
    }
  }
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
  { kind: 'weapon', sub: 'chain_lightning', weight: 15, icon: '🌩️', label: '체인라이트닝건', color: '#a78bfa' },
  { kind: 'weapon', sub: 'flamethrower', weight: 16, icon: '🔥', label: '화염방사기', color: '#f97316' },
  { kind: 'weapon', sub: 'rocket', weight: 15, icon: '🚀', label: '로켓런처', color: '#ef4444' },
  { kind: 'weapon', sub: 'railgun', weight: 14, icon: '⚡', label: '레일건', color: '#38bdf8' },
  { kind: 'ally', sub: 'wounded', weight: 20, icon: '🆘', label: '부상자', color: '#4ade80' },
  { kind: 'vehicle', sub: 'horse', weight: 16, icon: '🐎', label: '말', color: '#fbbf24' },
  { kind: 'vehicle', sub: 'car', weight: 14, icon: '🚗', label: '자동차', color: '#60a5fa' },
  { kind: 'vehicle', sub: 'tank', weight: 3, icon: '🛡️', label: '탱크', color: '#a3e635' },
  { kind: 'support', sub: 'drone', weight: 12, icon: '🛸', label: '전투 드론', color: '#38bdf8' },
  { kind: 'support', sub: 'rocket_drone', weight: 10, icon: '🚀', label: '로켓 드론', color: '#fb923c' },
  { kind: 'support', sub: 'lightning_drone', weight: 10, icon: '⚡', label: '라이트닝 드론', color: '#a78bfa' },
  { kind: 'support', sub: 'scope', weight: 15, icon: '🔭', label: '망원경', color: '#4ade80' },
  { kind: 'support', sub: 'specops', weight: 13, icon: '🚁', label: '특수부대', color: '#84cc16' },
  { kind: 'special', sub: 'bomb', weight: 14, icon: '💣', label: '폭탄', color: '#f87171' },
  { kind: 'special', sub: 'nuke', weight: 6, icon: '☢️', label: '핵폭탄', color: '#fde047' },
  { kind: 'special', sub: 'cooldown', weight: 7, icon: '❄️', label: '난이도 다운', color: '#67e8f9' },
  { kind: 'armor', sub: 'armor', weight: 14, icon: '🦺', label: '방탄 갑옷', color: '#60a5fa' },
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
    ttl: 20,
    maxTtl: 20,
  });
}

function spawnInitialItems() {
  spawnPickup(true);
  spawnInitialBarrels();
  spawnInitialOutposts();
}

function spawnInitialOutposts() {
  state.outposts = [];
  for (let idx = 0; idx < 9; idx++) {
    let placed = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const cx = randRange(WORLD_MIN + 150, WORLD_MAX - 150);
      const cy = randRange(WORLD_MIN + 150, WORLD_MAX - 150);
      if (Math.hypot(cx, cy) < 250) continue;
      if (!isPointWalkable(cx, cy, 50)) continue;
      const minGap = attempt < 40 ? 520 : 380;
      const tooClose = state.outposts.some((o) => Math.hypot(o.x - cx, o.y - cy) < minGap);
      if (tooClose) continue;
      placed = { x: cx, y: cy };
      break;
    }
    if (!placed) {
      const rx = randRange(WORLD_MIN + 180, WORLD_MAX - 180);
      const ry = randRange(WORLD_MIN + 180, WORLD_MAX - 180);
      placed = findNearestWalkableSpot(rx, ry, 48, 0);
    }
    state.outposts.push({
      x: placed.x,
      y: placed.y,
      radius: 42,
      hp: 5000,
      maxHp: 5000,
      liberated: false,
      hitFlash: 0,
      slimePhase: Math.random() * Math.PI * 2,
      gunners: [
        { aimAngle: 0, fireTimer: randRange(0.1, 0.7), muzzleFlash: 0, ox: -16, oy: -14 },
        { aimAngle: 2.1, fireTimer: randRange(0.1, 0.7), muzzleFlash: 0, ox: 16, oy: -14 },
        { aimAngle: -1.5, fireTimer: randRange(0.1, 0.7), muzzleFlash: 0, ox: 0, oy: 16 },
      ],
    });
  }
}

function damageOutpost(op, amount) {
  if (!op || op.liberated) return;
  if (state.multi && state.multi.enabled && !state.multi.isHost) {
    const oid = state.outposts.indexOf(op);
    if (oid !== -1) {
      op.hitFlash = 0.08;
      sound.playBulletImpact();
      multiClient.relay({ t: 'hit_o', oid, dmg: amount });
    }
    return;
  }
  op.hp -= amount;
  op.hitFlash = 0.08;
  sound.playBulletImpact();
  if (op.hp <= 0) {
    op.hp = 0;
    op.liberated = true;
    state.score += 1200;
    sound.playBossKill();
    addShake(14, 0.35);
    state.flashColor = '#4ade80';
    state.flashAlpha = 0.25;
    addFloatingText(op.x, op.y - 46, '💬 땡큐!', '#4ade80');
    showToast('🏰 좀비 거점 점액질 제거! "땡큐!" 아이템 4개 드랍 & 탑 위 3인 엄호 개시!', 3.6);

    for (let i = 0; i < 24; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = randRange(50, 220);
      state.particles.push({
        x: op.x,
        y: op.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        radius: randRange(3.5, 7),
        color: i % 2 === 0 ? '#84cc16' : '#a855f7',
        life: randRange(0.35, 0.75),
        maxLife: 0.75,
      });
    }

    // 무작위 아이템 4개 드랍 (건물 밖 이동 가능 공간으로)
    const p = state.player;
    for (let k = 0; k < 4; k++) {
      const itemDef = pickWeightedItem();
      const ang = (Math.PI * 2 * k) / 4 + randRange(-0.25, 0.25);
      const ix = clamp(op.x + Math.cos(ang) * 64, WORLD_MIN + 26, WORLD_MAX - 26);
      const iy = clamp(op.y + Math.sin(ang) * 64, WORLD_MIN + 26, WORLD_MAX - 26);
      const dest = findNearestWalkableSpot(ix, iy, 22, Math.atan2(p.y - iy, p.x - ix));
      const needsSlide = Math.hypot(dest.x - op.x, dest.y - op.y) > 2;
      state.pickups.push({
        x: op.x + Math.cos(ang) * 20,
        y: op.y + Math.sin(ang) * 20,
        slideTargetX: needsSlide ? dest.x : dest.x,
        slideTargetY: needsSlide ? dest.y : dest.y,
        radius: 20,
        kind: itemDef.kind,
        sub: itemDef.sub,
        icon: itemDef.icon,
        label: itemDef.label,
        color: itemDef.color,
        bobPhase: Math.random() * Math.PI * 2,
        ttl: 20,
        maxTtl: 20,
      });
    }
  }
}

function spawnInitialBarrels() {
  state.barrels = [];
  const count = selectedMap === 'city' ? 14 : 6;
  for (let i = 0; i < count; i++) {
    for (let attempt = 0; attempt < 16; attempt++) {
      const bx = randRange(WORLD_MIN + 80, WORLD_MAX - 80);
      const by = randRange(WORLD_MIN + 80, WORLD_MAX - 80);
      if (Math.hypot(bx, by) < 180) continue;
      if (!isPointWalkable(bx, by, 22)) continue;
      const tooClose = state.barrels.some((b) => Math.hypot(b.x - bx, b.y - by) < 260);
      if (tooClose) continue;
      state.barrels.push({
        x: bx,
        y: by,
        radius: 15,
        hp: 45,
        maxHp: 45,
        hitFlash: 0,
      });
      break;
    }
  }
}

function damageBarrel(index, amount) {
  const br = state.barrels[index];
  if (!br) return;
  if (state.multi && state.multi.enabled && !state.multi.isHost) {
    if (br.id != null) {
      br.hitFlash = 0.1;
      sound.playBulletImpact();
      multiClient.relay({ t: 'hit_b', bid: br.id, dmg: amount });
    }
    return;
  }
  br.hp -= amount;
  br.hitFlash = 0.1;
  if (br.hp <= 0) {
    explodeBarrel(index);
  }
}

function explodeBarrel(index) {
  const br = state.barrels[index];
  if (!br) return;
  const bx = br.x;
  const by = br.y;
  state.barrels.splice(index, 1);
  // 파괴된 드럼통은 3분(180초) 뒤 랜덤 위치에 다시 재생성
  state.barrelRespawns.push({ timer: 180 });
  if (state.multi && state.multi.enabled && state.multi.isHost && typeof multiClient !== 'undefined') {
    multiClient.relay({ t: 'ev', sub: 'napalm', x: Math.round(bx), y: Math.round(by) });
  }

  explodeAt(bx, by, 125, 145, false);
  state.napalmZones.push({
    x: bx,
    y: by,
    radius: NAPALM_RADIUS,
    life: NAPALM_DURATION,
    maxLife: NAPALM_DURATION,
    tickTimer: 0,
  });
  addFloatingText(bx, by - 26, '🔥 NAPALM!', '#f97316');
  showToast('🔥 드럼통 폭발! 네이팜 화염 지대가 형성되었습니다!', 2.2);
}

// Zombie Spawning with Escape Corridor Guarantee
function pickZombieType() {
  const r = Math.random();
  const lv = state.level;
  if (lv <= 3) return ZOMBIE_TYPES.normal;

  // 비율 기준: 일반 50 : 러너 2 : 브루트 3 : 풍선(숙주) 2 (러너 출몰 확률 대폭 감소)
  const runnerChance = 2 / 60;
  const carrierChance = lv >= 6 ? 2 / 60 : 0;
  const bruteChance = lv >= 8 ? 3 / 60 : 0;

  if (r < bruteChance) return ZOMBIE_TYPES.brute;
  if (r < bruteChance + carrierChance) return ZOMBIE_TYPES.carrier;
  if (r < bruteChance + carrierChance + runnerChance) return ZOMBIE_TYPES.runner;
  return ZOMBIE_TYPES.normal;
}

function spawnZombie() {
  const p = state.player;
  // 멀티플레이 시 살아있는 모든 팀원(방장+게스트) 주변에 고르게 좀비 스폰
  const anchors = [];
  if (!p.dead) anchors.push(p);
  const isMulti = !!(state.multi && state.multi.enabled);
  if (isMulti) {
    for (const rp of state.remotePlayers.values()) {
      if (!rp.dead) anchors.push(rp);
    }
  }
  if (anchors.length === 0) anchors.push(p);

  // 맵 전체 최대 좀비 수 500마리 상한
  const MAX_MAP_ZOMBIES = 500;
  const baseMax = Math.floor(45 + state.difficultyRatio * (MAX_MAP_ZOMBIES - 45));
  const maxZombies = Math.min(MAX_MAP_ZOMBIES, isMulti ? Math.floor(baseMax * (1 + (anchors.length - 1) * 0.4)) : baseMax);
  if (state.zombies.length >= maxZombies) return;

  // 훨씬 넓은 반경에서 사방으로 리스폰 (시야 안개 밖 180~620px)
  const spawnDist = state.visionOuter + randRange(180, 620);

  // 각 플레이어 주변 좀비 수를 세어 가장 적은 플레이어 주변에 우선 스폰
  const anchorCounts = anchors.map((a) => {
    let cnt = 0;
    for (let k = 0; k < state.zombies.length; k++) {
      const z = state.zombies[k];
      if (Math.hypot(z.x - a.x, z.y - a.y) < 950) cnt++;
    }
    return cnt;
  });

  // 진행 방향(앞쪽)을 포함해 360도 전방위에서 스폰되도록 개선 (정면 ±10도 극소 폭만 제외)
  const tinyFrontGap = 0.17;
  const batchCount = 2 + Math.floor(state.difficultyRatio * 3);
  for (let b = 0; b < batchCount; b++) {
    if (state.zombies.length >= maxZombies) break;

    let bestAnchorIdx = 0;
    for (let ai = 1; ai < anchors.length; ai++) {
      if (anchorCounts[ai] < anchorCounts[bestAnchorIdx]) bestAnchorIdx = ai;
    }
    const anchor = anchors[bestAnchorIdx];
    anchorCounts[bestAnchorIdx]++;
    const type = pickZombieType();
    let zx = 0;
    let zy = 0;
    let valid = false;
    for (let attempt = 0; attempt < 8; attempt++) {
      let angle;
      if (attempt < 5 && anchor.isMoving && Math.random() < 0.55) {
        // 이동 중일 때 절반 이상은 진행 방향 전방(±10°~±85°)에서 출현!
        const side = Math.random() < 0.5 ? 1 : -1;
        angle = anchor.moveAngle + side * randRange(tinyFrontGap, 1.48);
      } else {
        angle = randRange(0, Math.PI * 2);
      }
      const dist = attempt < 6 ? spawnDist : randRange(520, 980);
      const candX = anchor.x + Math.cos(angle) * dist;
      const candY = anchor.y + Math.sin(angle) * dist;
      if (!isPointWalkable(candX, candY, type.radius + 2)) continue;
      // 다른 팀원 바로 눈앞(340px 이내)에는 스폰되지 않도록 보호
      const tooCloseToAnyPlayer = anchors.some((a) => Math.hypot(candX - a.x, candY - a.y) < 340);
      if (tooCloseToAnyPlayer) continue;
      zx = candX;
      zy = candY;
      valid = true;
      break;
    }
    if (!valid) continue;

    const hpMult = 0.55 + state.difficultyRatio * 0.75;
    const speedMult = 1 + state.difficultyRatio * 0.14;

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

const BOSS_ROTATION = [
  {
    variant: 'mutant',
    title: '🧬 MUTANT COLOSSUS',
    icon: '🧬',
    toastName: '돌연변이 거수 (MUTANT COLOSSUS)',
    radius: 132,
    speedBase: 112,
    speedStep: 6,
    color: '#991b1b',
    headColor: '#450a0a',
  },
  {
    variant: 'titan',
    title: '🧟 TITAN GIANT',
    icon: '🧟',
    toastName: '초거대 거인 좀비 (TITAN GIANT)',
    radius: 146,
    speedBase: 102,
    speedStep: 5.5,
    color: '#3f6212',
    headColor: '#1a2e05',
  },
  {
    variant: 'serpent',
    title: '🐍 NECRO SERPENT',
    icon: '🐍',
    toastName: '거대 뱀 좀비 (NECRO SERPENT)',
    radius: 88,
    speedBase: 132,
    speedStep: 6.5,
    color: '#065f46',
    headColor: '#022c22',
  },
];

function spawnBoss() {
  const p = state.player;
  state.bossCount += 1;
  state.bossActive = true;
  const bossDef = BOSS_ROTATION[(state.bossCount - 1) % BOSS_ROTATION.length];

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
  const segments = [];
  if (bossDef.variant === 'serpent') {
    for (let s = 0; s < 15; s++) {
      segments.push({
        x: bx,
        y: by,
        r: Math.max(30, 72 - s * 2.6),
      });
    }
  }

  state.zombies.push({
    x: bx,
    y: by,
    radius: bossDef.radius,
    hp: bossHp,
    maxHp: bossHp,
    speed: bossDef.speedBase + Math.min(36, (state.bossCount - 1) * bossDef.speedStep),
    damage: 45,
    score: 1000 * state.bossCount,
    color: bossDef.color,
    headColor: bossDef.headColor,
    typeId: 'boss',
    isBoss: true,
    bossVariant: bossDef.variant,
    bossTitle: bossDef.title,
    bossIcon: bossDef.icon,
    segments,
    slitherPhase: Math.random() * Math.PI * 2,
    stompTimer: 2.8,
    hitFlash: 0,
    vxKnock: 0,
    vyKnock: 0,
    wobble: 0,
    slideSign: 1,
  });

  state.bossAlarmTimer = 3.5;
  bossAlarmOverlay.classList.remove('hidden');
  sound.setBgmMode('boss');
  sound.playBossAlarm();
  addShake(16, 0.6);
  state.flashColor = '#ef4444';
  state.flashAlpha = 0.28;
  showToast(`🚨 BOSS WAVE ${state.bossCount}! ${bossDef.toastName} 출현! (체력 ${bossHp.toLocaleString()})`, 3.8);
  addFloatingText(p.x, p.y - 36, `${bossDef.icon} ${bossDef.title}!`, '#ef4444');
}

function findNearestWalkableSpot(wx, wy, radius = 22, preferAngle = 0) {
  const cx0 = clamp(wx, WORLD_MIN + radius + 4, WORLD_MAX - radius - 4);
  const cy0 = clamp(wy, WORLD_MIN + radius + 4, WORLD_MAX - radius - 4);
  if (isPointWalkable(cx0, cy0, radius)) return { x: cx0, y: cy0 };

  for (let dist = 24; dist <= 336; dist += 24) {
    for (let step = 0; step < 16; step++) {
      const sign = step % 2 === 0 ? 1 : -1;
      const offset = Math.ceil(step / 2) * (Math.PI / 8) * sign;
      const ang = preferAngle + offset;
      const cx = clamp(cx0 + Math.cos(ang) * dist, WORLD_MIN + radius + 4, WORLD_MAX - radius - 4);
      const cy = clamp(cy0 + Math.sin(ang) * dist, WORLD_MIN + radius + 4, WORLD_MAX - radius - 4);
      if (isPointWalkable(cx, cy, radius)) {
        return { x: cx, y: cy };
      }
    }
  }
  return { x: cx0, y: cy0 };
}

function dropBossLoot(bx, by) {
  const p = state.player;
  for (let k = 0; k < 4; k++) {
    const itemDef = pickWeightedItem();
    const ang = (Math.PI * 2 * k) / 4 + randRange(-0.3, 0.3);
    const r = randRange(24, 52);
    const ix = clamp(bx + Math.cos(ang) * r, WORLD_MIN + 26, WORLD_MAX - 26);
    const iy = clamp(by + Math.sin(ang) * r, WORLD_MIN + 26, WORLD_MAX - 26);
    const preferAng = Math.atan2(p.y - iy, p.x - ix);
    const dest = findNearestWalkableSpot(ix, iy, 22, preferAng);
    const needsSlide = Math.hypot(dest.x - ix, dest.y - iy) > 2;
    state.pickups.push({
      x: ix,
      y: iy,
      slideTargetX: needsSlide ? dest.x : undefined,
      slideTargetY: needsSlide ? dest.y : undefined,
      radius: 20,
      kind: itemDef.kind,
      sub: itemDef.sub,
      icon: itemDef.icon,
      label: itemDef.label,
      color: itemDef.color,
      bobPhase: Math.random() * Math.PI * 2,
      ttl: 20,
      maxTtl: 20,
    });
  }
}

function callReinforcements(lx, ly) {
  const lzX = clamp(lx, WORLD_MIN + 110, WORLD_MAX - 110);
  const lzY = clamp(ly, WORLD_MIN + 110, WORLD_MAX - 110);
  const offsets = [
    { dx: -48, dy: -32 },
    { dx: 0, dy: 0 },
    { dx: 48, dy: 32 },
  ];
  const choppers = offsets.map((o) => {
    const tx = clamp(lzX + o.dx, WORLD_MIN + 70, WORLD_MAX - 70);
    const ty = clamp(lzY + o.dy, WORLD_MIN + 70, WORLD_MAX - 70);
    const hx = tx - 560;
    const hy = ty - 240;
    return {
      tx,
      ty,
      x: hx,
      y: hy,
      angle: Math.atan2(ty - hy, tx - hx),
    };
  });
  state.reinforcements.push({
    phase: 'drop_in',
    phaseTimer: 1.4,
    lzX,
    lzY,
    anchorX: lzX,
    anchorY: lzY,
    choppers,
    soldiers: [],
    humvees: [],
  });
  sound.playHelicopter(true);
  sound.playPickup('vehicle');
  showToast('🚁 치누크 3대 편대 접근 중! 지원군(특공대 8명 + 험비 2대) 강하!', 3.2);
  addFloatingText(lzX, lzY - 34, '🪖 REINFORCEMENTS INBOUND!', '#a3e635');
}

function deployReinforcements(rf) {
  for (let i = 0; i < state.zombies.length; i++) {
    const z = state.zombies[i];
    if (z.isBoss) continue;
    const dx = z.x - rf.lzX;
    const dy = z.y - rf.lzY;
    const d = Math.hypot(dx, dy);
    if (d < 120) {
      const ang = d > 1 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      z.vxKnock += Math.cos(ang) * 280;
      z.vyKnock += Math.sin(ang) * 280;
    }
  }

  // 험비 2대 (플레이어를 둘러싸는 좌/우 외곽 방어선)
  const humveeSlots = [
    { sx: -76, sy: 0 },
    { sx: 76, sy: 0 },
  ];
  rf.humvees = humveeSlots.map((sl) => {
    const pos = findNearestWalkableSpot(rf.lzX + sl.sx, rf.lzY + sl.sy, 22, 0);
    return {
      x: pos.x,
      y: pos.y,
      slotX: sl.sx,
      slotY: sl.sy,
      radius: 22,
      hp: 150,
      maxHp: 150,
      moveAngle: 0,
      aimAngle: 0,
      fireTimer: randRange(0.05, 0.15),
      muzzleFlashTimer: 0,
      invulnTimer: 1.6,
    };
  });

  // 특공대 8명 (플레이어를 360도 둥글게 둘러싸는 원형 스크럼)
  rf.soldiers = [];
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI * 2 * i) / 8 + Math.PI / 8;
    const rDist = 58;
    const sx = Math.cos(a) * rDist;
    const sy = Math.sin(a) * rDist;
    const pos = findNearestWalkableSpot(rf.lzX + sx, rf.lzY + sy, 14, a);
    rf.soldiers.push({
      x: pos.x,
      y: pos.y,
      slotX: sx,
      slotY: sy,
      walkPhase: Math.random() * Math.PI * 2,
      isMoving: false,
      aimAngle: a,
      fireTimer: randRange(0.02, 0.16),
      muzzleFlashTimer: 0,
      invulnTimer: 1.6,
    });
  }
  showToast('🪖 지원군 전개 완료! (특공대 8명 + 험비 2대, 전멸 시까지 엄호)', 3.0);
}

function callSpecOps(lx, ly) {
  const lzX = clamp(lx, WORLD_MIN + 70, WORLD_MAX - 70);
  const lzY = clamp(ly, WORLD_MIN + 70, WORLD_MAX - 70);
  const heliX = lzX - 540;
  const heliY = lzY - 220;
  const so = {
    phase: 'drop_in',
    lzX,
    lzY,
    heliX,
    heliY,
    heliAngle: Math.atan2(lzY - heliY, lzX - heliX),
    timer: SPECOPS_DURATION,
    phaseTimer: 1.35,
    units: [],
  };
  state.specOpsList.push(so);
  sound.playHelicopter(true);
  sound.playPickup('vehicle');
  showToast(`🚁 치누크 헬기 접근 중! 특수부대 ${state.specOpsList.length}부대 강하!`, 3.0);
  addFloatingText(lzX, lzY - 30, '🚁 CHINOOK INBOUND!', '#a3e635');
}

function deploySpecOpsSquad(so) {
  so.units = [];
  // 착륙 하강풍으로 LZ 바로 위 일반 좀비들을 살짝 밀어내어 착륙 즉시 전사 방지
  for (let i = 0; i < state.zombies.length; i++) {
    const z = state.zombies[i];
    if (z.isBoss) continue;
    const dx = z.x - so.lzX;
    const dy = z.y - so.lzY;
    const d = Math.hypot(dx, dy);
    if (d < 95) {
      const ang = d > 1 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      z.vxKnock += Math.cos(ang) * 260;
      z.vyKnock += Math.sin(ang) * 260;
    }
  }

  for (let i = 0; i < 5; i++) {
    const a = (Math.PI * 2 * i) / 5 - Math.PI / 2;
    const rawX = clamp(so.lzX + Math.cos(a) * 32, WORLD_MIN + 24, WORLD_MAX - 24);
    const rawY = clamp(so.lzY + Math.sin(a) * 32, WORLD_MIN + 24, WORLD_MAX - 24);
    const pos = findNearestWalkableSpot(rawX, rawY, 14, a);
    so.units.push({
      x: pos.x,
      y: pos.y,
      patrolX: pos.x,
      patrolY: pos.y,
      moveTimer: randRange(0.5, 1.8),
      walkPhase: Math.random() * Math.PI * 2,
      isMoving: false,
      aimAngle: a,
      fireTimer: randRange(0.02, 0.14),
      muzzleFlashTimer: 0,
      invulnTimer: 1.5,
    });
  }
  const totalUnits = state.specOpsList.reduce((acc, s) => acc + s.units.length, 0);
  showToast(`🪖 특수부대 5명 전개! (현재 총 ${totalUnits}명 작전 중)`, 2.8);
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
      damageZombie(i, appliedDmg, 0, 0, true, !isNuke);
    }
  }

  if (isNuke) {
    state.corpses = [];
  } else {
    for (let k = state.corpses.length - 1; k >= 0; k--) {
      const c = state.corpses[k];
      if (Math.hypot(c.x - x, c.y - y) <= radius + c.radius) {
        damageCorpse(k, damage);
      }
    }
  }

  for (let oIdx = 0; oIdx < state.outposts.length; oIdx++) {
    const op = state.outposts[oIdx];
    if (!op.liberated && Math.hypot(op.x - x, op.y - y) <= radius + op.radius) {
      damageOutpost(op, isNuke ? 1200 : damage);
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
  sound.playAirRaidSiren(9.8);
  showToast('☢️ 핵폭탄 투하 요청! 10초 뒤 대폭발이 일어납니다!', 3.2);
  addFloatingText(p.x, p.y - 34, '☢️ NUKE IN 10s!', '#fde047');
}

function triggerNuke() {
  const p = state.player;
  sound.stopAirRaidSiren();
  state.nukePeaceTimer = NUKE_PEACE_DURATION;
  state.flashColor = '#fef9c3';
  state.flashAlpha = 0.92;
  state.nukeEffects.push({
    x: p.x,
    y: p.y,
    life: 3.4,
    maxLife: 3.4,
  });
  explodeAt(p.x, p.y, 900, 99999, true);
  if (state.multi && state.multi.enabled && state.multi.isHost && typeof multiClient !== 'undefined') {
    multiClient.relay({ t: 'ev', sub: 'nuke_boom', x: Math.round(p.x), y: Math.round(p.y) });
  }
  showToast('☢️ 핵폭탄 투하! 10초간 좀비가 나타나지 않습니다!', 3.8);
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

function damageCorpse(cIdx, amount) {
  const c = state.corpses[cIdx];
  if (!c) return;
  c.hp -= amount;
  c.hitFlash = 0.1;
  sound.playBulletImpact();
  if (c.hp <= 0) {
    state.score += 10;
    sound.playKill(c.typeId);
    if (state.decals.length < 180) {
      state.decals.push({ x: c.x, y: c.y, radius: c.radius * 1.15, alpha: 0.5 });
    }
    for (let i = 0; i < 6; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = randRange(35, 140);
      state.particles.push({
        x: c.x,
        y: c.y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        radius: randRange(2.5, 4.5),
        color: '#ef4444',
        life: randRange(0.2, 0.4),
        maxLife: 0.4,
      });
    }
    state.corpses.splice(cIdx, 1);
  }
}

const Z_TYPE_LIST = ['normal', 'runner', 'brute', 'carrier'];
const Z_TYPE_TO_IDX = { normal: 0, runner: 1, brute: 2, carrier: 3 };

function handleMultiRelay(msg) {
  if (!state || !state.multi || !state.multi.enabled || !msg || !msg.payload) return;
  const { from, payload } = msg;
  const t = payload.t;

  if (t === 'p') {
    const rp = state.remotePlayers.get(from);
    if (!rp) return;
    rp.tx = payload.x;
    rp.ty = payload.y;
    rp.vx = payload.vx || 0;
    rp.vy = payload.vy || 0;
    rp.moveAngle = payload.ma || 0;
    rp.aimAngle = payload.aa || 0;
    rp.isMoving = !!payload.mv;
    rp.hasArmor = !!payload.arm;
    rp.dead = !!payload.dead;
    rp.revivesUsed = payload.ru ?? (rp.revivesUsed || 0);
    rp.hp = payload.hp ?? 1;
    if (payload.ch) rp.characterId = payload.ch;
    if (payload.wp && WEAPONS[payload.wp]) rp.weapon = WEAPONS[payload.wp];
    rp.vehicle = payload.vh && VEHICLES[payload.vh] ? VEHICLES[payload.vh] : null;
    if (Array.isArray(payload.al)) {
      if (!rp.allies) rp.allies = [];
      rp.allies.length = payload.al.length;
      for (let i = 0; i < payload.al.length; i++) {
        const [ax, ay, aa] = payload.al[i];
        const prev = rp.allies[i];
        if (prev) {
          prev.tx = ax;
          prev.ty = ay;
          prev.aimAngle = aa || 0;
        } else {
          rp.allies[i] = { x: ax, y: ay, tx: ax, ty: ay, aimAngle: aa || 0, walkPhase: Math.random() * Math.PI * 2, muzzleFlashTimer: 0 };
        }
      }
    }
    if (Array.isArray(payload.so)) {
      if (!rp.specOpsList) rp.specOpsList = [];
      rp.specOpsList.length = payload.so.length;
      for (let i = 0; i < payload.so.length; i++) {
        const [phase, lzX, lzY, hx, hy, ha, unitsRaw] = payload.so[i];
        let s = rp.specOpsList[i];
        if (!s) {
          s = { phase, lzX, lzY, heliX: hx, heliY: hy, theliX: hx, theliY: hy, heliAngle: ha || 0, units: [] };
          rp.specOpsList[i] = s;
        } else {
          s.phase = phase;
          s.lzX = lzX;
          s.lzY = lzY;
          s.theliX = hx;
          s.theliY = hy;
          s.heliAngle = ha || 0;
        }
        const uArr = Array.isArray(unitsRaw) ? unitsRaw : [];
        s.units.length = uArr.length;
        for (let j = 0; j < uArr.length; j++) {
          const [ux, uy, ua] = uArr[j];
          const pu = s.units[j];
          if (pu) {
            pu.tx = ux;
            pu.ty = uy;
            pu.aimAngle = ua || 0;
          } else {
            s.units[j] = { x: ux, y: uy, tx: ux, ty: uy, aimAngle: ua || 0, walkPhase: Math.random() * Math.PI * 2, muzzleFlashTimer: 0 };
          }
        }
      }
    }
    return;
  }

  if (t === 'shots' && Array.isArray(payload.list)) {
    const rp = state.remotePlayers.get(from);
    if (rp) rp.muzzleFlashTimer = 0.06;
    for (const b of payload.list) {
      state.bullets.push({
        x: b[0],
        y: b[1],
        vx: b[2],
        vy: b[3],
        color: b[4] || '#fde047',
        radius: b[5] || 4,
        life: b[6] || 0.6,
        maxLife: b[6] || 0.6,
        damage: 0,
        knockback: 0,
        pierceLeft: 1,
        hitIds: new Set(),
        visualOnly: true,
      });
    }
    return;
  }

  if (t === 'beams' && Array.isArray(payload.list)) {
    const rp = state.remotePlayers.get(from);
    if (rp) rp.muzzleFlashTimer = 0.08;
    for (const bm of payload.list) {
      if (bm.l && Array.isArray(bm.pts)) {
        state.beams.push({
          isLightning: true,
          points: bm.pts.map((pt) => ({ x: pt[0], y: pt[1] })),
          color: bm.c || '#a78bfa',
          life: bm.lf || 0.22,
          maxLife: bm.lf || 0.22,
        });
      } else {
        state.beams.push({
          x1: bm.x1,
          y1: bm.y1,
          x2: bm.x2,
          y2: bm.y2,
          color: bm.c || '#38bdf8',
          life: bm.lf || 0.2,
          maxLife: bm.lf || 0.2,
        });
      }
    }
    return;
  }

  if (t === 'hit' && state.multi.isHost) {
    const idx = state.zombies.findIndex((z) => z.id === payload.zid);
    if (idx !== -1) {
      damageZombie(idx, payload.dmg || 20, payload.kx || 0, payload.ky || 0, true);
    }
    return;
  }

  if (t === 'hit_o' && state.multi.isHost) {
    const op = state.outposts[payload.oid];
    if (op) damageOutpost(op, payload.dmg || 20);
    return;
  }

  if (t === 'hit_b' && state.multi.isHost) {
    const idx = state.barrels.findIndex((b) => b.id === payload.bid);
    if (idx !== -1) damageBarrel(idx, payload.dmg || 20);
    return;
  }

  if (t === 'pick' && state.multi.isHost) {
    const idx = state.pickups.findIndex((it) => it.id === payload.pid);
    if (idx !== -1) state.pickups.splice(idx, 1);
    return;
  }

  if (t === 'revive') {
    if (payload.targetId === state.multi.myId && state.player.dead && (state.player.revivesUsed || 0) < 1) {
      state.player.dead = false;
      state.player.revivesUsed = (state.player.revivesUsed || 0) + 1;
      state.player.hp = PLAYER_MAX_HP;
      state.player.invulnTimer = 3.0;
      addFloatingText(state.player.x, state.player.y - 28, '💚 부활!', '#4ade80');
      showToast('💚 팀원이 당신을 부활시켰습니다! (남은 부활 기회 0회 · 3초 무적)', 2.8);
    }
    return;
  }

  if (t === 'chat') {
    const rp = state.remotePlayers.get(from);
    if (rp && payload.text) {
      rp.chatText = String(payload.text).slice(0, 20);
      rp.chatTimer = 3.0;
    }
    return;
  }

  if (t === 'gameover') {
    triggerGameOver();
    return;
  }

  if (t === 'ev') {
    const who = payload.who || '팀원';
    if (payload.sub === 'nuke') {
      state.nukeCountdownTimer = 10.0;
      state.nukeBeepSec = 10;
      sound.playAirRaidSiren(9.8);
      showToast(`☢️ ${who}님이 핵폭탄을 획득했습니다! 10초 뒤 대폭발!`, 3.5);
      addFloatingText(state.player.x, state.player.y - 34, `☢️ ${who} NUKE!`, '#fde047');
    } else if (payload.sub === 'nuke_boom') {
      sound.stopAirRaidSiren();
      state.nukePeaceTimer = NUKE_PEACE_DURATION;
      state.flashColor = '#fef9c3';
      state.flashAlpha = 0.92;
      const nx = payload.x ?? state.player.x;
      const ny = payload.y ?? state.player.y;
      state.nukeEffects.push({ x: nx, y: ny, life: 3.4, maxLife: 3.4 });
      addShake(24, 0.75);
      sound.playNuke();
      showToast('☢️ 핵폭탄 투하! 10초간 좀비가 나타나지 않습니다!', 3.8);
    } else if (payload.sub === 'bomb') {
      const bx = payload.x ?? state.player.x;
      const by = payload.y ?? state.player.y;
      state.flashColor = '#fed7aa';
      state.flashAlpha = 0.45;
      if (state.multi.isHost) {
        explodeAt(bx, by, BOMB_BLAST_RADIUS, 9999, false);
      } else {
        state.rings.push({ x: bx, y: by, radius: 22, maxRadius: BOMB_BLAST_RADIUS, life: 0.45, maxLife: 0.45, color: '#fb923c' });
        sound.playExplosion();
      }
      showToast(`💣 ${who}님이 폭탄을 터뜨렸습니다!`, 2.4);
    } else if (payload.sub === 'cooldown') {
      if (state.multi.isHost) {
        state.difficultyTime = Math.max(0, state.difficultyTime - DIFFICULTY_STEP_SECONDS);
        state.difficultyRatio = clamp(state.difficultyTime / MAX_DIFFICULTY_TIME, 0, 1);
        state.level = Math.max(1, Math.min(MAX_DIFFICULTY_LEVEL, 1 + Math.floor(state.difficultyTime / DIFFICULTY_STEP_SECONDS)));
      }
      sound.playPickup('heal');
      showToast(`❄️ ${who}님이 위협 레벨을 1단계 낮췄습니다!`, 2.5);
    } else if (payload.sub === 'item') {
      showToast(`${payload.icon || '📦'} ${who}님이 ${payload.label || '아이템'} 획득!`, 2.0);
    } else if (payload.sub === 'napalm') {
      const nx = payload.x ?? 0;
      const ny = payload.y ?? 0;
      state.napalmZones.push({ x: nx, y: ny, radius: NAPALM_RADIUS, life: NAPALM_DURATION, maxLife: NAPALM_DURATION });
      state.rings.push({ x: nx, y: ny, radius: 18, maxRadius: NAPALM_RADIUS, life: 0.4, maxLife: 0.4, color: '#fb923c' });
      sound.playExplosion();
    }
    return;
  }

  if (t === 'w' && !state.multi.isHost) {
    state.elapsed = payload.el ?? state.elapsed;
    state.level = payload.lv ?? state.level;
    state.difficultyRatio = payload.dr ?? state.difficultyRatio;
    state.score = payload.sc ?? state.score;
    state.kills = payload.kl ?? state.kills;
    state.bossActive = !!payload.ba;
    if (payload.nc !== undefined) state.nukeCountdownTimer = payload.nc;
    if (payload.np !== undefined) state.nukePeaceTimer = payload.np;
    if (payload.bc !== undefined) state.bossCooldownTimer = payload.bc;
    if (payload.baT !== undefined) {
      state.bossAlarmTimer = payload.baT;
      if (bossAlarmOverlay) bossAlarmOverlay.classList.toggle('hidden', payload.baT <= 0);
    }

    const zList = Array.isArray(payload.zf) ? payload.zf : null;
    if (zList) {
      const bossMetaById = new Map();
      if (Array.isArray(payload.bs)) {
        for (const b of payload.bs) {
          bossMetaById.set(b[0], b); // [id, hp, maxHp, variant, title]
        }
      }
      const existingById = new Map();
      for (const z of state.zombies) {
        if (z.id != null) existingById.set(z.id, z);
      }
      const seenIds = new Set();
      const nextZombies = [];
      for (let i = 0; i < zList.length; i += 5) {
        const zid = zList[i];
        const zx = zList[i + 1];
        const zy = zList[i + 2];
        const tIdx = zList[i + 3];
        const hpPct = zList[i + 4];
        const bMeta = bossMetaById.get(zid);
        const isBoss = !!bMeta;
        const typeId = Z_TYPE_LIST[tIdx] || 'normal';
        const base = ZOMBIE_TYPES[typeId] || ZOMBIE_TYPES.normal;
        const maxHp = bMeta ? bMeta[2] : base.hp;
        const hp = bMeta ? bMeta[1] : Math.max(1, (hpPct / 100) * maxHp);

        seenIds.add(zid);
        let z = existingById.get(zid);
        if (z) {
          z.tx = zx;
          z.ty = zy;
          z.hp = hp;
          z.maxHp = maxHp;
          if (z.bossVariant === 'serpent' && z.segments) {
            let lx = z.x;
            let ly = z.y;
            for (let s = 0; s < z.segments.length; s++) {
              const seg = z.segments[s];
              const sdx = lx - seg.x;
              const sdy = ly - seg.y;
              const sd = Math.hypot(sdx, sdy);
              if (sd > 36) {
                const pull = (sd - 36) / sd;
                seg.x += sdx * pull;
                seg.y += sdy * pull;
              }
              lx = seg.x;
              ly = seg.y;
            }
          }
        } else {
          z = {
            id: zid,
            x: zx,
            y: zy,
            tx: zx,
            ty: zy,
            radius: isBoss ? 125 : base.radius,
            hp,
            maxHp,
            speed: base.speed,
            damage: base.damage,
            score: base.score,
            color: base.color,
            headColor: base.headColor,
            typeId,
            isBoss,
            bossVariant: bMeta ? bMeta[3] : undefined,
            bossTitle: bMeta ? bMeta[4] : undefined,
            hitFlash: 0,
            vxKnock: 0,
            vyKnock: 0,
            wobble: Math.random() * Math.PI * 2,
            slideSign: 1,
          };
          if (z.bossVariant === 'serpent') {
            z.segments = [];
            for (let s = 0; s < 10; s++) {
              z.segments.push({ x: zx, y: zy, r: Math.max(22, 54 - s * 3) });
            }
          }
        }
        nextZombies.push(z);
      }
      // 게스트 화면에서 사라진(처치된) 근처 좀비는 강제 사망 모션(핏자국 + 혈흔 파티클) 재생
      for (const [zid, deadZ] of existingById.entries()) {
        if (seenIds.has(zid)) continue;
        const dToMe = Math.hypot(deadZ.x - state.player.x, deadZ.y - state.player.y);
        if (dToMe < 720) {
          if (state.decals.length < 180) {
            state.decals.push({ x: deadZ.x, y: deadZ.y, radius: deadZ.radius * 1.25, alpha: 0.52 });
          }
          for (let k = 0; k < 7; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = randRange(40, 175);
            state.particles.push({
              x: deadZ.x,
              y: deadZ.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: randRange(2.5, 5.2),
              color: k % 2 === 0 ? '#ef4444' : '#b91c1c',
              life: randRange(0.25, 0.5),
              maxLife: 0.5,
            });
          }
          if (dToMe < 480) sound.playKill(deadZ.typeId || 'normal');
        }
      }
      state.zombies = nextZombies;
    }

    if (Array.isArray(payload.p)) {
      const existingPickups = new Map();
      for (const it of state.pickups) {
        if (it.id != null) existingPickups.set(it.id, it);
      }
      const nextPickups = [];
      for (const row of payload.p) {
        const [pid, px, py, kind, sub, icon, label, color, ttl, maxTtl] = row;
        if (state.multi.collectedPickupIds && state.multi.collectedPickupIds.has(pid)) {
          continue;
        }
        let it = existingPickups.get(pid);
        if (it) {
          it.x = px;
          it.y = py;
          it.ttl = ttl;
        } else {
          it = {
            id: pid,
            x: px,
            y: py,
            radius: 20,
            kind,
            sub,
            icon: icon || '📦',
            label: label || '',
            color: color || '#38bdf8',
            ttl,
            maxTtl: maxTtl || 20,
            bobPhase: Math.random() * Math.PI * 2,
          };
        }
        nextPickups.push(it);
      }
      state.pickups = nextPickups;
    }

    if (Array.isArray(payload.br)) {
      const existingBarrels = new Map();
      for (const br of state.barrels) {
        if (br.id != null) existingBarrels.set(br.id, br);
      }
      const nextBarrels = [];
      for (const row of payload.br) {
        const [bid, bx, by, hp] = row;
        let br = existingBarrels.get(bid);
        if (br) {
          br.x = bx;
          br.y = by;
          br.hp = hp;
        } else {
          br = { id: bid, x: bx, y: by, radius: 15, hp, maxHp: 45, hitFlash: 0 };
        }
        nextBarrels.push(br);
      }
      state.barrels = nextBarrels;
    }

    if (Array.isArray(payload.op)) {
      for (const row of payload.op) {
        const [oid, ox, oy, hp, lib] = row;
        let op = state.outposts[oid];
        if (!op) {
          op = {
            x: ox,
            y: oy,
            radius: 42,
            hp,
            maxHp: 5000,
            liberated: !!lib,
            hitFlash: 0,
            slimePhase: Math.random() * Math.PI * 2,
            gunners: [
              { aimAngle: 0, fireTimer: randRange(0.1, 0.7), muzzleFlash: 0, ox: -16, oy: -14 },
              { aimAngle: 0, fireTimer: randRange(0.1, 0.7), muzzleFlash: 0, ox: 16, oy: -14 },
              { aimAngle: 0, fireTimer: randRange(0.1, 0.7), muzzleFlash: 0, ox: 0, oy: 16 },
            ],
          };
          state.outposts[oid] = op;
        } else {
          op.hp = hp;
          if (lib && !op.liberated) {
            op.liberated = true;
            addFloatingText(op.x, op.y - 46, '💬 땡큐!', '#4ade80');
            showToast('🏰 좀비 거점 해방! 탑 위 3인 엄호 개시!', 3.0);
          }
        }
      }
    }
  }
}

function syncMultiplayer(dt) {
  if (!state.multi || !state.multi.enabled || typeof multiClient === 'undefined') return;
  const p = state.player;

  // Interpolate remote players
  for (const rp of state.remotePlayers.values()) {
    const lerp = Math.min(1, dt * 14);
    rp.x += (rp.tx - rp.x) * lerp;
    rp.y += (rp.ty - rp.y) * lerp;
    if (rp.isMoving) rp.walkPhase += dt * (rp.vehicle ? 14 : 11);
    if (rp.muzzleFlashTimer > 0) rp.muzzleFlashTimer -= dt;
    if (rp.chatTimer > 0) rp.chatTimer = Math.max(0, rp.chatTimer - dt);
    if (rp.allies) {
      for (const al of rp.allies) {
        if (al.tx !== undefined) {
          al.x += (al.tx - al.x) * lerp;
          al.y += (al.ty - al.y) * lerp;
        }
        if (rp.isMoving) al.walkPhase = (al.walkPhase || 0) + dt * 10;
      }
    }
    if (rp.specOpsList) {
      for (const so of rp.specOpsList) {
        if (so.theliX !== undefined) {
          so.heliX += (so.theliX - so.heliX) * lerp;
          so.heliY += (so.theliY - so.heliY) * lerp;
        }
        for (const u of so.units) {
          if (u.tx !== undefined) {
            u.x += (u.tx - u.x) * lerp;
            u.y += (u.ty - u.y) * lerp;
          }
          u.walkPhase = (u.walkPhase || 0) + dt * 9;
        }
      }
    }

    // Alive local player revives downed teammate on touch (1 revive limit per player)
    if (!p.dead && rp.dead && (rp.revivesUsed || 0) < 1 && Math.hypot(rp.x - p.x, rp.y - p.y) < 42) {
      rp.dead = false;
      rp.revivesUsed = (rp.revivesUsed || 0) + 1;
      multiClient.relay({ t: 'revive', targetId: rp.id });
      addFloatingText(rp.x, rp.y - 26, '💚 팀원 부활!', '#4ade80');
      showToast(`💚 ${rp.name}님을 부활시켰습니다! (1회 한정)`, 2.2);
    }
  }

  // Send local player state @ 15Hz
  state.multi.playerSyncTimer += dt;
  if (state.multi.playerSyncTimer >= 0.066) {
    state.multi.playerSyncTimer = 0;
    multiClient.relay({
      t: 'p',
      x: Math.round(p.x),
      y: Math.round(p.y),
      vx: Math.round(p.vx),
      vy: Math.round(p.vy),
      ma: +p.moveAngle.toFixed(2),
      aa: +p.aimAngle.toFixed(2),
      mv: p.isMoving ? 1 : 0,
      wp: p.weapon ? p.weapon.id : 'machinegun',
      ch: p.characterId,
      vh: p.vehicle ? p.vehicle.id : null,
      hp: p.hp,
      arm: p.hasArmor ? 1 : 0,
      dead: p.dead ? 1 : 0,
      ru: p.revivesUsed || 0,
      al: state.allies.map((a) => [Math.round(a.x), Math.round(a.y), +(a.aimAngle || 0).toFixed(2)]),
      so: state.specOpsList.map((s) => [
        s.phase,
        Math.round(s.lzX),
        Math.round(s.lzY),
        Math.round(s.heliX || 0),
        Math.round(s.heliY || 0),
        +(s.heliAngle || 0).toFixed(2),
        (s.units || []).map((u) => [Math.round(u.x), Math.round(u.y), +(u.aimAngle || 0).toFixed(2)]),
      ]),
    });
  }

  // Host broadcasts world snapshot @ 10Hz with ALL zombies in compact flat integer format (zero invisible zombies)
  if (state.multi.isHost) {
    state.multi.worldSyncTimer += dt;
    if (state.multi.worldSyncTimer >= 0.1) {
      state.multi.worldSyncTimer = 0;
      const zFlat = [];
      const bsList = [];
      for (let i = 0; i < state.zombies.length; i++) {
        const z = state.zombies[i];
        if (!z.id) z.id = state.nextEntityId++;
        const tIdx = Z_TYPE_TO_IDX[z.typeId] ?? 0;
        const hpPct = z.maxHp > 0 ? Math.max(1, Math.min(100, Math.ceil((z.hp / z.maxHp) * 100))) : 100;
        zFlat.push(z.id, Math.round(z.x), Math.round(z.y), tIdx, hpPct);
        if (z.isBoss) {
          bsList.push([z.id, Math.round(z.hp), Math.round(z.maxHp), z.bossVariant || '', z.bossTitle || '']);
        }
      }
      const pSlice = state.pickups.map((it) => {
        if (!it.id) it.id = state.nextEntityId++;
        return [
          it.id,
          Math.round(it.x),
          Math.round(it.y),
          it.kind,
          it.sub,
          it.icon || '📦',
          it.label || '',
          it.color || '#38bdf8',
          +it.ttl.toFixed(1),
          +(it.maxTtl || 20).toFixed(1),
        ];
      });
      const brSlice = state.barrels.map((b) => {
        if (!b.id) b.id = state.nextEntityId++;
        return [b.id, Math.round(b.x), Math.round(b.y), Math.round(b.hp)];
      });
      const opSlice = state.outposts.map((o, idx) => [
        idx,
        Math.round(o.x),
        Math.round(o.y),
        Math.round(o.hp),
        o.liberated ? 1 : 0,
      ]);
      multiClient.relay({
        t: 'w',
        el: +state.elapsed.toFixed(1),
        lv: state.level,
        dr: +state.difficultyRatio.toFixed(2),
        sc: state.score,
        kl: state.kills,
        ba: state.bossActive ? 1 : 0,
        nc: +state.nukeCountdownTimer.toFixed(1),
        np: +state.nukePeaceTimer.toFixed(1),
        bc: +state.bossCooldownTimer.toFixed(1),
        baT: +state.bossAlarmTimer.toFixed(1),
        zf: zFlat,
        bs: bsList,
        p: pSlice,
        br: brSlice,
        op: opSlice,
      });
    }
  } else {
    // Guest smoothly interpolates zombie positions toward Host 10Hz snapshot
    const zLerp = Math.min(1, dt * 11);
    for (const z of state.zombies) {
      if (z.tx !== undefined) {
        z.x += (z.tx - z.x) * zLerp;
        z.y += (z.ty - z.y) * zLerp;
      }
      z.wobble += dt * 6;
      if (z.hitFlash > 0) z.hitFlash -= dt;
    }
  }
}

function damageZombie(index, amount, kx = 0, ky = 0, silent = false, canCorpse = true) {
  const z = state.zombies[index];
  if (!z) return;
  if (state.multi && state.multi.enabled && !state.multi.isHost) {
    if (z.id != null) {
      z.hitFlash = 0.1;
      if (!silent) sound.playBulletImpact();
      multiClient.relay({ t: 'hit', zid: z.id, dmg: amount, kx, ky });
    }
    return;
  }
  const extraPlayers = Math.max(0, ((state.multi && state.multi.enabled ? state.multi.playerCount : 1) || 1) - 1);
  const effectiveDmg = (extraPlayers > 0 && amount < 9000) ? amount / (1 + extraPlayers * 0.25) : amount;
  z.hp -= effectiveDmg;
  z.hitFlash = 0.1;
  if (!silent) sound.playBulletImpact();
  const knockMult = z.isBoss ? 0.08 : 1;
  z.vxKnock += kx * knockMult;
  z.vyKnock += ky * knockMult;

  if (z.hp <= 0) {
    state.kills += 1;
    if (state.killsByType[z.typeId] !== undefined) {
      state.killsByType[z.typeId] += 1;
    }
    state.score += z.score;
    if (!silent) sound.playKill(z.typeId);

    if (z.isBoss) {
      state.bossActive = false;
      state.bossCooldownTimer = BOSS_COOLDOWN_DURATION;
      state.nextBossTime = Math.max(state.nextBossTime + BOSS_INTERVAL, state.elapsed + BOSS_INTERVAL);

      // 사망 지점에 무작위 아이템 4개 드랍!
      dropBossLoot(z.x, z.y);

      sound.setBgmMode('normal');
      sound.playBossKill();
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

    // 숙주 좀비(Flood Carrier Form): 총을 맞아 터지면 아주 약한 작은 좀비 4~6마리 방출!
    if (z.typeId === 'carrier' && canCorpse) {
      const miniType = ZOMBIE_TYPES.mini;
      const count = 4 + Math.floor(Math.random() * 3); // 4~6마리
      state.rings.push({
        x: z.x,
        y: z.y,
        radius: 6,
        maxRadius: 56,
        life: 0.28,
        maxLife: 0.28,
        color: '#a3e635',
      });
      for (let m = 0; m < count; m++) {
        if (state.zombies.length >= 700) break;
        const ma = (Math.PI * 2 * m) / count + randRange(-0.25, 0.25);
        const mx = clamp(z.x + Math.cos(ma) * 16, WORLD_MIN + 14, WORLD_MAX - 14);
        const my = clamp(z.y + Math.sin(ma) * 16, WORLD_MIN + 14, WORLD_MAX - 14);
        state.zombies.push({
          x: mx,
          y: my,
          radius: miniType.radius,
          hp: miniType.hp,
          maxHp: miniType.hp,
          speed: miniType.speed * randRange(0.9, 1.12),
          damage: miniType.damage,
          score: miniType.score,
          color: miniType.color,
          headColor: miniType.headColor,
          typeId: 'mini',
          wasRevived: true, // 미니 좀비는 시체 재부활 제외
          hitFlash: 0,
          vxKnock: Math.cos(ma) * 140,
          vyKnock: Math.sin(ma) * 140,
          wobble: Math.random() * Math.PI * 2,
          slideSign: Math.random() < 0.5 ? 1 : -1,
        });
      }
    }

    // 30% 확률로 시체가 남아 3초 뒤 매우 느린 좀비로 부활 (확인사살 가능)
    if (canCorpse && !z.wasRevived && z.typeId !== 'carrier' && state.corpses.length < 120 && Math.random() < 0.30) {
      state.corpses.push({
        x: z.x,
        y: z.y,
        radius: z.radius,
        hp: 22,
        maxHp: 22,
        reviveTimer: 3.0,
        maxRevive: 3.0,
        typeId: z.typeId,
        color: z.color,
        headColor: z.headColor,
        damage: z.damage,
        score: z.score,
        angle: randRange(0, Math.PI * 2),
        hitFlash: 0,
      });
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

  // 사정거리 내 가장 가까운 좀비(들) & 근거리 드럼통 타겟팅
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

  // 가까이 드럼통이 있고 초근접 좀비(115px 이내)가 없으면 드럼통을 타겟으로 인식해 사격!
  let nearestBarrel = null;
  let minBarrelDist = BARREL_TARGET_RANGE;
  for (let i = 0; i < state.barrels.length; i++) {
    const br = state.barrels[i];
    const bd = Math.hypot(br.x - p.x, br.y - p.y);
    if (bd <= minBarrelDist) {
      minBarrelDist = bd;
      nearestBarrel = br;
    }
  }
  if (nearestBarrel && (!target || minDist > 115)) {
    secondTarget = target;
    target = nearestBarrel;
  }

  // 미해방 좀비화 거점도 다른 타겟과 동일한 거리(maxCheckDist / minDist) 기준으로 비교
  for (let i = 0; i < state.outposts.length; i++) {
    const op = state.outposts[i];
    if (op.liberated) continue;
    const od = Math.hypot(op.x - p.x, op.y - p.y);
    if (od <= maxCheckDist && od < minDist) {
      secondDist = minDist;
      secondTarget = target;
      minDist = od;
      target = op;
    } else if (od <= maxCheckDist && od < secondDist) {
      secondDist = od;
      secondTarget = op;
    }
  }

  // 초근접 생존 좀비(140px 이내)가 없으면 쓰러진 시체를 확인사살 타겟으로 인식
  if (!target || minDist > 140) {
    let nearestCorpse = null;
    let minCorpseDist = Math.min(maxCheckDist, minDist);
    for (let i = 0; i < state.corpses.length; i++) {
      const c = state.corpses[i];
      const cd = Math.max(0, Math.hypot(c.x - p.x, c.y - p.y) - c.radius);
      if (cd < minCorpseDist) {
        minCorpseDist = cd;
        nearestCorpse = c;
      }
    }
    if (nearestCorpse) {
      secondTarget = target;
      target = nearestCorpse;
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

  if (w.isChainLightning) {
    // 체인라이트닝건: 가까운 좀비(또는 드럼통/시체)에게 순서대로 전기가 연쇄 전이!
    const sx = p.x + Math.cos(baseAngle) * (p.radius + 8);
    const sy = p.y + Math.sin(baseAngle) * (p.radius + 8);
    const hitSet = new Set();
    const arcNodes = [{ x: sx, y: sy }];
    let curX = sx;
    let curY = sy;

    for (let hop = 0; hop < w.chainCount; hop++) {
      let bestTarget = null;
      let bestType = null; // 'zombie' | 'barrel' | 'corpse'
      let bestIdx = -1;
      let bestDist = hop === 0 ? w.range + 25 : w.chainRange;

      if (hop === 0 && target && Math.hypot(target.x - p.x, target.y - p.y) <= bestDist) {
        bestTarget = target;
        if (state.zombies.includes(target)) {
          bestType = 'zombie';
          bestIdx = state.zombies.indexOf(target);
        } else if (state.barrels.includes(target)) {
          bestType = 'barrel';
          bestIdx = state.barrels.indexOf(target);
        } else if (state.corpses.includes(target)) {
          bestType = 'corpse';
          bestIdx = state.corpses.indexOf(target);
        } else if (state.outposts.includes(target)) {
          bestType = 'outpost';
          bestIdx = state.outposts.indexOf(target);
        }
      } else {
        for (let j = 0; j < state.zombies.length; j++) {
          const z = state.zombies[j];
          if (hitSet.has(z)) continue;
          const d = Math.hypot(z.x - curX, z.y - curY);
          if (d <= bestDist) {
            bestDist = d;
            bestTarget = z;
            bestType = 'zombie';
            bestIdx = j;
          }
        }
        if (!bestTarget) {
          for (let k = 0; k < state.barrels.length; k++) {
            const br = state.barrels[k];
            if (hitSet.has(br)) continue;
            const d = Math.hypot(br.x - curX, br.y - curY);
            if (d <= bestDist) {
              bestDist = d;
              bestTarget = br;
              bestType = 'barrel';
              bestIdx = k;
            }
          }
        }
      }

      if (!bestTarget) break;
      hitSet.add(bestTarget);
      const tx = bestTarget.x;
      const ty = bestTarget.y;
      arcNodes.push({ x: tx, y: ty });

      const hopDmg = Math.max(46, w.damage - hop * 5);
      if (bestType === 'zombie' && bestIdx >= 0) {
        const ang = Math.atan2(ty - curY, tx - curX);
        damageZombie(bestIdx, hopDmg, Math.cos(ang) * w.knockback, Math.sin(ang) * w.knockback);
      } else if (bestType === 'barrel' && bestIdx >= 0) {
        damageBarrel(bestIdx, hopDmg);
      } else if (bestType === 'corpse' && bestIdx >= 0) {
        damageCorpse(bestIdx, hopDmg);
      } else if (bestType === 'outpost' && bestIdx >= 0) {
        damageOutpost(bestTarget, hopDmg);
      }

      // 전기 스파크 파티클
      for (let sp = 0; sp < 4; sp++) {
        const sa = Math.random() * Math.PI * 2;
        const spd = randRange(40, 140);
        state.particles.push({
          x: tx,
          y: ty,
          vx: Math.cos(sa) * spd,
          vy: Math.sin(sa) * spd,
          radius: randRange(2, 3.8),
          color: sp % 2 === 0 ? '#c4b5fd' : '#38bdf8',
          life: 0.22,
          maxLife: 0.22,
        });
      }

      curX = tx;
      curY = ty;
    }

    if (arcNodes.length >= 2) {
      // 각 연결 구간을 지그재그 번개 정점으로 분할
      const jagged = [{ x: arcNodes[0].x, y: arcNodes[0].y }];
      for (let n = 0; n < arcNodes.length - 1; n++) {
        const ax = arcNodes[n].x;
        const ay = arcNodes[n].y;
        const bx = arcNodes[n + 1].x;
        const by = arcNodes[n + 1].y;
        const segLen = Math.hypot(bx - ax, by - ay) || 1;
        const nx = -(by - ay) / segLen;
        const ny = (bx - ax) / segLen;
        const subSteps = 3;
        for (let st = 1; st < subSteps; st++) {
          const frac = st / subSteps;
          const jitter = randRange(-14, 14);
          jagged.push({
            x: ax + (bx - ax) * frac + nx * jitter,
            y: ay + (by - ay) * frac + ny * jitter,
          });
        }
        jagged.push({ x: bx, y: by });
      }
      state.beams.push({
        isLightning: true,
        points: jagged,
        color: '#a78bfa',
        life: 0.22,
        maxLife: 0.22,
      });
      addShake(2.5, 0.06);
      sound.playShoot(w.id);
      return true;
    }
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

    // 레일건 빔 경로 위 드럼통 폭파 & 시체 확인사살
    for (let k = state.barrels.length - 1; k >= 0; k--) {
      const br = state.barrels[k];
      const t = clamp(((br.x - sx) * dx + (br.y - sy) * dy) / lenSq, 0, 1);
      const projX = sx + t * dx;
      const projY = sy + t * dy;
      if (Math.hypot(br.x - projX, br.y - projY) <= br.radius + 14) {
        damageBarrel(k, w.damage);
      }
    }
    for (let k = state.corpses.length - 1; k >= 0; k--) {
      const c = state.corpses[k];
      const t = clamp(((c.x - sx) * dx + (c.y - sy) * dy) / lenSq, 0, 1);
      const projX = sx + t * dx;
      const projY = sy + t * dy;
      if (Math.hypot(c.x - projX, c.y - projY) <= c.radius + 14) {
        damageCorpse(k, w.damage);
      }
    }
    for (let k = 0; k < state.outposts.length; k++) {
      const op = state.outposts[k];
      if (op.liberated) continue;
      const t = clamp(((op.x - sx) * dx + (op.y - sy) * dy) / lenSq, 0, 1);
      const projX = sx + t * dx;
      const projY = sy + t * dy;
      if (Math.hypot(op.x - projX, op.y - projY) <= op.radius + 14) {
        damageOutpost(op, w.damage);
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
  if (state.multi && state.multi.enabled && typeof multiClient !== 'undefined') {
    const me = multiClient.room?.players?.find((pl) => pl.id === multiClient.myId);
    const who = me?.name || '동료';
    if (item.sub === 'nuke') {
      multiClient.relay({ t: 'ev', sub: 'nuke', who, x: Math.round(p.x), y: Math.round(p.y) });
    } else if (item.sub === 'bomb') {
      multiClient.relay({ t: 'ev', sub: 'bomb', who, x: Math.round(p.x), y: Math.round(p.y) });
    } else if (item.sub === 'cooldown') {
      multiClient.relay({ t: 'ev', sub: 'cooldown', who });
    } else {
      multiClient.relay({ t: 'ev', sub: 'item', who, icon: item.icon || '📦', label: item.label || item.sub });
    }
  }
  if (state.usedItems) {
    const existing = state.usedItems.find((u) => u.sub === item.sub && u.kind === item.kind);
    if (existing) {
      existing.count += 1;
    } else {
      state.usedItems.push({ kind: item.kind, sub: item.sub, icon: item.icon, label: item.label, count: 1 });
    }
  }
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
    if (item.sub === 'drone' || item.sub === 'rocket_drone' || item.sub === 'lightning_drone') {
      if (!state.drone.active) {
        state.drone.x = p.x + 36;
        state.drone.y = p.y - 36;
      }
      const dtype = item.sub === 'rocket_drone' ? 'rocket' : item.sub === 'lightning_drone' ? 'lightning' : 'basic';
      state.drone.active = true;
      state.drone.type = dtype;
      state.drone.timer = DRONE_DURATION;
      state.drone.fireTimer = 0.1;
      const dLabel = dtype === 'rocket' ? '🚀 로켓 드론' : dtype === 'lightning' ? '⚡ 라이트닝 드론' : '🛸 전투 드론';
      const dTag = dtype === 'rocket' ? '🚀 ROCKET DRONE!' : dtype === 'lightning' ? '⚡ LIGHTNING DRONE!' : '🛸 DRONE ONLINE!';
      showToast(`${dLabel} 출격! (${DRONE_DURATION}초간 건물 무시 엄호 사격)`);
      addFloatingText(p.x, p.y - 26, dTag, item.color);
    } else if (item.sub === 'scope') {
      state.scopeTimer = SCOPE_DURATION;
      showToast(`🔭 망원경 장착! (${SCOPE_DURATION}초간 시야 대폭 확장)`);
      addFloatingText(p.x, p.y - 26, '🔭 VISION UP!', '#4ade80');
    } else if (item.sub === 'specops') {
      callSpecOps(item.x, item.y);
    } else if (item.sub === 'reinforcements') {
      callReinforcements(item.x, item.y);
    }
  } else if (item.kind === 'ally') {
    sound.playPickup('vehicle');
    if (state.allies.length < 5) {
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
  } else if (item.kind === 'armor') {
    sound.playPickup('vehicle');
    if (!p.hasArmor) {
      p.hasArmor = true;
      showToast('🦺 방탄 갑옷 착용! (1회 피격 방어)', 2.4);
      addFloatingText(p.x, p.y - 26, '🦺 +ARMOR!', '#60a5fa');
    } else {
      state.score += 100;
      showToast('🦺 이미 갑옷을 착용 중입니다! (+100 보너스)', 1.8);
      addFloatingText(p.x, p.y - 26, '🦺 ARMOR FULL +100', '#60a5fa');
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
  if (state.openingFadeTimer > 0) state.openingFadeTimer = Math.max(0, state.openingFadeTimer - dt);
  if (state.openingBannerTimer > 0) state.openingBannerTimer = Math.max(0, state.openingBannerTimer - dt);
  syncMultiplayer(dt);
  const isSimHost = !state.multi || !state.multi.enabled || state.multi.isHost;

  // 1. Time Attack & Difficulty Progression (Steps every 15s, Paused during Boss, Caps at 135s)
  if (isSimHost) {
    state.elapsed += dt;
  }
  if (isSimHost && !state.bossActive) {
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
  const onIce = !p.dead && isPointOnIce(p.x, p.y);
  const speed = p.dead
    ? PLAYER_BASE_SPEED * 1.35
    : PLAYER_BASE_SPEED * (p.charSpeedMult || 1) * (p.vehicle ? p.vehicle.speedMult : 1) * (onIce ? 1.12 : 1);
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

  // 건물 및 강 지형 충돌 처리 (유령 상태일 때는 벽/강 통과 가능, 맵 경계만 제한)
  if (p.dead) {
    p.x = clamp(p.x, WORLD_MIN + p.radius, WORLD_MAX - p.radius);
    p.y = clamp(p.y, WORLD_MIN + p.radius, WORLD_MAX - p.radius);
  } else {
    resolveWorldCollision(p, p.radius);
    for (let oIdx = 0; oIdx < state.outposts.length; oIdx++) {
      const op = state.outposts[oIdx];
      const odx = p.x - op.x;
      const ody = p.y - op.y;
      const od = Math.hypot(odx, ody);
      const minD = op.radius + p.radius;
      if (od < minD) {
        const ang = od > 0.01 ? Math.atan2(ody, odx) : 0;
        p.x = op.x + Math.cos(ang) * minD;
        p.y = op.y + Math.sin(ang) * minD;
      }
    }
  }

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
  if (p.chatTimer > 0) p.chatTimer = Math.max(0, p.chatTimer - dt);

  // 3. Weapon & Vehicle Timers + Auto Nearest Shooting
  const prevBulletLen = state.bullets.length;
  const prevBeamLen = state.beams.length;
  if (p.dead) p.fireTimer = 0.25;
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
      p.invulnTimer = 3.0;
      showToast(`⏱️ ${vName} 탑승 시간이 만료되었습니다! (3초 무적 · 1방 즉사 주의)`, 2.2);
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
          if (d.type === 'rocket') {
            state.bullets.push({
              x: d.x + Math.cos(ang) * 10,
              y: d.y + Math.sin(ang) * 10,
              prevX: d.x,
              prevY: d.y,
              vx: Math.cos(ang) * 580,
              vy: Math.sin(ang) * 580,
              damage: 28,
              rangeLeft: 400,
              radius: 5.5,
              color: '#fb923c',
              knockback: 95,
              pierceLeft: 1,
              isFlame: false,
              isCannon: true,
              blastRadius: 52,
              bypassBuildings: true,
              hitIds: new Set(),
            });
            sound.playShoot('rocket');
            d.fireTimer = 1.35;
          } else if (d.type === 'lightning') {
            // 라이트닝 드론: 플레이어 체인라이트닝보다 살짝 약한 4연쇄 전기 공격 (건물 무시)
            const hitSet = new Set();
            const arcNodes = [{ x: d.x, y: d.y }];
            let curX = d.x;
            let curY = d.y;
            for (let hop = 0; hop < 4; hop++) {
              let bestZ = null;
              let bestIdx = -1;
              let bestD = hop === 0 ? 360 : 140;
              if (hop === 0) {
                bestZ = nearest;
                bestIdx = state.zombies.indexOf(nearest);
              } else {
                for (let j = 0; j < state.zombies.length; j++) {
                  const z = state.zombies[j];
                  if (hitSet.has(z)) continue;
                  const dz = Math.hypot(z.x - curX, z.y - curY);
                  if (dz <= bestD) {
                    bestD = dz;
                    bestZ = z;
                    bestIdx = j;
                  }
                }
              }
              if (!bestZ || bestIdx < 0) break;
              hitSet.add(bestZ);
              arcNodes.push({ x: bestZ.x, y: bestZ.y });
              const hopDmg = Math.max(26, 42 - hop * 4);
              const zAng = Math.atan2(bestZ.y - curY, bestZ.x - curX);
              damageZombie(bestIdx, hopDmg, Math.cos(zAng) * 35, Math.sin(zAng) * 35);
              curX = bestZ.x;
              curY = bestZ.y;
            }
            if (arcNodes.length >= 2) {
              const jagged = [{ x: arcNodes[0].x, y: arcNodes[0].y }];
              for (let n = 0; n < arcNodes.length - 1; n++) {
                const ax = arcNodes[n].x;
                const ay = arcNodes[n].y;
                const bx = arcNodes[n + 1].x;
                const by = arcNodes[n + 1].y;
                const segLen = Math.hypot(bx - ax, by - ay) || 1;
                const nx = -(by - ay) / segLen;
                const ny = (bx - ax) / segLen;
                for (let st = 1; st < 3; st++) {
                  const frac = st / 3;
                  const jitter = randRange(-10, 10);
                  jagged.push({
                    x: ax + (bx - ax) * frac + nx * jitter,
                    y: ay + (by - ay) * frac + ny * jitter,
                  });
                }
                jagged.push({ x: bx, y: by });
              }
              state.beams.push({
                isLightning: true,
                points: jagged,
                color: '#a78bfa',
                life: 0.18,
                maxLife: 0.18,
              });
            }
            sound.playTone({ freq: 1180, endFreq: 360, duration: 0.075, type: 'sawtooth', gain: 0.045 });
            d.fireTimer = 0.68;
          } else {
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
              bypassBuildings: true,
              hitIds: new Set(),
            });
            sound.playTone({ freq: 880, endFreq: 320, duration: 0.045, type: 'sine', gain: 0.03 });
            d.fireTimer = 0.25;
          }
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

  // 치누크 헬기 & 특수부대 작전 (여러 개 동시 중첩 가능!)
  for (let sIdx = state.specOpsList.length - 1; sIdx >= 0; sIdx--) {
    const so = state.specOpsList[sIdx];
    if (so.phase === 'drop_in') {
      so.phaseTimer -= dt;
      const t = 1 - clamp(so.phaseTimer / 1.35, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      so.heliX = (so.lzX - 540) + 540 * ease;
      so.heliY = (so.lzY - 220) + 220 * ease;
      if (so.phaseTimer <= 0) {
        deploySpecOpsSquad(so);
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
        sound.playHelicopter(false);
        showToast('🚁 회수 치누크 헬기 도착! 특수부대가 복귀합니다!', 2.6);
      } else if (so.units.length === 0) {
        showToast('💀 특수부대 전원이 좀비에게 전사했습니다!', 2.5);
        state.specOpsList.splice(sIdx, 1);
        continue;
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
        state.specOpsList.splice(sIdx, 1);
        continue;
      }
    }

    // 전개된 특수부대원 5명: LZ 주변을 실제 사람처럼 기동/회피하며 기관총 사격
    for (let i = 0; i < so.units.length; i++) {
      const u = so.units[i];
      if (u.muzzleFlashTimer > 0) u.muzzleFlashTimer -= dt;
      if (u.invulnTimer > 0) u.invulnTimer -= dt;

      if (so.phase === 'extract_in') {
        u.patrolX = so.lzX;
        u.patrolY = so.lzY;
      } else {
        u.moveTimer -= dt;
        if (u.moveTimer <= 0) {
          u.moveTimer = randRange(1.2, 2.5);
          const pa = randRange(0, Math.PI * 2);
          const pd = randRange(22, 82);
          u.patrolX = clamp(so.lzX + Math.cos(pa) * pd, WORLD_MIN + 24, WORLD_MAX - 24);
          u.patrolY = clamp(so.lzY + Math.sin(pa) * pd, WORLD_MIN + 24, WORLD_MAX - 24);
        }
      }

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

      let moveTargetX = u.patrolX;
      let moveTargetY = u.patrolY;
      if (nearest && minD < 75 && so.phase !== 'extract_in') {
        const awayA = Math.atan2(u.y - nearest.y, u.x - nearest.x);
        moveTargetX = clamp(so.lzX + Math.cos(awayA) * 70, WORLD_MIN + 24, WORLD_MAX - 24);
        moveTargetY = clamp(so.lzY + Math.sin(awayA) * 70, WORLD_MIN + 24, WORLD_MAX - 24);
      }

      const mdx = moveTargetX - u.x;
      const mdy = moveTargetY - u.y;
      const mDist = Math.hypot(mdx, mdy);
      if (mDist > 5) {
        u.isMoving = true;
        const uSpd = 88;
        u.x += (mdx / mDist) * uSpd * dt;
        u.y += (mdy / mDist) * uSpd * dt;
        u.walkPhase += dt * 11;
        resolveWorldCollision(u, 13);
      } else {
        u.isMoving = false;
      }

      u.fireTimer -= dt;
      if (u.fireTimer <= 0) {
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

  // 지원군 (치누크 3대 + 특공대 8명 + 험비 2대): 스크럼 유지하며 플레이어를 아주 천천히 추적, 전원 사망 시까지 동행
  for (let rIdx = state.reinforcements.length - 1; rIdx >= 0; rIdx--) {
    const rf = state.reinforcements[rIdx];
    if (rf.phase === 'drop_in') {
      rf.phaseTimer -= dt;
      const t = 1 - clamp(rf.phaseTimer / 1.4, 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      for (const ch of rf.choppers) {
        ch.x = (ch.tx - 560) + 560 * ease;
        ch.y = (ch.ty - 240) + 240 * ease;
      }
      if (rf.phaseTimer <= 0) {
        deployReinforcements(rf);
        rf.phase = 'drop_out';
        rf.phaseTimer = 1.1;
      }
    } else if (rf.phase === 'drop_out') {
      rf.phaseTimer -= dt;
      for (const ch of rf.choppers) {
        ch.x += Math.cos(ch.angle) * 520 * dt;
        ch.y += Math.sin(ch.angle) * 520 * dt;
      }
      if (rf.phaseTimer <= 0) {
        rf.phase = 'active';
      }
    }

    if (rf.phase === 'drop_out' || rf.phase === 'active') {
      if (rf.soldiers.length === 0 && rf.humvees.length === 0) {
        showToast('💀 호출한 지원군(특공대·험비)이 모두 전멸했습니다!', 2.5);
        state.reinforcements.splice(rIdx, 1);
        continue;
      }

      // 플레이어 중심을 향해 둥글게 둘러싼 채 아주 천천히 이동(72 px/s, 텔레포트 없음)
      const goalAnchorX = clamp(p.x, WORLD_MIN + 80, WORLD_MAX - 80);
      const goalAnchorY = clamp(p.y, WORLD_MIN + 80, WORLD_MAX - 80);
      const adx = goalAnchorX - rf.anchorX;
      const ady = goalAnchorY - rf.anchorY;
      const aDist = Math.hypot(adx, ady);
      if (aDist > 12) {
        const anchorSpeed = 72;
        const step = Math.min(aDist, anchorSpeed * dt);
        rf.anchorX += (adx / aDist) * step;
        rf.anchorY += (ady / aDist) * step;
      }

      // 험비 2대 이동 및 루프 기관총 사격
      for (const h of rf.humvees) {
        if (h.invulnTimer > 0) h.invulnTimer -= dt;
        if (h.muzzleFlashTimer > 0) h.muzzleFlashTimer -= dt;
        const tx = clamp(rf.anchorX + h.slotX, WORLD_MIN + 26, WORLD_MAX - 26);
        const ty = clamp(rf.anchorY + h.slotY, WORLD_MIN + 26, WORLD_MAX - 26);
        const hdx = tx - h.x;
        const hdy = ty - h.y;
        const hDist = Math.hypot(hdx, hdy);
        if (hDist > 6) {
          const spd = Math.min(hDist * 2.5, 76);
          h.x += (hdx / hDist) * spd * dt;
          h.y += (hdy / hDist) * spd * dt;
          h.moveAngle = Math.atan2(hdy, hdx);
          resolveWorldCollision(h, h.radius);
        }

        h.fireTimer -= dt;
        if (h.fireTimer <= 0) {
          let nearest = null;
          let minD = 480;
          for (let j = 0; j < state.zombies.length; j++) {
            const z = state.zombies[j];
            const dz = Math.max(0, Math.hypot(z.x - h.x, z.y - h.y) - z.radius);
            if (dz < minD) {
              minD = dz;
              nearest = z;
            }
          }
          if (nearest) {
            const ang = Math.atan2(nearest.y - h.y, nearest.x - h.x) + randRange(-0.06, 0.06);
            h.aimAngle = ang;
            h.muzzleFlashTimer = 0.045;
            state.bullets.push({
              x: h.x + Math.cos(ang) * 18,
              y: h.y + Math.sin(ang) * 18,
              prevX: h.x + Math.cos(ang) * 10,
              prevY: h.y + Math.sin(ang) * 10,
              vx: Math.cos(ang) * 900,
              vy: Math.sin(ang) * 900,
              damage: 28,
              rangeLeft: 500,
              radius: 4.2,
              color: '#bef264',
              knockback: 75,
              pierceLeft: 1,
              isFlame: false,
              isCannon: false,
              hitIds: new Set(),
            });
            h.fireTimer = 0.15;
          } else {
            h.fireTimer = 0.1;
          }
        }
      }

      // 지원군 특공대 8명 스크럼 이동 및 사격
      for (const u of rf.soldiers) {
        if (u.invulnTimer > 0) u.invulnTimer -= dt;
        if (u.muzzleFlashTimer > 0) u.muzzleFlashTimer -= dt;
        const tx = clamp(rf.anchorX + u.slotX, WORLD_MIN + 20, WORLD_MAX - 20);
        const ty = clamp(rf.anchorY + u.slotY, WORLD_MIN + 20, WORLD_MAX - 20);
        const udx = tx - u.x;
        const udy = ty - u.y;
        const uDist = Math.hypot(udx, udy);
        if (uDist > 5) {
          u.isMoving = true;
          const spd = Math.min(uDist * 2.8, 76);
          u.x += (udx / uDist) * spd * dt;
          u.y += (udy / uDist) * spd * dt;
          u.walkPhase += dt * 9;
          resolveWorldCollision(u, 13);
        } else {
          u.isMoving = false;
        }

        u.fireTimer -= dt;
        if (u.fireTimer <= 0) {
          let nearest = null;
          let minD = 440;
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
              vx: Math.cos(ang) * 850,
              vy: Math.sin(ang) * 850,
              damage: 20,
              rangeLeft: 460,
              radius: 3.6,
              color: '#a3e635',
              knockback: 50,
              pierceLeft: 1,
              isFlame: false,
              isCannon: false,
              hitIds: new Set(),
            });
            u.fireTimer = 0.18;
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

  if (state.multi && state.multi.enabled && state.bullets.length > prevBulletLen) {
    const shots = state.bullets.slice(prevBulletLen).map((b) => [
      Math.round(b.x),
      Math.round(b.y),
      Math.round(b.vx),
      Math.round(b.vy),
      b.color || '#fde047',
      b.radius || 4,
      +(b.life || 0.6).toFixed(2),
    ]);
    multiClient.relay({ t: 'shots', list: shots });
  }

  if (state.multi && state.multi.enabled && state.beams.length > prevBeamLen) {
    const beams = state.beams.slice(prevBeamLen).map((bm) =>
      bm.isLightning
        ? {
            l: 1,
            pts: (bm.points || []).map((pt) => [Math.round(pt.x), Math.round(pt.y)]),
            c: bm.color || '#a78bfa',
            lf: +(bm.life || 0.22).toFixed(2),
          }
        : {
            l: 0,
            x1: Math.round(bm.x1),
            y1: Math.round(bm.y1),
            x2: Math.round(bm.x2),
            y2: Math.round(bm.y2),
            c: bm.color || '#38bdf8',
            lf: +(bm.life || 0.2).toFixed(2),
          }
    );
    multiClient.relay({ t: 'beams', list: beams });
  }

  // 4. Boss Wave Trigger (Every 2 mins), Boss Cooldown (15s), Nuke Peace & Zombie Spawning
  if (isSimHost && !state.bossActive && state.elapsed >= state.nextBossTime) {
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
    if (isSimHost && state.nukeCountdownTimer <= 0) {
      triggerNuke();
    }
  }
  if (state.nukePeaceTimer > 0) {
    state.nukePeaceTimer = Math.max(0, state.nukePeaceTimer - dt);
    if (state.nukePeaceTimer > 0 && !state.bossActive) {
      sound.setBgmMode('nuke');
    } else if (state.nukePeaceTimer <= 0 && !state.bossActive) {
      sound.setBgmMode('normal');
    }
  }

  if (isSimHost && !state.bossActive && state.bossCooldownTimer <= 0 && state.nukePeaceTimer <= 0) {
    state.zombieSpawnTimer -= dt;
    if (state.zombieSpawnTimer <= 0) {
      spawnZombie();
      // 초반부터 적당히 많이 나오고 난이도에 따라 점진적으로 가속: 0.56s -> 0.22s
      const interval = 0.56 - state.difficultyRatio * 0.34;
      state.zombieSpawnTimer = Math.max(0.22, interval);
    }
  }

  // 파괴된 드럼통 3분(180초) 후 랜덤 위치 재생성
  for (let i = state.barrelRespawns.length - 1; i >= 0; i--) {
    state.barrelRespawns[i].timer -= dt;
    if (state.barrelRespawns[i].timer <= 0) {
      state.barrelRespawns.splice(i, 1);
      for (let attempt = 0; attempt < 20; attempt++) {
        const bx = randRange(WORLD_MIN + 80, WORLD_MAX - 80);
        const by = randRange(WORLD_MIN + 80, WORLD_MAX - 80);
        if (Math.hypot(bx - p.x, by - p.y) < 240) continue;
        if (!isPointWalkable(bx, by, 22)) continue;
        const tooClose = state.barrels.some((b) => Math.hypot(b.x - bx, b.y - by) < 260);
        if (tooClose) continue;
        state.barrels.push({ x: bx, y: by, radius: 15, hp: 45, maxHp: 45, hitFlash: 0 });
        break;
      }
    }
  }

  // 쓰러진 좀비 시체 업데이트 (3초 경과 시 매우 느린 좀비로 부활, 차량으로 밟으면 즉시 확인사살)
  for (let i = state.corpses.length - 1; i >= 0; i--) {
    const c = state.corpses[i];
    if (c.hitFlash > 0) c.hitFlash -= dt;
    if (p.vehicle && Math.hypot(c.x - p.x, c.y - p.y) < p.radius + c.radius) {
      damageCorpse(i, 999);
      continue;
    }
    c.reviveTimer -= dt;
    if (c.reviveTimer <= 0) {
      state.corpses.splice(i, 1);
      if (state.zombies.length < 700) {
        state.zombies.push({
          x: c.x,
          y: c.y,
          radius: c.radius,
          hp: 35,
          maxHp: 35,
          speed: 22,
          damage: c.damage,
          score: c.score,
          color: '#6b7280',
          headColor: '#374151',
          typeId: c.typeId,
          wasRevived: true,
          hitFlash: 0,
          vxKnock: 0,
          vyKnock: 0,
          wobble: Math.random() * Math.PI * 2,
          slideSign: Math.random() < 0.5 ? 1 : -1,
        });
        addFloatingText(c.x, c.y - 20, '🧟 부활!', '#c084fc');
      }
    }
  }

  // 5. Item Spawning & Pickup (아이템 생성 대폭 축소)
  if (isSimHost) {
    state.itemSpawnTimer -= dt;
    if (state.itemSpawnTimer <= 0) {
      if (state.pickups.length < 3) {
        spawnPickup(Math.random() < 0.65);
      }
      state.itemSpawnTimer = randRange(8.5, 13.5);
    }
  }

  for (let i = state.pickups.length - 1; i >= 0; i--) {
    const it = state.pickups[i];
    it.bobPhase += dt * 3.5;
    if (it.slideTargetX !== undefined && it.slideTargetY !== undefined) {
      const sdx = it.slideTargetX - it.x;
      const sdy = it.slideTargetY - it.y;
      if (Math.hypot(sdx, sdy) <= 2) {
        it.x = it.slideTargetX;
        it.y = it.slideTargetY;
        it.slideTargetX = undefined;
        it.slideTargetY = undefined;
      } else {
        const ease = Math.min(1, dt * 6.5);
        it.x += sdx * ease;
        it.y += sdy * ease;
      }
    } else {
      it.ttl -= dt;
    }
    const d = Math.hypot(it.x - p.x, it.y - p.y);
    if (!p.dead && d <= p.radius + it.radius + 6) {
      if (!isSimHost && it.id != null) {
        if (state.multi.collectedPickupIds) {
          state.multi.collectedPickupIds.add(it.id);
        }
        multiClient.relay({ t: 'pick', pid: it.id });
      }
      collectPickup(it);
      state.pickups.splice(i, 1);
      continue;
    }
    if (isSimHost && (it.ttl <= 0 || d > 1500)) {
      state.pickups.splice(i, 1);
    }
  }

  // 5.5 Outposts Update (해방된 거점 탑 위 3명의 미약한 권총 엄호 사격)
  for (let oIdx = 0; oIdx < state.outposts.length; oIdx++) {
    const op = state.outposts[oIdx];
    if (op.hitFlash > 0) op.hitFlash -= dt;
    if (!op.liberated) continue;

    for (let gIdx = 0; gIdx < op.gunners.length; gIdx++) {
      const g = op.gunners[gIdx];
      if (g.muzzleFlash > 0) g.muzzleFlash -= dt;
      g.fireTimer -= dt;
      if (g.fireTimer <= 0) {
        const gx = op.x + g.ox;
        const gy = op.y + g.oy;
        let nearest = null;
        let minD = 360;
        for (let j = 0; j < state.zombies.length; j++) {
          const z = state.zombies[j];
          const zd = Math.hypot(z.x - gx, z.y - gy);
          if (zd < minD) {
            minD = zd;
            nearest = z;
          }
        }
        if (nearest) {
          const ang = Math.atan2(nearest.y - gy, nearest.x - gx);
          g.aimAngle = ang;
          g.muzzleFlash = 0.05;
          state.bullets.push({
            x: gx + Math.cos(ang) * 10,
            y: gy + Math.sin(ang) * 10,
            prevX: gx,
            prevY: gy,
            vx: Math.cos(ang) * 720,
            vy: Math.sin(ang) * 720,
            damage: 18,
            rangeLeft: 400,
            radius: 3.2,
            color: '#93c5fd',
            knockback: 20,
            pierceLeft: 1,
            isFlame: false,
            isCannon: false,
            hitIds: new Set(),
          });
          g.fireTimer = 0.5;
        } else {
          g.fireTimer = 0.2;
        }
      }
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

    // 건물 벽에 맞으면 소멸 (강 위로 및 드론 공격은 건물 통과!)
    if (!removeBullet && !b.bypassBuildings && isPointBlockedByBuilding(b.x, b.y)) {
      if (b.isCannon) {
        explodeAt(b.x, b.y, b.blastRadius, b.damage, false);
      }
      removeBullet = true;
    }

    if (!removeBullet && !b.visualOnly) {
      // 미해방 좀비화 거점 피격 체크
      for (let k = 0; k < state.outposts.length; k++) {
        const op = state.outposts[k];
        if (op.liberated || b.hitIds.has(op)) continue;
        if (Math.hypot(op.x - b.x, op.y - b.y) <= op.radius + b.radius) {
          b.hitIds.add(op);
          if (b.isCannon) {
            explodeAt(b.x, b.y, b.blastRadius, b.damage, false);
            removeBullet = true;
            break;
          } else {
            damageOutpost(op, b.damage);
            b.pierceLeft -= 1;
            if (b.pierceLeft <= 0) {
              removeBullet = true;
              break;
            }
          }
        }
      }
    }

    if (!removeBullet && !b.visualOnly) {
      // 드럼통 피격 체크
      for (let k = state.barrels.length - 1; k >= 0; k--) {
        const br = state.barrels[k];
        if (b.hitIds.has(br)) continue;
        if (Math.hypot(br.x - b.x, br.y - b.y) <= br.radius + b.radius) {
          b.hitIds.add(br);
          damageBarrel(k, b.damage);
          b.pierceLeft -= 1;
          if (b.pierceLeft <= 0) {
            removeBullet = true;
            break;
          }
        }
      }
    }

    if (!removeBullet && !b.visualOnly) {
      for (let k = state.corpses.length - 1; k >= 0; k--) {
        const c = state.corpses[k];
        if (b.hitIds.has(c)) continue;
        if (Math.hypot(c.x - b.x, c.y - b.y) <= c.radius + b.radius) {
          b.hitIds.add(c);
          if (b.isCannon) {
            explodeAt(b.x, b.y, b.blastRadius, b.damage, false);
            removeBullet = true;
            break;
          } else {
            damageCorpse(k, b.damage);
            b.pierceLeft -= 1;
            if (b.pierceLeft <= 0) {
              removeBullet = true;
              break;
            }
          }
        }
      }
    }

    if (!removeBullet && !b.visualOnly) {
      for (let j = state.zombies.length - 1; j >= 0; j--) {
      const z = state.zombies[j];
      if (b.hitIds.has(z)) continue;
      let hitZ = Math.hypot(z.x - b.x, z.y - b.y) <= z.radius + b.radius;
      if (!hitZ && z.bossVariant === 'serpent' && z.segments) {
        for (let s = 0; s < z.segments.length; s++) {
          const seg = z.segments[s];
          if (Math.hypot(seg.x - b.x, seg.y - b.y) <= seg.r + b.radius) {
            hitZ = true;
            break;
          }
        }
      }
      if (hitZ) {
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

    const playerDx = p.x - z.x;
    const playerDy = p.y - z.y;
    const playerDist = Math.hypot(playerDx, playerDy) || 1;

    // 플레이어(살아있는 팀원 포함)와 치누크 특공대원 중 가장 가까운 대상을 표적으로 삼음
    let targetX = p.x;
    let targetY = p.y;
    let targetDist = p.dead ? Infinity : playerDist;
    let targetIsPlayer = !p.dead;

    if (state.multi && state.multi.enabled) {
      for (const rp of state.remotePlayers.values()) {
        if (rp.dead) continue;
        const rd = Math.hypot(rp.x - z.x, rp.y - z.y);
        if (rd < targetDist) {
          targetDist = rd;
          targetX = rp.x;
          targetY = rp.y;
          targetIsPlayer = true;
        }
      }
    }

    for (let sIdx = 0; sIdx < state.specOpsList.length; sIdx++) {
      const units = state.specOpsList[sIdx].units;
      for (let uIdx = 0; uIdx < units.length; uIdx++) {
        const u = units[uIdx];
        const ud = Math.hypot(u.x - z.x, u.y - z.y);
        if (ud < targetDist) {
          targetDist = ud;
          targetX = u.x;
          targetY = u.y;
          targetIsPlayer = false;
        }
      }
    }

    for (let rIdx = 0; rIdx < state.reinforcements.length; rIdx++) {
      const rf = state.reinforcements[rIdx];
      for (let uIdx = 0; uIdx < rf.soldiers.length; uIdx++) {
        const u = rf.soldiers[uIdx];
        const ud = Math.hypot(u.x - z.x, u.y - z.y);
        if (ud < targetDist) {
          targetDist = ud;
          targetX = u.x;
          targetY = u.y;
          targetIsPlayer = false;
        }
      }
      for (let hIdx = 0; hIdx < rf.humvees.length; hIdx++) {
        const h = rf.humvees[hIdx];
        const hd = Math.hypot(h.x - z.x, h.y - z.y);
        if (hd < targetDist) {
          targetDist = hd;
          targetX = h.x;
          targetY = h.y;
          targetIsPlayer = false;
        }
      }
    }

    let navX = targetX;
    let navY = targetY;
    if (!z.isBoss) {
      const bridgeWp = getRiverBridgeWaypoint(z.x, z.y, targetX, targetY);
      if (bridgeWp) {
        navX = bridgeWp.x;
        navY = bridgeWp.y;
      }
    }

    const dx = navX - z.x;
    const dy = navY - z.y;
    const dist = Math.hypot(dx, dy) || 1;
    let dirX = dx / dist;
    let dirY = dy / dist;

    // 좀비가 플레이어의 탈출구 방향(콘) 안에 있으면 정면을 막지 않고 측면으로 비켜서 포위함 (단, 보스 및 특공대 추적 시 직진!)
    const angleFromPlayer = Math.atan2(z.y - p.y, z.x - p.x);
    const angleDiff = normalizeAngle(angleFromPlayer - p.escapeAngle);
    if (playerDist < 380 && Math.random() < (z.isBoss ? 0.04 : 0.008)) {
      sound.playZombieGrowl(z.isBoss ? 'boss' : z.typeId);
    }
    if (!z.isBoss && targetIsPlayer && Math.abs(angleDiff) < escapeHalfCone && playerDist > 85 && playerDist < 420) {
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

    // 일반 좀비 건물/강 우회 조향 (선제 탐지 + 방향 유지로 벽에 걸려 버둥거림 방지)
    if (!z.isBoss) {
      z.detourTimer = Math.max(0, (z.detourTimer || 0) - dt);
      z.probeTimer = (z.probeTimer ?? randRange(0, 0.16)) - dt;
      const goalAngle = Math.atan2(dirY, dirX);
      if (z.probeTimer <= 0) {
        z.probeTimer = targetDist > 580 ? 0.36 : 0.16;
        const probeR = z.radius * 0.85;
        const directClear =
          isPointWalkable(z.x + dirX * 30, z.y + dirY * 30, probeR) &&
          isPointWalkable(z.x + dirX * 52, z.y + dirY * 52, probeR);
        if (directClear) {
          z.detourTimer = 0;
        } else if (z.detourTimer <= 0.1) {
          const det = findDetourAngle(z.x, z.y, goalAngle, probeR, z.slideSign);
          z.detourAngle = det.angle;
          z.slideSign = det.sideSign;
          z.detourTimer = 0.65;
        }
      }
      if (z.detourTimer > 0 && z.detourAngle !== undefined) {
        dirX = Math.cos(z.detourAngle);
        dirY = Math.sin(z.detourAngle);
      }
    }

    const prevX = z.x;
    const prevY = z.y;
    let moveDirX = dirX;
    let moveDirY = dirY;
    if (z.bossVariant === 'serpent') {
      // 뱀처럼 좌우로 구불구불 사행 이동
      const wave = Math.sin(state.elapsed * 4.2 + z.slitherPhase) * 0.78;
      moveDirX += -dirY * wave;
      moveDirY += dirX * wave;
      const mMag = Math.hypot(moveDirX, moveDirY) || 1;
      moveDirX /= mMag;
      moveDirY /= mMag;
    }
    if (isSimHost) {
      z.x += (moveDirX * z.speed + z.vxKnock) * dt;
      z.y += (moveDirY * z.speed + z.vyKnock) * dt;
    }
    z.vxKnock *= Math.pow(0.02, dt);
    z.vyKnock *= Math.pow(0.02, dt);

    if (z.isBoss) {
      // 초거대 보스는 건물·강 지형지물을 모두 무시하고 직진! (맵 외곽 경계만 제한)
      z.x = clamp(z.x, WORLD_MIN + z.radius, WORLD_MAX - z.radius);
      z.y = clamp(z.y, WORLD_MIN + z.radius, WORLD_MAX - z.radius);

      if (z.bossVariant === 'serpent' && z.segments) {
        let leadX = z.x;
        let leadY = z.y;
        const segGap = 36;
        for (let s = 0; s < z.segments.length; s++) {
          const seg = z.segments[s];
          const sdx = leadX - seg.x;
          const sdy = leadY - seg.y;
          const sdist = Math.hypot(sdx, sdy);
          if (sdist > segGap) {
            const pull = (sdist - segGap) / sdist;
            seg.x += sdx * pull;
            seg.y += sdy * pull;
          }
          leadX = seg.x;
          leadY = seg.y;
        }
      } else if (z.bossVariant === 'titan') {
        z.stompTimer = (z.stompTimer || 2.8) - dt;
        if (z.stompTimer <= 0) {
          z.stompTimer = 2.6;
          if (dist < 520) addShake(6, 0.16);
        }
      }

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
      // 일반 좀비: 건물/강 충돌 시 즉시 우회 방향 재탐색
      if (resolveWorldCollision(z, z.radius)) {
        const movedDist = Math.hypot(z.x - prevX, z.y - prevY);
        if (movedDist < z.speed * dt * 0.45) {
          const det = findDetourAngle(z.x, z.y, Math.atan2(dirY, dirX), z.radius * 0.85, z.slideSign);
          z.detourAngle = det.angle;
          z.slideSign = det.sideSign;
          z.detourTimer = 0.7;
          z.x += Math.cos(det.angle) * z.speed * 0.65 * dt;
          z.y += Math.sin(det.angle) * z.speed * 0.65 * dt;
          resolveWorldCollision(z, z.radius);
        }
      }

      // 너무 멀어진 일반 좀비는 정리 (넓어진 스폰 반경에 맞춰 2000px로 확장)
      if (isSimHost && playerDist > 2000) {
        let nearRemote = false;
        if (state.multi && state.multi.enabled) {
          for (const rp of state.remotePlayers.values()) {
            if (!rp.dead && Math.hypot(rp.x - z.x, rp.y - z.y) <= 2000) {
              nearRemote = true;
              break;
            }
          }
        }
        if (!nearRemote) {
          state.zombies.splice(i, 1);
          continue;
        }
      }
    }

    // 치누크 특공대원 피격(물림) 처리
    for (let sIdx = 0; sIdx < state.specOpsList.length; sIdx++) {
      const units = state.specOpsList[sIdx].units;
      for (let uIdx = units.length - 1; uIdx >= 0; uIdx--) {
        const u = units[uIdx];
        if (u.invulnTimer > 0) continue;
        let hitUnit = Math.hypot(u.x - z.x, u.y - z.y) < z.radius + 13;
        if (!hitUnit && z.bossVariant === 'serpent' && z.segments) {
          for (let s = 0; s < z.segments.length; s++) {
            const seg = z.segments[s];
            if (Math.hypot(seg.x - u.x, seg.y - u.y) < seg.r + 13) {
              hitUnit = true;
              break;
            }
          }
        }
        if (hitUnit) {
          if (state.decals.length < 180) {
            state.decals.push({ x: u.x, y: u.y, radius: 15, alpha: 0.55 });
          }
          for (let k = 0; k < 10; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = randRange(45, 170);
            state.particles.push({
              x: u.x,
              y: u.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: randRange(2.5, 5),
              color: '#ef4444',
              life: randRange(0.25, 0.45),
              maxLife: 0.45,
            });
          }
          sound.playHit();
          addFloatingText(u.x, u.y - 22, '🪖 특공대 전사!', '#f87171');
          units.splice(uIdx, 1);
        }
      }
    }

    // 호출된 지원군(특공대 8명 & 험비 2대) 피격 처리
    for (let rIdx = 0; rIdx < state.reinforcements.length; rIdx++) {
      const rf = state.reinforcements[rIdx];
      for (let uIdx = rf.soldiers.length - 1; uIdx >= 0; uIdx--) {
        const u = rf.soldiers[uIdx];
        if (u.invulnTimer > 0) continue;
        let hitUnit = Math.hypot(u.x - z.x, u.y - z.y) < z.radius + 13;
        if (!hitUnit && z.bossVariant === 'serpent' && z.segments) {
          for (let s = 0; s < z.segments.length; s++) {
            const seg = z.segments[s];
            if (Math.hypot(seg.x - u.x, seg.y - u.y) < seg.r + 13) {
              hitUnit = true;
              break;
            }
          }
        }
        if (hitUnit) {
          if (state.decals.length < 180) {
            state.decals.push({ x: u.x, y: u.y, radius: 15, alpha: 0.55 });
          }
          sound.playHit();
          addFloatingText(u.x, u.y - 22, '🪖 지원군 전사!', '#f87171');
          rf.soldiers.splice(uIdx, 1);
        }
      }
      for (let hIdx = rf.humvees.length - 1; hIdx >= 0; hIdx--) {
        const h = rf.humvees[hIdx];
        if (h.invulnTimer > 0) continue;
        if (Math.hypot(h.x - z.x, h.y - z.y) < z.radius + h.radius) {
          const pushAng = Math.atan2(z.y - h.y, z.x - h.x);
          damageZombie(i, 75, Math.cos(pushAng) * 220, Math.sin(pushAng) * 220);
          h.hp -= z.damage * 0.48;
          if (h.hp <= 0) {
            explodeAt(h.x, h.y, 90, 120, false);
            addFloatingText(h.x, h.y - 26, '💥 험비 파괴!', '#f97316');
            rf.humvees.splice(hIdx, 1);
          }
        }
      }
    }

    // 플레이어 / 탈것 충돌 (유령 상태에서는 피격 무시)
    let hitPlayer = !p.dead && playerDist < p.radius + z.radius;
    if (!p.dead && !hitPlayer && z.bossVariant === 'serpent' && z.segments) {
      for (let s = 0; s < z.segments.length; s++) {
        const seg = z.segments[s];
        if (Math.hypot(seg.x - p.x, seg.y - p.y) < p.radius + seg.r) {
          hitPlayer = true;
          break;
        }
      }
    }
    if (hitPlayer) {
      if (p.vehicle) {
        // 탈것으로 좀비 뭉개기!
        const v = p.vehicle;
        const pushAngle = Math.atan2(z.y - p.y, z.x - p.x);
        damageZombie(i, v.collisionDamage, Math.cos(pushAngle) * 260, Math.sin(pushAngle) * 260);
        p.vehicleHp -= z.damage * 0.45;
        addShake(4, 0.08);
        if (p.vehicleHp <= 0) {
          showToast(`💥 ${v.name} 파괴! 도보로 전환됩니다 (3초 무적 · 1방 즉사 주의!)`, 2.2);
          p.vehicle = null;
          p.vehicleHp = 0;
          p.radius = PLAYER_RADIUS;
          p.invulnTimer = 3.0;
        }
      } else if (p.invulnTimer <= 0) {
        if (p.hasArmor) {
          // 방탄 갑옷이 1회 피격을 대신 방어!
          p.hasArmor = false;
          p.invulnTimer = 3.0;
          sound.playHit();
          addShake(9, 0.22);
          state.flashColor = '#60a5fa';
          state.flashAlpha = 0.35;
          for (let k = 0; k < 12; k++) {
            const a = Math.random() * Math.PI * 2;
            const spd = randRange(50, 190);
            state.particles.push({
              x: p.x,
              y: p.y,
              vx: Math.cos(a) * spd,
              vy: Math.sin(a) * spd,
              radius: randRange(2.5, 5),
              color: k % 2 === 0 ? '#60a5fa' : '#e2e8f0',
              life: randRange(0.25, 0.45),
              maxLife: 0.45,
            });
          }
          addFloatingText(p.x, p.y - 28, '🦺 갑옷 파괴!', '#60a5fa');
          showToast('🦺 방탄 갑옷이 파괴되었습니다! (3초 무적 · 1방 즉사 주의)', 2.4);
        } else if (state.allies.length > 0) {
          // 동료가 목숨을 대신해 먼저 희생!
          const sacrificed = state.allies.pop();
          p.invulnTimer = 3.0;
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
          // 탈것 미탑승 & 동료 없음 -> 1방 즉사 (멀티에서 생존 팀원이 있으면 관전/부활 대기)
          p.hp = 0;
          sound.playHit();
          addShake(14, 0.35);
          state.flashColor = '#ef4444';
          state.flashAlpha = 0.55;
          let hasAliveTeammate = false;
          if (state.multi && state.multi.enabled) {
            for (const rp of state.remotePlayers.values()) {
              if (!rp.dead) {
                hasAliveTeammate = true;
                break;
              }
            }
          }
          if (hasAliveTeammate) {
            p.dead = true;
            p.vx = 0;
            p.vy = 0;
            p.isMoving = false;
            const canRevive = (p.revivesUsed || 0) < 1;
            showToast(
              canRevive
                ? '💀 쓰러졌습니다! 팀원이 다가가면 1회 부활할 수 있습니다.'
                : '💀 부활 기회를 모두 소진했습니다! 생존 팀원을 관전합니다.',
              4.0
            );
          } else {
            if (state.multi && state.multi.enabled) {
              multiClient.relay({ t: 'gameover' });
            }
            triggerGameOver();
          }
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

  // 드럼통 히트 플래시 & 네이팜 불바다 장판 지속 데미지
  for (let i = 0; i < state.barrels.length; i++) {
    if (state.barrels[i].hitFlash > 0) state.barrels[i].hitFlash -= dt;
  }

  for (let i = state.napalmZones.length - 1; i >= 0; i--) {
    const nz = state.napalmZones[i];
    nz.life -= dt;
    nz.tickTimer -= dt;
    if (nz.tickTimer <= 0) {
      nz.tickTimer = 0.25;
      for (let j = state.zombies.length - 1; j >= 0; j--) {
        const z = state.zombies[j];
        if (Math.hypot(z.x - nz.x, z.y - nz.y) <= nz.radius + z.radius) {
          damageZombie(j, 28, 0, 0, true);
        }
      }
    }
    if (Math.random() < 0.45) {
      const fa = Math.random() * Math.PI * 2;
      const fd = Math.random() * nz.radius * 0.85;
      state.particles.push({
        x: nz.x + Math.cos(fa) * fd,
        y: nz.y + Math.sin(fa) * fd,
        vx: randRange(-15, 15),
        vy: randRange(-45, -15),
        radius: randRange(3, 7),
        color: Math.random() < 0.5 ? '#f97316' : '#facc15',
        life: 0.35,
        maxLife: 0.35,
      });
    }
    if (nz.life <= 0) state.napalmZones.splice(i, 1);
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

  for (let i = state.nukeEffects.length - 1; i >= 0; i--) {
    state.nukeEffects[i].life -= dt;
    if (state.nukeEffects[i].life <= 0) state.nukeEffects.splice(i, 1);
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

  // Camera smooth follow (ghost moves freely, so camera follows local player)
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
    bossTitleEl.textContent = `${boss.bossTitle || '🧬 MUTANT COLOSSUS'} (LV.${state.bossCount})`;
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
  } else if (p.hasArmor && state.allies.length > 0) {
    hudHpText.textContent = `🦺+${state.allies.length}`;
    hpPill.style.setProperty('--pct', 100);
    hpPill.style.setProperty('--ring-color', '#60a5fa');
  } else if (p.hasArmor) {
    hudHpText.textContent = 'ARMOR';
    hpPill.style.setProperty('--pct', 100);
    hpPill.style.setProperty('--ring-color', '#60a5fa');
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
    const droneIconEl = dronePill.querySelector('.radial-icon');
    if (droneIconEl) {
      droneIconEl.textContent =
        state.drone.type === 'rocket' ? '🚀' : state.drone.type === 'lightning' ? '⚡' : '🛸';
    }
    const droneColor =
      state.drone.type === 'rocket' ? '#fb923c' : state.drone.type === 'lightning' ? '#a78bfa' : '#38bdf8';
    dronePill.style.setProperty('--ring-color', droneColor);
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

  if (state.specOpsList.length > 0) {
    specopsPill.classList.remove('hidden');
    const maxTimer = Math.max(...state.specOpsList.map((s) => s.timer));
    const squadCount = state.specOpsList.length;
    hudSpecopsTimer.textContent = squadCount > 1 ? `x${squadCount}` : `${Math.max(0, Math.ceil(maxTimer))}s`;
    specopsPill.style.setProperty('--pct', clamp((maxTimer / SPECOPS_DURATION) * 100, 0, 100));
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

  // Downed Zombie Corpses (신체 훼손 + 피 흘리며 쓰러진 시체, 게이지 없음)
  for (const c of state.corpses) {
    const sx = toScreenX(c.x);
    const sy = toScreenY(c.y);
    if (sx < -40 || sx > effW + 40 || sy < -40 || sy > effH + 40) continue;
    const twitch = c.reviveTimer < 1.0 ? Math.sin(state.elapsed * 30) * 1.4 : 0;
    const bleedPulse = 1 + Math.sin(state.elapsed * 4 + c.x) * 0.08;
    ctx.save();
    ctx.translate(sx + twitch, sy);

    // 번져나가는 핏자국 웅덩이
    ctx.fillStyle = 'rgba(127, 29, 29, 0.78)';
    ctx.beginPath();
    ctx.ellipse(0, 2, c.radius * 1.45 * bleedPulse, c.radius * 0.95 * bleedPulse, c.angle * 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(185, 28, 28, 0.65)';
    ctx.beginPath();
    ctx.arc(-c.radius * 0.6, -c.radius * 0.4, c.radius * 0.45, 0, Math.PI * 2);
    ctx.arc(c.radius * 0.8, c.radius * 0.35, c.radius * 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.rotate(c.angle);

    // 꺾인 팔 & 잘린 다리 파편
    ctx.fillStyle = c.hitFlash > 0 ? '#ffffff' : '#4d7c0f';
    ctx.fillRect(-c.radius * 0.2, -c.radius * 0.95, 6, c.radius * 0.55);
    ctx.fillRect(-c.radius * 1.15, c.radius * 0.22, c.radius * 0.55, 5);

    // 훼손된 좀비 몸통 + 붉은 상처/갈비뼈 자국
    ctx.fillStyle = c.hitFlash > 0 ? '#ffffff' : '#3f6212';
    ctx.fillRect(-c.radius * 0.8, -c.radius * 0.46, c.radius * 1.35, c.radius * 0.92);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-c.radius * 0.45, -c.radius * 0.28, c.radius * 0.72, c.radius * 0.56);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-c.radius * 0.35, -3, 3, 6);
    ctx.fillRect(-c.radius * 0.1, -3, 3, 6);

    // 피 묻은 머리 (약간 어긋난 위치)
    ctx.fillStyle = c.hitFlash > 0 ? '#fef08a' : '#65a30d';
    ctx.beginPath();
    ctx.arc(c.radius * 0.72, 2, c.radius * 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(c.radius * 0.42, -2, 6, 5);
    ctx.restore();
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

  // Napalm Fire Zones (드럼통 폭발 화염 장판)
  for (const nz of state.napalmZones) {
    const sx = toScreenX(nz.x);
    const sy = toScreenY(nz.y);
    if (sx < -nz.radius || sx > effW + nz.radius || sy < -nz.radius || sy > effH + nz.radius) continue;
    const alpha = clamp(nz.life / 1.5, 0, 1);
    ctx.save();
    ctx.globalAlpha = alpha * 0.65;
    const grad = ctx.createRadialGradient(sx, sy, 10, sx, sy, nz.radius);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    grad.addColorStop(0.55, 'rgba(249, 115, 22, 0.55)');
    grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(sx, sy, nz.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Outposts (좀비화 거점 / 해방 거점 9개)
  for (const op of state.outposts) {
    const sx = toScreenX(op.x);
    const sy = toScreenY(op.y);
    if (sx < -100 || sx > effW + 100 || sy < -100 || sy > effH + 100) continue;
    drawOutpost(op, sx, sy);
  }

  // Explosive Barrels (폭발성 드럼통)
  for (const br of state.barrels) {
    const sx = toScreenX(br.x);
    const sy = toScreenY(br.y);
    if (sx < -30 || sx > effW + 30 || sy < -30 || sy > effH + 30) continue;
    drawBarrel(br, sx, sy);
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

    // Circular countdown ring (20s expiration)
    const maxTtl = it.maxTtl || 20;
    const ratio = clamp(it.ttl / maxTtl, 0, 1);
    const ringRadius = it.radius + 4;
    ctx.save();
    // Track circle
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx, sy, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    // Remaining time arc (starts at top -PI/2, shrinks clockwise)
    const ringColor = it.ttl <= 5 ? '#ef4444' : it.color;
    if (it.ttl <= 5 && Math.floor(state.elapsed * 8) % 2 === 0) {
      ctx.globalAlpha = 0.55;
    }
    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(sx, sy, ringRadius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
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
      ctx.font = '20px sans-serif';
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
    const cullPad = z.bossVariant === 'serpent' ? 720 : z.isBoss ? 190 : 60;
    if (sx < -cullPad || sx > effW + cullPad || sy < -cullPad || sy > effH + cullPad) continue;
    if (!z.isBoss) {
      const fdx = z.x - state.player.x;
      const fdy = z.y - state.player.y;
      const fogCullR = state.visionOuter + 55;
      if (fdx * fdx + fdy * fdy > fogCullR * fogCullR) continue;
    }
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

  // Railgun Beams & Chain Lightning Arcs (Additive Glow)
  if (state.beams.length > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const bm of state.beams) {
      const a = clamp(bm.life / bm.maxLife, 0, 1);
      ctx.globalAlpha = a;
      if (bm.isLightning && bm.points && bm.points.length >= 2) {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#a78bfa';
        ctx.lineWidth = 7 * a + 2;
        ctx.beginPath();
        ctx.moveTo(toScreenX(bm.points[0].x), toScreenY(bm.points[0].y));
        for (let pIdx = 1; pIdx < bm.points.length; pIdx++) {
          ctx.lineTo(toScreenX(bm.points[pIdx].x), toScreenY(bm.points[pIdx].y));
        }
        ctx.stroke();

        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2.4 * a + 0.8;
        ctx.stroke();
      } else {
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
    }
    ctx.restore();
  }

  // Allies (Rescued Survivors with Pistols)
  for (const al of state.allies) {
    drawAlly(al, toScreenX(al.x), toScreenY(al.y));
  }
  if (state.remotePlayers && state.remotePlayers.size > 0) {
    for (const rp of state.remotePlayers.values()) {
      if (rp.allies) {
        for (const al of rp.allies) {
          drawAlly(al, toScreenX(al.x), toScreenY(al.y));
        }
      }
    }
  }

  // Spec-Ops LZ & Fixed/Mobile Squad Members (Multiple squads supported)
  const renderSpecOpsList = (list) => {
    for (const so of list) {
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
  };
  renderSpecOpsList(state.specOpsList);
  if (state.remotePlayers && state.remotePlayers.size > 0) {
    for (const rp of state.remotePlayers.values()) {
      if (rp.specOpsList && rp.specOpsList.length > 0) {
        renderSpecOpsList(rp.specOpsList);
      }
    }
  }

  // Reinforcements (험비 2대 & 특공대 8명 스크럼)
  for (const rf of state.reinforcements) {
    for (const h of rf.humvees) {
      drawHumvee(h, toScreenX(h.x), toScreenY(h.y));
    }
    for (const u of rf.soldiers) {
      drawSpecOps(u, toScreenX(u.x), toScreenY(u.y));
    }
  }

  // Remote Players (Co-op)
  if (state.remotePlayers && state.remotePlayers.size > 0) {
    for (const rp of state.remotePlayers.values()) {
      drawPlayer(toScreenX(rp.x), toScreenY(rp.y), rp, rp.name);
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
    fogGrad.addColorStop(0.55, 'rgba(5, 8, 14, 0.78)');
    fogGrad.addColorStop(0.92, 'rgba(5, 8, 14, 1)');
    fogGrad.addColorStop(1, 'rgba(5, 8, 14, 1)');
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

  // Radial Fan-Shaped Quick-Chat Wheel (Above Fog)
  if (state.chatWheelOpen) {
    drawChatWheel(toScreenX(state.player.x), toScreenY(state.player.y));
  }

  // Chinook Helicopters (Flying above Fog)
  const renderChinooks = (list) => {
    for (const so of list) {
      if (so.phase === 'drop_in' || so.phase === 'drop_out' || so.phase === 'extract_in' || so.phase === 'extract_out') {
        drawChinook(toScreenX(so.heliX), toScreenY(so.heliY), so.heliAngle);
      }
    }
  };
  renderChinooks(state.specOpsList);
  if (state.remotePlayers && state.remotePlayers.size > 0) {
    for (const rp of state.remotePlayers.values()) {
      if (rp.specOpsList && rp.specOpsList.length > 0) {
        renderChinooks(rp.specOpsList);
      }
    }
  }
  for (const rf of state.reinforcements) {
    if (rf.phase === 'drop_in' || rf.phase === 'drop_out') {
      for (const ch of rf.choppers) {
        drawChinook(toScreenX(ch.x), toScreenY(ch.y), ch.angle);
      }
    }
  }

  // Falling Nuclear Missile (하늘에서 핵미사일 낙하 이펙트)
  if (state.nukeCountdownTimer > 0 && state.nukeCountdownTimer <= 1.25) {
    const prog = 1 - clamp(state.nukeCountdownTimer / 1.25, 0, 1);
    const tx = Math.round(toScreenX(state.player.x));
    const ty = Math.round(toScreenY(state.player.y));
    const my = Math.round(ty - 520 * (1 - prog * prog));

    ctx.save();
    // 착탄 경고 타겟 링
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(tx, ty, Math.max(18, 110 * (1 - prog)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 미사일 그림자
    ctx.fillStyle = `rgba(0, 0, 0, ${0.2 + prog * 0.45})`;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 12 + prog * 18, 6 + prog * 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // 픽셀아트 핵미사일 낙하
    const mSpr = getPixelSprite('nuke_missile');
    if (mSpr) {
      ctx.imageSmoothingEnabled = false;
      const scale = 3.8;
      const dw = mSpr.width * scale;
      const dh = mSpr.height * scale;
      ctx.drawImage(mSpr, Math.round(tx - dw / 2), Math.round(my - dh), dw, dh);
    }
    ctx.restore();
  }

  // Pixel-Art Nuclear Mushroom Cloud (픽셀아트 버섯구름 폭발 이펙트)
  for (const nc of state.nukeEffects) {
    const sx = Math.round(toScreenX(nc.x));
    const sy = Math.round(toScreenY(nc.y));
    const prog = 1 - nc.life / nc.maxLife;
    const grow = Math.min(1, prog * 3.0);
    const fade = clamp(nc.life / 1.1, 0, 1);
    const ps = 10; // 청키한 픽셀 블록 크기

    ctx.save();
    ctx.globalAlpha = fade;

    // 1) 지면 충격파 픽셀 링
    const shockR = Math.round((prog * 340) / ps) * ps;
    ctx.fillStyle = prog < 0.25 ? '#fef08a' : '#f97316';
    for (let a = 0; a < 24; a++) {
      const ang = (Math.PI * 2 * a) / 24;
      const rx = Math.round((sx + Math.cos(ang) * shockR) / ps) * ps;
      const ry = Math.round((sy + Math.sin(ang) * shockR * 0.55) / ps) * ps;
      ctx.fillRect(rx - ps / 2, ry - ps / 2, ps, ps);
    }

    // 2) 기둥 (Stem)
    const stemH = Math.round((130 * grow) / ps) * ps;
    const stemW = 4 * ps;
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - stemW / 2 - ps, sy - stemH, stemW + ps * 2, stemH);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(sx - stemW / 2, sy - stemH + ps, stemW, Math.max(ps, stemH - ps));
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - ps, sy - stemH + ps * 2, ps * 2, Math.max(ps, stemH - ps * 2));

    // 3) 지면 연기 밑둥
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx - 5 * ps, sy - 2 * ps, 10 * ps, 2 * ps);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx - 3 * ps, sy - ps, 6 * ps, ps);

    // 4) 펑~ 하고 퍼지는 버섯 갓 (Mushroom Cap)
    const capY = sy - stemH;
    const capW = Math.round((90 + 130 * grow) / ps) * ps;
    const capH = Math.round((50 + 60 * grow) / ps) * ps;
    // 어두운 외곽 연기
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx - capW / 2, capY - capH * 0.55, capW, capH);
    ctx.fillRect(sx - capW * 0.38, capY - capH * 0.8, capW * 0.76, capH * 0.35);
    // 붉은/주황 화염 구름
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(sx - capW * 0.42, capY - capH * 0.45, capW * 0.84, capH * 0.72);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(sx - capW * 0.34, capY - capH * 0.62, capW * 0.68, capH * 0.65);
    // 밝은 노랑/흰색 핵 섬광
    ctx.fillStyle = '#fde047';
    ctx.fillRect(sx - capW * 0.22, capY - capH * 0.48, capW * 0.44, capH * 0.42);
    if (prog < 0.35) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx - capW * 0.14, capY - capH * 0.35, capW * 0.28, capH * 0.25);
    }

    ctx.restore();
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
    ctx.fillText(z.bossIcon || '🧬', 0, -1);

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

  // Opening Fade-In + Dynamic "ZOMBIE IS COMING!" Banner (~1.5s)
  if (state.openingFadeTimer > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(5, 7, 12, ${clamp(state.openingFadeTimer / 0.65, 0, 1)})`;
    ctx.fillRect(0, 0, effW, effH);
    ctx.restore();
  }
  if (state.openingBannerTimer > 0 && state.openingFadeTimer <= 0.3) {
    const dur = 3.0;
    const rem = clamp(state.openingBannerTimer, 0, dur);
    const prog = 1 - rem / dur; // 0 -> 1
    const slam = prog < 0.12 ? 1.9 - (prog / 0.12) * 0.9 : 1 + Math.sin(prog * 18) * 0.035;
    const alpha = rem < 0.45 ? rem / 0.45 : Math.min(1, prog / 0.08);
    const shakeAmt = prog < 0.2 ? (1 - prog / 0.2) * 6 : 0;
    const jx = (Math.random() - 0.5) * shakeAmt;
    const jy = (Math.random() - 0.5) * shakeAmt;

    ctx.save();
    ctx.translate(effW * 0.5 + jx, effH * 0.36 + jy);
    ctx.scale(slam, slam);
    ctx.globalAlpha = clamp(alpha, 0, 1);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 42px Pretendard, Impact, sans-serif';
    ctx.shadowColor = 'rgba(239, 68, 68, 0.9)';
    ctx.shadowBlur = 22;
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#090d16';
    ctx.strokeText('ZOMBIE IS COMING!', 0, 0);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('ZOMBIE IS COMING!', 0, 0);

    ctx.shadowBlur = 8;
    ctx.font = '800 14px Pretendard, sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('SURVIVE THE HORDE', 0, 34);
    ctx.restore();
  }

  // Dying Cinematic: 1.5s 여운 후 2.5초간 GAME OVER 자막 + 페이드아웃
  if (gameState === 'dying' && state.dyingTimer >= 1.5) {
    const fadeProg = clamp((state.dyingTimer - 1.5) / 2.5, 0, 1);
    ctx.save();
    ctx.fillStyle = `rgba(5, 7, 12, ${fadeProg * 0.96})`;
    ctx.fillRect(0, 0, effW, effH);

    const textAlpha = clamp(fadeProg * 2.2, 0, 1) * (1 - Math.max(0, (fadeProg - 0.78) / 0.22) * 0.25);
    const rise = (1 - clamp(fadeProg * 2.5, 0, 1)) * 24;
    ctx.globalAlpha = textAlpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 54px Pretendard, sans-serif';
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.lineWidth = 8;
    ctx.strokeText('GAME OVER', effW / 2, effH / 2 + rise);
    ctx.fillStyle = '#ef4444';
    ctx.fillText('GAME OVER', effW / 2, effH / 2 + rise);
    ctx.restore();
  }

  ctx.restore(); // end viewScale
}

function drawOutpost(op, sx, sy) {
  const r = op.radius;
  const flash = op.hitFlash > 0;
  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.imageSmoothingEnabled = false;

  // 건물 그림자
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(-r + 6, -r + 8, r * 2, r * 2);

  // 픽셀아트 거점 타워
  const baseSpr = getPixelSprite('outpost_base', flash);
  if (baseSpr) {
    const dw = 92;
    const dh = 92;
    ctx.drawImage(baseSpr, -dw / 2, -dh / 2, dw, dh);
  }

  if (!op.liberated) {
    // 픽셀아트 좀비 점액질 오버레이
    const slimeSpr = getPixelSprite('outpost_slime', flash);
    if (slimeSpr) {
      const pulse = 1 + Math.sin(state.elapsed * 4 + op.slimePhase) * 0.04;
      const dw = Math.round(92 * pulse);
      const dh = Math.round(92 * pulse);
      ctx.drawImage(slimeSpr, -dw / 2, -dh / 2, dw, dh);
    }

    // 거점 체력바
    const bw = 68;
    const bh = 7;
    const ratio = clamp(op.hp / op.maxHp, 0, 1);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(-bw / 2, -r - 16, bw, bh);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(-bw / 2 + 1, -r - 15, (bw - 2) * ratio, bh - 2);
  } else {
    // 해방된 거점 탑 위 3명의 픽셀아트 수비수
    const defSpr = getPixelSprite('outpost_defender');
    for (const g of op.gunners) {
      ctx.save();
      ctx.translate(g.ox, g.oy);
      ctx.rotate(g.aimAngle);
      if (defSpr) {
        const dw = defSpr.width * 2;
        const dh = defSpr.height * 2;
        ctx.drawImage(defSpr, -dw / 2, -dh / 2, dw, dh);
      }
      if (g.muzzleFlash > 0) {
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(11, -2, 5, 4);
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawBarrel(br, sx, sy) {
  const rx = Math.round(sx);
  const ry = Math.round(sy);
  const pulse = 1 + Math.sin(state.elapsed * 6 + br.x) * 0.14;
  const spr = getPixelSprite('prop_barrel', br.hitFlash > 0);

  ctx.save();
  ctx.translate(rx, ry);
  ctx.imageSmoothingEnabled = false;

  // 눈에 잘 띄는 붉은/주황 위험 오라 + 바닥 점선 링
  const aura = ctx.createRadialGradient(0, 0, 4, 0, 0, 28 * pulse);
  aura.addColorStop(0, 'rgba(239, 68, 68, 0.42)');
  aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 28 * pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(-12, 6, 24, 9);

  if (spr) {
    const scale = 2.4;
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  }

  // 상단 작은 폭발 아이콘 표시
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🔥', 0, -19);

  ctx.restore();
}

function drawHumvee(h, sx, sy) {
  const spr = getPixelSprite('humvee');
  const rx = Math.round(sx);
  const ry = Math.round(sy);
  ctx.save();
  ctx.translate(rx, ry);
  ctx.imageSmoothingEnabled = false;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fillRect(-20, -10, 40, 26);

  ctx.save();
  ctx.rotate(h.moveAngle);
  if (spr) {
    const scale = 2.5;
    const dw = spr.width * scale;
    const dh = spr.height * scale;
    ctx.drawImage(spr, -dw / 2, -dh / 2, dw, dh);
  }
  ctx.restore();

  // 루프 기관총 포신
  ctx.save();
  ctx.rotate(h.aimAngle);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(4, -2, 18, 4);
  if (h.muzzleFlashTimer > 0) {
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(22, -3, 6, 6);
  }
  ctx.restore();

  // 험비 내구도 바
  if (h.hp < h.maxHp) {
    const bw = 34;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(-bw / 2, -26, bw, 5);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(-bw / 2 + 1, -25, (bw - 2) * clamp(h.hp / h.maxHp, 0, 1), 3);
  }

  ctx.restore();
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
  if (u.isMoving) {
    const stride = Math.round(Math.sin(u.walkPhase) * 4);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(stride - 3, -8, 5, 4);
    ctx.fillRect(-stride - 3, 4, 5, 4);
  }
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

  if (d.type === 'rocket' || d.type === 'lightning') {
    ctx.strokeStyle = d.type === 'rocket' ? 'rgba(251, 146, 60, 0.75)' : 'rgba(167, 139, 250, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
  }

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
    if (z.bossVariant === 'serpent') {
      // 3번 보스: 픽셀아트 네크로 서펜트 (뱀 좀비)
      ctx.restore();
      const segs = z.segments || [];
      const segSpr = getPixelSprite('boss_serpent_seg', flash);
      for (let s = segs.length - 1; s >= 0; s--) {
        const seg = segs[s];
        const ssx = Math.round(sx + (seg.x - z.x));
        const ssy = Math.round(sy + (seg.y - z.y));
        const sr = seg.r;
        ctx.save();
        ctx.translate(ssx, ssy);
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(-sr * 0.85, sr * 0.15, sr * 1.7, sr * 0.85);
        if (segSpr) {
          const prev = s > 0 ? segs[s - 1] : z;
          ctx.rotate(Math.atan2(prev.y - seg.y, prev.x - seg.x));
          const dw = sr * 2.15;
          const dh = sr * 1.95;
          ctx.drawImage(segSpr, -dw / 2, -dh / 2, dw, dh);
        }
        ctx.restore();
      }

      // 서펜트 픽셀아트 머리
      ctx.save();
      ctx.translate(Math.round(sx), Math.round(sy));
      ctx.imageSmoothingEnabled = false;
      const headAngle = Math.atan2(state.player.y - z.y, state.player.x - z.x) + Math.sin(state.elapsed * 4.2 + z.slitherPhase) * 0.25;
      ctx.rotate(headAngle);
      const headSpr = getPixelSprite('boss_serpent_head', flash);
      if (headSpr) {
        const dw = r * 2.45;
        const dh = r * 2.05;
        ctx.drawImage(headSpr, -dw / 2, -dh / 2, dw, dh);
      }
      ctx.restore();
      return;
    }

    if (z.bossVariant === 'titan') {
      // 2번 보스: 픽셀아트 거인 좀비 (TITAN GIANT)
      const pulse = 1 + Math.sin(state.elapsed * 5) * 0.06;
      const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.38 * pulse);
      aura.addColorStop(0, 'rgba(239, 68, 68, 0.24)');
      aura.addColorStop(0.65, 'rgba(101, 163, 13, 0.22)');
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.38 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.fillRect(-r * 0.95, r * 0.38, r * 1.9, r * 0.85);

      ctx.rotate(angle + Math.sin(z.wobble * 0.45) * 0.06);
      const armSwing = Math.round(Math.sin(z.wobble * 0.9) * 24);

      // 픽셀 거대 양팔과 주먹
      ctx.fillStyle = flash ? '#ffffff' : '#365314';
      ctx.fillRect(r * 0.1 + armSwing, -r * 1.02, r * 0.82, 40);
      ctx.fillRect(r * 0.1 - armSwing, r * 0.62, r * 0.82, 40);
      ctx.fillStyle = flash ? '#fef08a' : '#65a30d';
      ctx.fillRect(r * 0.72 + armSwing, -r * 1.0, 28, 36);
      ctx.fillRect(r * 0.72 - armSwing, r * 0.64, 28, 36);

      const titanSpr = getPixelSprite('boss_titan', flash);
      if (titanSpr) {
        const scale = 14.5;
        const dw = titanSpr.width * scale;
        const dh = titanSpr.height * scale;
        ctx.drawImage(titanSpr, -dw / 2, -dh / 2, dw, dh);
      }

      ctx.restore();
      return;
    }

    // 1번 보스 (현재 보스: MUTANT COLOSSUS)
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
    let scale = 2.4;
    if (z.typeId === 'brute') scale = 2.85;
    else if (z.typeId === 'runner') scale = 2.15;
    else if (z.typeId === 'carrier') scale = 2.85 * (1 + Math.sin(z.wobble * 1.6) * 0.08);
    else if (z.typeId === 'mini') scale = 1.7;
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

function drawPlayer(sx, sy, targetPlayer = state.player, labelName = null) {
  const p = targetPlayer;
  if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 18) % 2 === 0 && !p.vehicle) {
    return;
  }

  ctx.save();
  ctx.translate(Math.round(sx), Math.round(sy));
  ctx.imageSmoothingEnabled = false;

  if (p.dead) {
    const canRevive = (p.revivesUsed || 0) < 1;
    const bobY = Math.sin(state.elapsed * 5) * 4;
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 6);

    ctx.save();
    ctx.translate(0, bobY);
    // Ghost Aura Ring
    ctx.strokeStyle = canRevive
      ? `rgba(74, 222, 128, ${0.4 + pulse * 0.45})`
      : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 9, 0, Math.PI * 2);
    ctx.stroke();

    // Translucent Pixel Ghost Body
    ctx.globalAlpha = 0.78;
    ctx.fillStyle = canRevive ? '#e0f2fe' : '#cbd5e1';
    ctx.beginPath();
    ctx.arc(0, -3, 13, Math.PI, 0);
    ctx.lineTo(13, 11);
    ctx.lineTo(7, 7);
    ctx.lineTo(0, 12);
    ctx.lineTo(-7, 7);
    ctx.lineTo(-13, 11);
    ctx.closePath();
    ctx.fill();

    // Ghost Eyes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-6, -5, 4, 5);
    ctx.fillRect(2, -5, 4, 5);
    ctx.restore();

    ctx.font = 'bold 12px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = canRevive ? '#4ade80' : '#94a3b8';
    const tagName = labelName || '나';
    ctx.fillText(
      canRevive ? `👻 ${tagName} (부활 가능)` : `👻 ${tagName} (유령)`,
      0,
      -p.radius - 16
    );
    if (p.chatTimer > 0 && p.chatText) {
      drawSpeechBubble(0, -p.radius - 42, p.chatText, p.chatTimer);
    }
    ctx.restore();
    return;
  }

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

  // 방탄 갑옷 착용 시 보호막 링 & 조끼 표시
  if (p.hasArmor && !p.vehicle) {
    ctx.save();
    ctx.strokeStyle = 'rgba(96, 165, 250, 0.75)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#2563eb';
    ctx.fillRect(-9, -10, 14, 20);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(-6, -7, 8, 14);
    ctx.restore();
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
  } else if (wid === 'chain_lightning') {
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(6, -4, 22, 8);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(14, -3, 10, 6);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(26, -2, 5, 4);
  } else if (wid === 'railgun') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(6, -4, 24, 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(12, -2, 18, 4);
  } else if (wid === 'dual_machinegun') {
    // JJWFLY 쌍기관총 (양손에 중기관총 2정)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(7, -13, 22, 6);
    ctx.fillRect(7, 7, 22, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, -8, 6, 4);
    ctx.fillRect(13, 12, 6, 4);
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
    if (wid === 'dual_machinegun' || wid === 'dual_pistol') {
      ctx.fillRect(26, -13, 7, 6);
      ctx.fillRect(26, 7, 7, 6);
    } else {
      ctx.fillRect(26, -5, 8, 10);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(28, -2, 6, 4);
    }
  }

  const charSpr = getPixelSprite(p.characterId || 'male');
  if (charSpr) {
    const baseScale = p.characterId === 'jjwfly' ? 2.75 : 2.5;
    const scale = p.vehicle ? 1.8 : baseScale;
    const dw = charSpr.width * scale;
    const dh = charSpr.height * scale;
    ctx.drawImage(charSpr, -dw / 2, -dh / 2, dw, dh);
  }

  ctx.restore();
  if (labelName) {
    ctx.font = 'bold 12px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    const w = ctx.measureText(labelName).width + 10;
    ctx.fillRect(-w / 2, -p.radius - 26, w, 16);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(labelName, 0, -p.radius - 14);
  }
  if (p.chatTimer > 0 && p.chatText) {
    drawSpeechBubble(0, -p.radius - (labelName ? 42 : 28), p.chatText, p.chatTimer);
  }
  ctx.restore();
}

function drawSpeechBubble(x, y, text, timer) {
  ctx.save();
  ctx.globalAlpha = clamp(timer / 0.4, 0, 1);
  ctx.font = 'bold 13px Pretendard, sans-serif';
  ctx.textAlign = 'center';
  const tw = ctx.measureText(text).width;
  const bw = tw + 18;
  const bh = 24;
  const bx = x - bw / 2;
  const by = y - bh;

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 8);
  ctx.fill();
  ctx.stroke();

  // Bubble pointer tail
  ctx.beginPath();
  ctx.moveTo(x - 5, by + bh - 1);
  ctx.lineTo(x, by + bh + 6);
  ctx.lineTo(x + 5, by + bh - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.fillText(text, x, by + 16);
  ctx.restore();
}

function drawChatWheel(cx, cy) {
  const innerR = 40;
  const outerR = 148;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < QUICK_CHAT_OPTIONS.length; i++) {
    const opt = QUICK_CHAT_OPTIONS[i];
    const a1 = (opt.startDeg * Math.PI) / 180;
    const a2 = (opt.endDeg * Math.PI) / 180;
    const mid = (a1 + a2) / 2;
    const isHover = state.chatWheelHover === i;

    ctx.beginPath();
    ctx.arc(0, 0, outerR + (isHover ? 6 : 0), a1, a2);
    ctx.arc(0, 0, innerR, a2, a1, true);
    ctx.closePath();

    ctx.fillStyle = isHover ? opt.color : 'rgba(15, 23, 42, 0.92)';
    ctx.fill();
    ctx.strokeStyle = opt.color;
    ctx.lineWidth = isHover ? 3.5 : 2.5;
    ctx.stroke();

    const tr = (innerR + outerR) * 0.53;
    const tx = Math.cos(mid) * tr;
    const ty = Math.sin(mid) * tr;
    ctx.font = 'bold 17px Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isHover ? '#0f172a' : '#f8fafc';
    ctx.fillText(opt.text, tx, ty);
  }
  ctx.restore();
}

function drawPixelItemIcon(item, cx, cy, maxSize = 32) {
  const key = item.kind === 'ally' ? 'ally' : item.sub;
  const hi = getHiResItemIcon(key);
  if (hi) {
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(hi, Math.round(cx - maxSize / 2), Math.round(cy - maxSize / 2), maxSize, maxSize);
  } else {
    ctx.font = `${Math.round(maxSize * 0.78)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.icon, cx, cy + 1);
  }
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

  // Co-op Teammate Location Markers (Rendered above Fog)
  if (state.multi && state.multi.enabled && state.remotePlayers && state.remotePlayers.size > 0) {
    const p = state.player;
    for (const rp of state.remotePlayers.values()) {
      const sx = toScreenX(rp.x);
      const sy = toScreenY(rp.y);
      const distPx = Math.hypot(rp.x - p.x, rp.y - p.y);
      const offScreen = sx < 24 || sx > viewW - 24 || sy < 24 || sy > viewH - 24;
      const inFog = distPx > state.visionInner * 0.9;
      if (!offScreen && !inFog) continue;

      const color = rp.dead
        ? ((rp.revivesUsed || 0) < 1 ? '#4ade80' : '#94a3b8')
        : '#38bdf8';
      const icon = rp.dead ? '👻' : (CHAR_ICONS[rp.characterId] || '👨');
      const meters = `${Math.max(1, Math.round(distPx / 24))}m`;

      if (offScreen) {
        const angle = Math.atan2(sy - viewH / 2, sx - viewW / 2);
        const ix = clamp(sx, margin, viewW - margin);
        const iy = clamp(sy, margin + 45, viewH - margin - 45);

        ctx.save();
        ctx.translate(ix, iy);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(icon, 0, 1);

        ctx.font = 'bold 10px Pretendard, sans-serif';
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.lineWidth = 3;
        const label = `${rp.name || '팀원'} ${meters}`;
        ctx.strokeText(label, 0, 24);
        ctx.fillText(label, 0, 24);

        ctx.rotate(angle);
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(23, 0);
        ctx.lineTo(16, -5);
        ctx.lineTo(16, 5);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        // On-screen but obscured by Fog of War
        ctx.save();
        ctx.translate(sx, sy);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.font = 'bold 11px Pretendard, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
        ctx.lineWidth = 3;
        ctx.fillStyle = color;
        const label = `${icon} ${rp.name || '팀원'} (${meters})`;
        ctx.strokeText(label, 0, -20);
        ctx.fillText(label, 0, -20);
        ctx.restore();
      }
    }
  }
}

function updateDying(dt) {
  state.dyingTimer += dt;
  if (state.flashAlpha > 0) state.flashAlpha = Math.max(0, state.flashAlpha - dt * 1.4);
  if (state.shakeTime > 0) state.shakeTime = Math.max(0, state.shakeTime - dt);
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const pt = state.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vx *= Math.pow(0.08, dt);
    pt.vy *= Math.pow(0.08, dt);
    pt.life -= dt;
    if (pt.life <= 0) state.particles.splice(i, 1);
  }
  if (state.dyingTimer >= 4.0) {
    finalizeGameOver();
  }
}

let lastLoopErrAt = 0;
function loop(now) {
  requestAnimationFrame(loop);
  if (!lastFrameTime) lastFrameTime = now;
  const rawDtMs = Math.max(0, now - lastFrameTime);
  const dt = Math.min(0.05, rawDtMs / 1000);
  lastFrameTime = now;

  try {
    if (gameState === 'playing') {
      update(dt);
    } else if (gameState === 'paused' && state && state.antiCheat) {
      state.antiCheat.pausedMs += rawDtMs;
    } else if (gameState === 'dying') {
      updateDying(dt);
    }
    render();
  } catch (err) {
    if (now - lastLoopErrAt > 3000) {
      lastLoopErrAt = now;
      console.error('[ZombieRun loop error]', err);
    }
  }
}

requestAnimationFrame(loop);
