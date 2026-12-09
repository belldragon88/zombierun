const PLAYER_BASE_SPEED = 235;
const PLAYER_MAX_HP = 1;
const PLAYER_RADIUS = 16;

const MAX_DIFFICULTY_TIME = 90; // 1분 30초(90초) 도달 시 최고 난이도 고정
const DIFFICULTY_STEP_SECONDS = 10; // 10초 단위로 난이도 상승
const MAX_DIFFICULTY_LEVEL = 10;

const NUKE_PEACE_DURATION = 30; // 핵폭탄 후 30초간 좀비 미출현
const BOMB_BLAST_RADIUS = 340;
const VEHICLE_DURATION = 30; // 탈것 탑승 제한시간 30초

const BASE_VISION_INNER = 230;
const BASE_VISION_OUTER = 340;
const SCOPE_VISION_INNER = 440;
const SCOPE_VISION_OUTER = 580;
const SCOPE_DURATION = 25;
const DRONE_DURATION = 25;

const WEAPONS = {
  pistol: {
    id: 'pistol',
    name: '기본 권총',
    icon: '🔫',
    duration: Infinity,
    fireInterval: 0.34,
    bulletSpeed: 760,
    damage: 28,
    pellets: 1,
    spread: 0.08,
    range: 460,
    color: '#fde047',
    radius: 4.5,
    knockback: 75,
    pierce: 1,
  },
  shotgun: {
    id: 'shotgun',
    name: '샷건',
    icon: '💥',
    duration: 16,
    fireInterval: 0.56,
    bulletSpeed: 720,
    damage: 25,
    pellets: 7,
    spread: 0.52,
    range: 340,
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
    bulletSpeed: 420,
    damage: 13,
    pellets: 2,
    spread: 0.32,
    range: 250,
    color: '#f97316',
    radius: 9,
    knockback: 25,
    pierce: 4,
    isFlame: true,
  },
  machinegun: {
    id: 'machinegun',
    name: '기관총',
    icon: '🧨',
    duration: 16,
    fireInterval: 0.082,
    bulletSpeed: 880,
    damage: 22,
    pellets: 1,
    spread: 0.16,
    range: 540,
    color: '#38bdf8',
    radius: 4,
    knockback: 60,
    pierce: 1,
  },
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
    speed: 108,
    damage: 12,
    score: 10,
    color: '#4ade80',
    headColor: '#166534',
  },
  runner: {
    id: 'runner',
    radius: 13,
    hp: 26,
    speed: 162,
    damage: 10,
    score: 18,
    color: '#facc15',
    headColor: '#854d0e',
  },
  brute: {
    id: 'brute',
    radius: 22,
    hp: 125,
    speed: 78,
    damage: 22,
    score: 35,
    color: '#f87171',
    headColor: '#991b1b',
  },
};
