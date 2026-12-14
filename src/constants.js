const PLAYER_BASE_SPEED = 175;
const PLAYER_MAX_HP = 1;
const PLAYER_RADIUS = 16;

const MAX_DIFFICULTY_TIME = 180; // 20초 * 9단계 = 3분 도달 시 최고 난이도 고정
const DIFFICULTY_STEP_SECONDS = 20; // 20초 단위로 난이도 상승
const MAX_DIFFICULTY_LEVEL = 10;

const NUKE_PEACE_DURATION = 30; // 핵폭탄 후 30초간 좀비 미출현
const BOMB_BLAST_RADIUS = 340;
const VEHICLE_DURATION = 30; // 탈것 탑승 제한시간 30초
const BOSS_INTERVAL = 120; // 2분(120초)마다 보스전 발동
const BOSS_COOLDOWN_DURATION = 15; // 보스 처치 후 15초 휴식 쿨타임
const BOSS_BASE_HP = 3000;
const BOSS_HP_STEP = 2000;

const CHARACTER_TRAITS = {
  male: { defaultWeapon: 'machinegun', speedMult: 1.0 },
  female: { defaultWeapon: 'dual_pistol', speedMult: 1.04 },
  cat: { defaultWeapon: 'pistol', speedMult: 1.28 },
};

const BASE_VISION_INNER = 285;
const BASE_VISION_OUTER = 430;
const SCOPE_VISION_INNER = 500;
const SCOPE_VISION_OUTER = 660;
const SCOPE_DURATION = 30;
const DRONE_DURATION = 40;
const SPECOPS_DURATION = 30;
const BARREL_TARGET_RANGE = 200;
const NAPALM_DURATION = 8.0;
const NAPALM_RADIUS = 130;

const WEAPONS = {
  machinegun: {
    id: 'machinegun',
    name: '기본 기관총',
    icon: '🔫',
    duration: Infinity,
    fireInterval: 0.135,
    bulletSpeed: 850,
    damage: 20,
    pellets: 1,
    spread: 0.14,
    range: 500,
    color: '#fde047',
    radius: 4,
    knockback: 55,
    pierce: 1,
    isDefault: true,
  },
  dual_pistol: {
    id: 'dual_pistol',
    name: '쌍권총',
    icon: '🔫',
    duration: Infinity,
    fireInterval: 0.28,
    bulletSpeed: 790,
    damage: 24,
    pellets: 1,
    spread: 0.06,
    range: 480,
    color: '#f472b6',
    radius: 4,
    knockback: 65,
    pierce: 1,
    isDual: true,
    isDefault: true,
  },
  pistol: {
    id: 'pistol',
    name: '고속 권총',
    icon: '🔫',
    duration: Infinity,
    fireInterval: 0.25,
    bulletSpeed: 780,
    damage: 27,
    pellets: 1,
    spread: 0.05,
    range: 460,
    color: '#fbbf24',
    radius: 4,
    knockback: 70,
    pierce: 1,
    isDefault: true,
  },
  shotgun: {
    id: 'shotgun',
    name: '샷건',
    icon: '💥',
    duration: 16,
    fireInterval: 0.54,
    bulletSpeed: 740,
    damage: 26,
    pellets: 7,
    spread: 0.52,
    range: 350,
    color: '#fb923c',
    radius: 4.5,
    knockback: 185,
    pierce: 1,
  },
  flamethrower: {
    id: 'flamethrower',
    name: '화염방사기',
    icon: '🔥',
    duration: 15,
    fireInterval: 0.055,
    bulletSpeed: 430,
    damage: 14,
    pellets: 2,
    spread: 0.32,
    range: 260,
    color: '#f97316',
    radius: 9,
    knockback: 25,
    pierce: 4,
    isFlame: true,
  },
  rocket: {
    id: 'rocket',
    name: '로켓런처',
    icon: '🚀',
    duration: 16,
    fireInterval: 0.72,
    bulletSpeed: 620,
    damage: 150,
    pellets: 1,
    spread: 0.04,
    range: 560,
    color: '#ef4444',
    radius: 7,
    knockback: 220,
    pierce: 1,
    isRocket: true,
    blastRadius: 115,
  },
  railgun: {
    id: 'railgun',
    name: '레일건',
    icon: '⚡',
    duration: 15,
    fireInterval: 0.62,
    bulletSpeed: 0,
    damage: 190,
    pellets: 1,
    spread: 0,
    range: 660,
    color: '#38bdf8',
    radius: 6,
    knockback: 150,
    pierce: 99,
    isRailgun: true,
  },
  gatling: {
    id: 'gatling',
    name: '개틀링건',
    icon: '⚙️',
    duration: 16,
    fireInterval: 0.038,
    bulletSpeed: 940,
    damage: 22,
    pellets: 1,
    spread: 0.24,
    range: 540,
    color: '#fde047',
    radius: 4.5,
    knockback: 65,
    pierce: 1,
  },
  double_shotgun: {
    id: 'double_shotgun',
    name: '더블배럴 샷건',
    icon: '💢',
    duration: 16,
    fireInterval: 0.62,
    bulletSpeed: 760,
    damage: 27,
    pellets: 14,
    spread: 0.62,
    range: 370,
    color: '#fb923c',
    radius: 4.8,
    knockback: 230,
    pierce: 1,
    isDoubleBarrel: true,
  },
  plasma: {
    id: 'plasma',
    name: '플라즈마건',
    icon: '🔵',
    duration: 16,
    fireInterval: 0.095,
    bulletSpeed: 740,
    damage: 38,
    pellets: 1,
    spread: 0.06,
    range: 550,
    color: '#38bdf8',
    radius: 8,
    knockback: 85,
    pierce: 2,
    isPlasma: true,
  },
};

const ALLY_PISTOL = {
  fireInterval: 0.45,
  bulletSpeed: 740,
  damage: 24,
  range: 380,
  color: '#fde047',
  knockback: 60,
};

const VEHICLES = {
  horse: {
    id: 'horse',
    name: '질주하는 말',
    icon: '🐎',
    speedMult: 1.65,
    maxHp: 85,
    collisionDamage: 55,
    radius: 22,
    color: '#b45309',
    accent: '#fcd34d',
  },
  car: {
    id: 'car',
    name: '아포칼립스 카',
    icon: '🚗',
    speedMult: 2.05,
    maxHp: 135,
    collisionDamage: 120,
    radius: 26,
    color: '#2563eb',
    accent: '#93c5fd',
  },
  tank: {
    id: 'tank',
    name: '중전차 탱크',
    icon: '🛡️',
    speedMult: 1.32,
    maxHp: 260,
    collisionDamage: 999,
    radius: 30,
    color: '#4d7c0f',
    accent: '#bef264',
    cannonInterval: 1.05,
    cannonDamage: 135,
    cannonBlastRadius: 105,
  },
};

const ZOMBIE_TYPES = {
  normal: {
    id: 'normal',
    radius: 15,
    hp: 38,
    speed: 44,
    damage: 12,
    score: 10,
    color: '#4ade80',
    headColor: '#166534',
  },
  runner: {
    id: 'runner',
    radius: 13,
    hp: 26,
    speed: 66,
    damage: 10,
    score: 18,
    color: '#facc15',
    headColor: '#854d0e',
  },
  brute: {
    id: 'brute',
    radius: 22,
    hp: 125,
    speed: 34,
    damage: 22,
    score: 35,
    color: '#f87171',
    headColor: '#991b1b',
  },
};
