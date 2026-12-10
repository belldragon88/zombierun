const TILE_SIZE = 128;
const ROAD_PERIOD = 6;
const RIVER_PERIOD_Y = 18;
const RIVER_OFFSET_Y = 9;
const RIVER_PERIOD_X = 24;
const RIVER_OFFSET_X = 15;

const MAP_TILE_MIN = -12;
const MAP_TILE_MAX = 12;
const WORLD_MIN = MAP_TILE_MIN * TILE_SIZE;       // -1536
const WORLD_MAX = (MAP_TILE_MAX + 1) * TILE_SIZE; //  1664 (총 3200 x 3200px 고정 맵)

let currentMapTheme = 'city'; // 'city' | 'snow' | 'jungle'
let cachedPatterns = null;
const tileInfoCache = new Map();

function setMapTheme(theme) {
  const next = theme || 'city';
  if (next !== currentMapTheme) {
    currentMapTheme = next;
    tileInfoCache.clear();
  }
}

function ensurePatterns(ctx) {
  if (cachedPatterns) return cachedPatterns;

  const makePattern = (size, drawFn) => {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const pctx = c.getContext('2d');
    drawFn(pctx, size);
    return ctx.createPattern(c, 'repeat');
  };

  const asphalt = makePattern(128, (pctx, s) => {
    pctx.fillStyle = '#1b2029';
    pctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const h = ((x * 73 + y * 137) ^ 0x5f) % 19;
        if (h === 0) {
          pctx.fillStyle = '#262d3a';
          pctx.fillRect(x, y, 4, 4);
        } else if (h === 1) {
          pctx.fillStyle = '#141820';
          pctx.fillRect(x, y, 4, 4);
        }
      }
    }
  });

  const sidewalk = makePattern(64, (pctx, s) => {
    pctx.fillStyle = '#2e3646';
    pctx.fillRect(0, 0, s, s);
    pctx.fillStyle = '#1e2430';
    for (let y = 0; y < s; y += 16) {
      pctx.fillRect(0, y, s, 2);
      const offset = (y / 16) % 2 === 0 ? 0 : 8;
      for (let x = offset; x < s; x += 16) {
        pctx.fillRect(x, y, 2, 16);
      }
    }
  });

  const ground = makePattern(128, (pctx, s) => {
    pctx.fillStyle = '#141e18';
    pctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const h = ((x * 89 + y * 53) ^ 0x3b) % 23;
        if (h === 0 || h === 7) {
          pctx.fillStyle = '#1b2c21';
          pctx.fillRect(x, y, 4, 4);
        } else if (h === 2) {
          pctx.fillStyle = '#101813';
          pctx.fillRect(x, y, 4, 4);
        }
      }
    }
  });

  const water = makePattern(128, (pctx, s) => {
    pctx.fillStyle = '#0b324f';
    pctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) {
      for (let x = 0; x < s; x += 16) {
        if (((x + y * 3) % 32) === 0) {
          pctx.fillStyle = '#12466e';
          pctx.fillRect(x, y, 12, 4);
        }
      }
    }
  });

  const snow = makePattern(128, (pctx, s) => {
    pctx.fillStyle = '#cbd5e1';
    pctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const h = ((x * 61 + y * 113) ^ 0x2a) % 17;
        if (h === 0 || h === 4) {
          pctx.fillStyle = '#e2e8f0';
          pctx.fillRect(x, y, 4, 4);
        } else if (h === 1) {
          pctx.fillStyle = '#b4c2d4';
          pctx.fillRect(x, y, 4, 4);
        }
      }
    }
  });

  const ice = makePattern(128, (pctx, s) => {
    pctx.fillStyle = '#7dd3fc';
    pctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) {
      for (let x = 0; x < s; x += 8) {
        const h = ((x * 43 + y * 97) ^ 0x19) % 13;
        if (h === 0) {
          pctx.fillStyle = '#bae6fd';
          pctx.fillRect(x, y, 8, 4);
        } else if (h === 2) {
          pctx.fillStyle = '#38bdf8';
          pctx.fillRect(x, y, 8, 4);
        }
      }
    }
  });

  const jungle = makePattern(128, (pctx, s) => {
    pctx.fillStyle = '#142615';
    pctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const h = ((x * 79 + y * 47) ^ 0x4c) % 19;
        if (h === 0 || h === 5) {
          pctx.fillStyle = '#1e3820';
          pctx.fillRect(x, y, 4, 4);
        } else if (h === 2) {
          pctx.fillStyle = '#0e1b0f';
          pctx.fillRect(x, y, 4, 4);
        }
      }
    }
  });

  cachedPatterns = { asphalt, sidewalk, ground, water, snow, ice, jungle };
  return cachedPatterns;
}

function hash2D(ix, iy) {
  let h = (ix * 374761393 + iy * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function mod(n, m) {
  return ((n % m) + m) % m;
}

function getTileInfo(tx, ty) {
  const key = (tx + 512) * 1024 + (ty + 512);
  const cached = tileInfoCache.get(key);
  if (cached) return cached;

  const info = computeTileInfo(tx, ty);
  tileInfoCache.set(key, info);
  return info;
}

function computeTileInfo(tx, ty) {
  const rnd = hash2D(tx, ty);
  const rnd2 = hash2D(tx + 97, ty - 53);
  const nearOrigin = Math.abs(tx) <= 1 && Math.abs(ty) <= 1;

  if (currentMapTheme === 'snow') {
    const mx = mod(tx, 5);
    const my = mod(ty, 5);
    const isIce = !nearOrigin && ((mx >= 1 && mx <= 3 && my >= 1 && my <= 3) || rnd < 0.22);
    const hasBuilding = !nearOrigin && !isIce && rnd > 0.80;

    let buildingRect = null;
    if (hasBuilding) {
      const pad = 16;
      buildingRect = {
        x: tx * TILE_SIZE + pad,
        y: ty * TILE_SIZE + pad,
        w: TILE_SIZE - pad * 2,
        h: TILE_SIZE - pad * 2,
        isBuilding: true,
        style: Math.floor(rnd2 * 2),
        rnd,
        rnd2,
      };
    }

    return {
      tx, ty, mx, my,
      isRoad: false, isRoadX: false, isRoadY: false,
      isWater: false, isBridge: false, isIce,
      buildingRect, waterRect: null,
      treeRect: null,
      rnd, rnd2,
    };
  }

  if (currentMapTheme === 'jungle') {
    // 워크래프트2 느낌의 미로형 숲: 짝수(2x, 2y) 코리더는 연결 보장, 홀수 셀/간선으로 숲 미로 형성
    const ax = mod(tx, 2);
    const ay = mod(ty, 2);
    let isTreeWall = false;

    if (!nearOrigin) {
      if (ax === 1 && ay === 1) {
        isTreeWall = true; // 미로 기둥 숲
      } else if (ax === 1 && ay === 0) {
        // 가로 통로: 해시로 일부만 막아 미로 경로 형성
        isTreeWall = hash2D(tx - 1, ty) > 0.56;
      } else if (ax === 0 && ay === 1) {
        // 세로 통로: 해시로 일부만 막음 (단, 가로가 막힌 셀과 겹치지 않게)
        isTreeWall = hash2D(tx, ty - 1) <= 0.44 && rnd > 0.62;
      }
    }

    let treeRect = null;
    if (isTreeWall) {
      // 모든 인접 나무 사이에 최소 52px 통로 확보 -> 좀비가 갇히지 않고 사이사이로 통과 가능
      const pad = 26;
      treeRect = {
        x: tx * TILE_SIZE + pad,
        y: ty * TILE_SIZE + pad,
        w: TILE_SIZE - pad * 2,
        h: TILE_SIZE - pad * 2,
        isBuilding: true,
        rnd,
        rnd2,
      };
    }

    return {
      tx, ty, mx: ax, my: ay,
      isRoad: false, isRoadX: false, isRoadY: false,
      isWater: false, isBridge: false, isIce: false,
      buildingRect: null, waterRect: null,
      treeRect,
      rnd, rnd2,
    };
  }

  // 기본 시티맵 ('city')
  const mx = mod(tx, ROAD_PERIOD);
  const my = mod(ty, ROAD_PERIOD);
  const isRoadX = mx === 0;
  const isRoadY = my === 0;
  const isRoad = isRoadX || isRoadY;

  const isRiverY = mod(ty, RIVER_PERIOD_Y) === RIVER_OFFSET_Y;
  const isRiverX = mod(tx, RIVER_PERIOD_X) === RIVER_OFFSET_X;
  const isRiverLine = isRiverY || isRiverX;

  const isBridge = isRiverLine && isRoad;
  const isWater = isRiverLine && !isRoad;
  const hasBuilding = !isRoad && !isRiverLine && !nearOrigin && rnd > 0.65;

  let buildingRect = null;
  if (hasBuilding) {
    const pad = 12 + Math.floor(rnd2 * 8);
    const size = TILE_SIZE - pad * 2;
    buildingRect = {
      x: tx * TILE_SIZE + pad,
      y: ty * TILE_SIZE + pad,
      w: size,
      h: size,
      isBuilding: true,
      style: Math.floor(rnd2 * 4),
      rnd,
      rnd2,
    };
  }

  let waterRect = null;
  if (isWater) {
    waterRect = {
      x: tx * TILE_SIZE,
      y: ty * TILE_SIZE,
      w: TILE_SIZE,
      h: TILE_SIZE,
      isBuilding: false,
    };
  }

  return {
    tx, ty, mx, my,
    isRoadX, isRoadY, isRoad,
    isRiverY, isRiverX, isBridge, isWater, isIce: false,
    hasBuilding, buildingRect, waterRect, treeRect: null,
    rnd, rnd2,
  };
}

function getNearbyObstacles(wx, wy, radius) {
  const minTx = Math.floor((wx - radius - TILE_SIZE) / TILE_SIZE);
  const maxTx = Math.floor((wx + radius + TILE_SIZE) / TILE_SIZE);
  const minTy = Math.floor((wy - radius - TILE_SIZE) / TILE_SIZE);
  const maxTy = Math.floor((wy + radius + TILE_SIZE) / TILE_SIZE);

  const list = [];
  for (let ty = minTy; ty <= maxTy; ty++) {
    for (let tx = minTx; tx <= maxTx; tx++) {
      const info = getTileInfo(tx, ty);
      if (info.buildingRect) list.push(info.buildingRect);
      if (info.waterRect) list.push(info.waterRect);
      if (info.treeRect) list.push(info.treeRect);
    }
  }
  return list;
}

function isPointOnIce(wx, wy) {
  if (currentMapTheme !== 'snow') return false;
  const tx = Math.floor(wx / TILE_SIZE);
  const ty = Math.floor(wy / TILE_SIZE);
  return getTileInfo(tx, ty).isIce;
}

function resolveCircleRect(entity, rect, radius) {
  const closestX = Math.max(rect.x, Math.min(entity.x, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(entity.y, rect.y + rect.h));
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const distSq = dx * dx + dy * dy;

  if (distSq >= radius * radius) return false;

  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const push = radius - dist;
    entity.x += (dx / dist) * push;
    entity.y += (dy / dist) * push;
  } else {
    const left = entity.x - rect.x;
    const right = rect.x + rect.w - entity.x;
    const top = entity.y - rect.y;
    const bottom = rect.y + rect.h - entity.y;
    const minSide = Math.min(left, right, top, bottom);
    if (minSide === left) entity.x = rect.x - radius;
    else if (minSide === right) entity.x = rect.x + rect.w + radius;
    else if (minSide === top) entity.y = rect.y - radius;
    else entity.y = rect.y + rect.h + radius;
  }
  return true;
}

function resolveWorldCollision(entity, radius) {
  const obstacles = getNearbyObstacles(entity.x, entity.y, radius);
  let hit = false;
  for (let i = 0; i < obstacles.length; i++) {
    if (resolveCircleRect(entity, obstacles[i], radius)) {
      hit = true;
    }
  }
  if (entity.x < WORLD_MIN + radius) { entity.x = WORLD_MIN + radius; hit = true; }
  if (entity.x > WORLD_MAX - radius) { entity.x = WORLD_MAX - radius; hit = true; }
  if (entity.y < WORLD_MIN + radius) { entity.y = WORLD_MIN + radius; hit = true; }
  if (entity.y > WORLD_MAX - radius) { entity.y = WORLD_MAX - radius; hit = true; }
  return hit;
}

function isPointWalkable(wx, wy, radius = 20) {
  if (wx < WORLD_MIN + radius || wx > WORLD_MAX - radius || wy < WORLD_MIN + radius || wy > WORLD_MAX - radius) {
    return false;
  }
  const obstacles = getNearbyObstacles(wx, wy, radius);
  for (let i = 0; i < obstacles.length; i++) {
    const r = obstacles[i];
    const cx = Math.max(r.x, Math.min(wx, r.x + r.w));
    const cy = Math.max(r.y, Math.min(wy, r.y + r.h));
    const dx = wx - cx;
    const dy = wy - cy;
    if (dx * dx + dy * dy < radius * radius) {
      return false;
    }
  }
  return true;
}

function isPointBlockedByBuilding(wx, wy) {
  if (wx <= WORLD_MIN || wx >= WORLD_MAX || wy <= WORLD_MIN || wy >= WORLD_MAX) {
    return true;
  }
  const tx = Math.floor(wx / TILE_SIZE);
  const ty = Math.floor(wy / TILE_SIZE);
  const info = getTileInfo(tx, ty);
  const b = info.buildingRect || info.treeRect;
  if (!b) return false;
  return wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h;
}

function drawInfiniteMap(ctx, camX, camY, effW, effH, nukePeaceTimer, elapsed = 0) {
  ctx.imageSmoothingEnabled = false;
  const patterns = ensurePatterns(ctx);

  // 배경 패턴
  ctx.save();
  ctx.translate(-camX + effW / 2, -camY + effH / 2);
  ctx.fillStyle =
    currentMapTheme === 'snow'
      ? patterns.snow
      : currentMapTheme === 'jungle'
      ? patterns.jungle
      : patterns.ground;
  ctx.fillRect(camX - effW / 2 - 4, camY - effH / 2 - 4, effW + 8, effH + 8);
  if (nukePeaceTimer > 0) {
    ctx.fillStyle = 'rgba(74, 222, 128, 0.08)';
    ctx.fillRect(camX - effW / 2 - 4, camY - effH / 2 - 4, effW + 8, effH + 8);
  }
  ctx.restore();

  const startTx = Math.max(MAP_TILE_MIN, Math.floor((camX - effW / 2) / TILE_SIZE) - 1);
  const endTx = Math.min(MAP_TILE_MAX, Math.floor((camX + effW / 2) / TILE_SIZE) + 1);
  const startTy = Math.max(MAP_TILE_MIN, Math.floor((camY - effH / 2) / TILE_SIZE) - 1);
  const endTy = Math.min(MAP_TILE_MAX, Math.floor((camY + effH / 2) / TILE_SIZE) + 1);

  // 1패스: 지면 / 얼음 호수 / 도로 / 강
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const sx = Math.floor(tx * TILE_SIZE - camX + effW / 2);
      const sy = Math.floor(ty * TILE_SIZE - camY + effH / 2);
      const info = getTileInfo(tx, ty);
      const { isRoadX, isRoadY, isRoad, isWater, isBridge, isIce, buildingRect, treeRect, rnd, rnd2, mx, my } = info;

      if (isIce) {
        // 설원 얼어붙은 호수
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = patterns.ice;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
        // 얼음 반사 사선
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(20, 32);
        ctx.lineTo(54, 14);
        ctx.moveTo(74, 96);
        ctx.lineTo(108, 78);
        ctx.stroke();
        ctx.restore();
      } else if (isWater) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = patterns.water;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
        ctx.restore();

        ctx.fillStyle = '#253545';
        if (info.isRiverY) {
          ctx.fillRect(sx, sy, TILE_SIZE + 1, 9);
          ctx.fillRect(sx, sy + TILE_SIZE - 9, TILE_SIZE + 1, 9);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
          ctx.fillRect(sx, sy + 9, TILE_SIZE + 1, 2);
          ctx.fillRect(sx, sy + TILE_SIZE - 11, TILE_SIZE + 1, 2);
        }
        if (info.isRiverX) {
          ctx.fillRect(sx, sy, 9, TILE_SIZE + 1);
          ctx.fillRect(sx + TILE_SIZE - 9, sy, 9, TILE_SIZE + 1);
          ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
          ctx.fillRect(sx + 9, sy, 2, TILE_SIZE + 1);
          ctx.fillRect(sx + TILE_SIZE - 11, sy, 2, TILE_SIZE + 1);
        }

        const waveShift = (elapsed * 26) % TILE_SIZE;
        const wy1 = sy + 36 + Math.sin(elapsed * 2 + tx) * 4;
        const wy2 = sy + 88 + Math.cos(elapsed * 1.8 + ty) * 4;
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx + ((16 + waveShift) % 80), wy1);
        ctx.lineTo(sx + ((16 + waveShift) % 80) + 34, wy1);
        ctx.moveTo(sx + ((60 + waveShift) % 80), wy2);
        ctx.lineTo(sx + ((60 + waveShift) % 80) + 28, wy2);
        ctx.stroke();
      } else if (isRoad || isBridge) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = isBridge ? '#3f4b5e' : patterns.sidewalk;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);

        const curb = 11;
        ctx.fillStyle = patterns.asphalt;
        if (isRoadX && !isRoadY) {
          ctx.fillRect(curb, 0, TILE_SIZE - curb * 2, TILE_SIZE + 1);
          ctx.fillStyle = isBridge ? '#cbd5e1' : '#64748b';
          ctx.fillRect(curb - 3, 0, 3, TILE_SIZE + 1);
          ctx.fillRect(TILE_SIZE - curb, 0, 3, TILE_SIZE + 1);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.6)';
          ctx.fillRect(TILE_SIZE / 2 - 4, 8, 2.5, 48);
          ctx.fillRect(TILE_SIZE / 2 + 1.5, 8, 2.5, 48);
          ctx.fillRect(TILE_SIZE / 2 - 4, 72, 2.5, 48);
          ctx.fillRect(TILE_SIZE / 2 + 1.5, 72, 2.5, 48);
        } else if (isRoadY && !isRoadX) {
          ctx.fillRect(0, curb, TILE_SIZE + 1, TILE_SIZE - curb * 2);
          ctx.fillStyle = isBridge ? '#cbd5e1' : '#64748b';
          ctx.fillRect(0, curb - 3, TILE_SIZE + 1, 3);
          ctx.fillRect(0, TILE_SIZE - curb, TILE_SIZE + 1, 3);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.6)';
          ctx.fillRect(8, TILE_SIZE / 2 - 4, 48, 2.5);
          ctx.fillRect(8, TILE_SIZE / 2 + 1.5, 48, 2.5);
          ctx.fillRect(72, TILE_SIZE / 2 - 4, 48, 2.5);
          ctx.fillRect(72, TILE_SIZE / 2 + 1.5, 48, 2.5);
        } else {
          ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
          ctx.fillStyle = 'rgba(241, 245, 249, 0.18)';
          for (let i = 16; i < TILE_SIZE - 16; i += 18) {
            ctx.fillRect(i, 6, 10, 14);
            ctx.fillRect(i, TILE_SIZE - 20, 10, 14);
            ctx.fillRect(6, i, 14, 10);
            ctx.fillRect(TILE_SIZE - 20, i, 14, 10);
          }
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.arc(TILE_SIZE / 2, TILE_SIZE / 2, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (!buildingRect && !treeRect) {
        if (currentMapTheme === 'city') {
          if (rnd > 0.86) {
            const cx = sx + TILE_SIZE * (0.3 + rnd2 * 0.4);
            const cy = sy + TILE_SIZE * (0.3 + rnd * 0.3);
            const cr = 14 + (rnd - 0.86) * 110;
            ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
            ctx.beginPath();
            ctx.arc(cx, cy, cr, 0, Math.PI * 2);
            ctx.fill();
          } else if (rnd < 0.22) {
            const gx = sx + 28 + rnd2 * 56;
            const gy = sy + 28 + rnd * 56;
            ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
            ctx.fillRect(gx - 10, gy - 10, 20, 20);
          }
          if ((mx === 1 || mx === ROAD_PERIOD - 1) && my % 2 === 1 && rnd > 0.42) {
            const lx = mx === 1 ? sx + 8 : sx + TILE_SIZE - 8;
            const ly = sy + TILE_SIZE / 2;
            const grad = ctx.createRadialGradient(lx, ly, 2, lx, ly, 68);
            grad.addColorStop(0, 'rgba(253, 224, 71, 0.25)');
            grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(lx, ly, 68, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(lx - 2, ly - 2, 4, 4);
          }
        } else if (currentMapTheme === 'snow' && rnd < 0.16) {
          // 눈밭 바위 / 작은 소나무 장식
          ctx.fillStyle = '#64748b';
          ctx.fillRect(sx + 44, sy + 52, 18, 12);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(sx + 44, sy + 50, 18, 5);
        } else if (currentMapTheme === 'jungle' && rnd < 0.28) {
          // 정글 오솔길 꽃/고사리
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(sx + 38, sy + 44, 10, 10);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(sx + 42, sy + 46, 4, 4);
        }
      }
    }
  }

  // 2패스: 건물 / 정글 미로 나무 렌더링
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const info = getTileInfo(tx, ty);
      const b = info.buildingRect;
      const tr = info.treeRect;

      if (b) {
        const bx = Math.floor(b.x - camX + effW / 2);
        const by = Math.floor(b.y - camY + effH / 2);
        const bw = b.w;
        const bh = b.h;
        const depth = 11;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillRect(bx + 10, by + 10, bw, bh);

        ctx.fillStyle = currentMapTheme === 'snow' ? '#475569' : '#18202c';
        ctx.fillRect(bx, by + bh - depth, bw, depth);

        const roofTop = by - depth;
        if (currentMapTheme === 'snow') {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(bx, roofTop, bw, bh);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 3;
          ctx.strokeRect(bx + 1.5, roofTop + 1.5, bw - 3, bh - 3);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(bx + 16, roofTop + 16, 14, 14); // 굴뚝
        } else {
          const roofColors = ['#2d3a4f', '#3a302d', '#27353e', '#333745'];
          ctx.fillStyle = roofColors[b.style % 4];
          ctx.fillRect(bx, roofTop, bw, bh);
          ctx.strokeStyle = '#52627a';
          ctx.lineWidth = 3;
          ctx.strokeRect(bx + 1.5, roofTop + 1.5, bw - 3, bh - 3);
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(bx + bw - 28, roofTop + bh - 28, 16, 16);
        }
      } else if (tr) {
        // 워크래프트2 느낌 정글 숲 벽체
        const bx = Math.floor(tr.x - camX + effW / 2);
        const by = Math.floor(tr.y - camY + effH / 2);
        const bw = tr.w;
        const bh = tr.h;

        // 그림자
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(bx + 8, by + 8, bw, bh);

        // 나무 줄기 어두운 베이스
        ctx.fillStyle = '#143318';
        ctx.fillRect(bx, by, bw, bh);

        // 4그루 빽빽한 픽셀 캐노피 수관
        const sub = [
          [bx + 4, by + 4, bw * 0.52, bh * 0.52, '#166534', '#22c55e'],
          [bx + bw * 0.44, by + 6, bw * 0.52, bh * 0.52, '#15803d', '#4ade80'],
          [bx + 6, by + bh * 0.44, bw * 0.52, bh * 0.52, '#14532d', '#16a34a'],
          [bx + bw * 0.42, by + bh * 0.42, bw * 0.52, bh * 0.52, '#166534', '#22c55e'],
        ];
        for (const [cx, cy, cw, ch, cDark, cLight] of sub) {
          ctx.fillStyle = cDark;
          ctx.fillRect(cx, cy, cw, ch);
          ctx.fillStyle = cLight;
          ctx.fillRect(cx + 6, cy + 6, cw - 16, ch - 16);
        }
      }
    }
  }

  // 3패스: 고정 맵 외곽 경계 벽
  const leftX = Math.floor(WORLD_MIN - camX + effW / 2);
  const rightX = Math.floor(WORLD_MAX - camX + effW / 2);
  const topY = Math.floor(WORLD_MIN - camY + effH / 2);
  const bottomY = Math.floor(WORLD_MAX - camY + effH / 2);

  ctx.fillStyle = '#070a0f';
  if (leftX > 0) ctx.fillRect(0, 0, leftX, effH);
  if (rightX < effW) ctx.fillRect(rightX, 0, effW - rightX, effH);
  if (topY > 0) ctx.fillRect(0, 0, effW, topY);
  if (bottomY < effH) ctx.fillRect(0, bottomY, effW, effH - bottomY);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.strokeRect(leftX, topY, rightX - leftX, bottomY - topY);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 16]);
  ctx.strokeRect(leftX - 7, topY - 7, rightX - leftX + 14, bottomY - topY + 14);
  ctx.setLineDash([]);
}
