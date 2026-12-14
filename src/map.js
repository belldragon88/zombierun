const TILE_SIZE = 128;
const ROAD_PERIOD = 6;
const RIVER_HALF_WIDTH = 62;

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

function getRiverCenterY(wx) {
  return Math.sin(wx * 0.0022) * 190 + Math.cos(wx * 0.0009) * 95 + 560;
}

function isXOnVerticalRoad(wx) {
  const periodPx = ROAD_PERIOD * TILE_SIZE;
  const modX = ((wx % periodPx) + periodPx) % periodPx;
  return modX < TILE_SIZE;
}

function isPointInRiver(wx, wy, pad = 0) {
  if (currentMapTheme !== 'city') return false;
  if (isXOnVerticalRoad(wx)) return false; // 세로 도로 위는 다리
  return Math.abs(wy - getRiverCenterY(wx)) < RIVER_HALF_WIDTH + pad;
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
          pctx.fillStyle = '#14517d';
          pctx.fillRect(x, y, 14, 4);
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
      isIce, buildingRect, treeRect: null,
      rnd, rnd2,
    };
  }

  if (currentMapTheme === 'jungle') {
    const ax = mod(tx, 2);
    const ay = mod(ty, 2);
    let isTreeWall = false;

    if (!nearOrigin) {
      if (ax === 1 && ay === 1) {
        isTreeWall = true;
      } else if (ax === 1 && ay === 0) {
        isTreeWall = hash2D(tx - 1, ty) > 0.56;
      } else if (ax === 0 && ay === 1) {
        isTreeWall = hash2D(tx, ty - 1) <= 0.44 && rnd > 0.62;
      }
    }

    let treeRect = null;
    if (isTreeWall) {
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
      isIce: false, buildingRect: null, treeRect,
      rnd, rnd2,
    };
  }

  // 기본 시티맵 ('city')
  const mx = mod(tx, ROAD_PERIOD);
  const my = mod(ty, ROAD_PERIOD);
  const isRoadX = mx === 0;
  const isRoadY = my === 0;
  const isRoad = isRoadX || isRoadY;

  const tileCenterX = (tx + 0.5) * TILE_SIZE;
  const tileCenterY = (ty + 0.5) * TILE_SIZE;
  const nearRiver = Math.abs(tileCenterY - getRiverCenterY(tileCenterX)) < RIVER_HALF_WIDTH + 90;

  const hasBuilding = !isRoad && !nearRiver && !nearOrigin && rnd > 0.65;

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

  return {
    tx, ty, mx, my,
    isRoadX, isRoadY, isRoad,
    nearRiver, isIce: false,
    hasBuilding, buildingRect, treeRect: null,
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

  // 시티맵 연속 곡선 강 충돌 (다리 위 난간 포함 — 다리에서 옆으로 빠져 순간이동 방지)
  if (currentMapTheme === 'city') {
    const periodPx = ROAD_PERIOD * TILE_SIZE;
    const modX = ((entity.x % periodPx) + periodPx) % periodPx;
    const cy = getRiverCenterY(entity.x);
    const dy = entity.y - cy;
    const minD = RIVER_HALF_WIDTH + radius;

    if (modX < TILE_SIZE) {
      // 다리 위: 강 Y범위 내에서는 좌우 다리 난간으로 막아 강으로 빠지지 않게 함
      if (Math.abs(dy) < RIVER_HALF_WIDTH) {
        if (modX < radius) {
          entity.x += radius - modX;
          hit = true;
        } else if (modX > TILE_SIZE - radius) {
          entity.x -= modX - (TILE_SIZE - radius);
          hit = true;
        }
      }
    } else if (Math.abs(dy) < minD) {
      // 강 영역 침범: 다리 옆면에서 들어온 경우 X축(다리 위)으로, 강둑에서 들어온 경우 Y축(강둑)으로 밀어냄
      const distLeft = modX - TILE_SIZE;
      const distRight = periodPx - modX;
      const minDistX = Math.min(distLeft, distRight);
      const penY = minD - Math.abs(dy);
      if (minDistX + radius < penY) {
        if (distLeft < distRight) {
          entity.x -= distLeft + radius;
        } else {
          entity.x += distRight + radius;
        }
      } else {
        entity.y = cy + (dy >= 0 ? minD : -minD);
      }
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
  if (isPointInRiver(wx, wy, radius)) {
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

function getRiverBridgeWaypoint(zx, zy, tx, ty) {
  if (currentMapTheme !== 'city') return null;
  if (isXOnVerticalRoad(zx)) return null;
  const zSide = zy - getRiverCenterY(zx);
  const tSide = ty - getRiverCenterY(tx);
  if (zSide * tSide >= 0) return null;

  const periodPx = ROAD_PERIOD * TILE_SIZE;
  const kBase = Math.floor(zx / periodPx);
  let best = null;
  let bestCost = Infinity;

  for (let dk = 0; dk <= 1; dk++) {
    const bx = (kBase + dk) * periodPx + TILE_SIZE * 0.5;
    if (bx < WORLD_MIN + 32 || bx > WORLD_MAX - 32) continue;
    const by = getRiverCenterY(bx);
    const cost = Math.hypot(bx - zx, by - zy) + Math.hypot(tx - bx, ty - by);
    if (cost < bestCost) {
      bestCost = cost;
      best = { x: bx, y: by };
    }
  }
  return best;
}

const DETOUR_OFFSETS = [0, 0.52, -0.52, 0.98, -0.98, 1.45, -1.45, 1.95, -1.95, 2.45, -2.45];

function findDetourAngle(wx, wy, goalAngle, radius, slideSign = 1) {
  const s = slideSign >= 0 ? 1 : -1;
  for (let i = 0; i < DETOUR_OFFSETS.length; i++) {
    const offset = DETOUR_OFFSETS[i] * s;
    const ang = goalAngle + offset;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    if (isPointWalkable(wx + cos * 30, wy + sin * 30, radius) &&
        isPointWalkable(wx + cos * 54, wy + sin * 54, radius)) {
      return {
        angle: ang,
        sideSign: offset === 0 ? s : (offset > 0 ? 1 : -1),
      };
    }
  }
  return { angle: goalAngle + s * 1.57, sideSign: s };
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

function drawSmoothRiver(ctx, camX, camY, effW, effH, patterns, elapsed) {
  const leftW = Math.max(WORLD_MIN, camX - effW / 2 - 32);
  const rightW = Math.min(WORLD_MAX, camX + effW / 2 + 32);
  if (leftW >= rightW) return;

  const step = 18;
  const pts = [];
  for (let wx = leftW; wx <= rightW + step; wx += step) {
    const cx = Math.min(wx, rightW);
    pts.push({
      sx: cx - camX + effW / 2,
      sy: getRiverCenterY(cx) - camY + effH / 2,
      wx: cx,
    });
  }
  if (pts.length < 2) return;

  // 1) 부드러운 강변 모래/제방
  const buildRibbon = (halfW) => {
    ctx.beginPath();
    ctx.moveTo(pts[0].sx, pts[0].sy - halfW);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].sx, pts[i].sy - halfW);
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      ctx.lineTo(pts[i].sx, pts[i].sy + halfW);
    }
    ctx.closePath();
  };

  ctx.fillStyle = '#293544';
  buildRibbon(RIVER_HALF_WIDTH + 12);
  ctx.fill();

  ctx.fillStyle = '#3b4b5e';
  buildRibbon(RIVER_HALF_WIDTH + 4);
  ctx.fill();

  // 2) 강물 본체 (패턴 채우기)
  ctx.save();
  buildRibbon(RIVER_HALF_WIDTH);
  ctx.clip();
  ctx.translate(-camX + effW / 2, -camY + effH / 2);
  ctx.fillStyle = patterns.water;
  ctx.fillRect(leftW, 0, rightW - leftW, 1400);
  ctx.restore();

  // 3) 흐르는 물결 반사선
  ctx.save();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.25)';
  ctx.lineWidth = 3;
  const waveOffset = (elapsed * 45) % 140;
  for (let i = 0; i < pts.length - 2; i += 4) {
    if (((pts[i].wx + waveOffset) % 140) < 70) {
      ctx.beginPath();
      ctx.moveTo(pts[i].sx, pts[i].sy - 18);
      ctx.lineTo(pts[i + 2].sx, pts[i + 2].sy - 18);
      ctx.moveTo(pts[i].sx, pts[i].sy + 20);
      ctx.lineTo(pts[i + 2].sx, pts[i + 2].sy + 20);
      ctx.stroke();
    }
  }
  ctx.restore();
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

  // 1패스: 가로 도로 & 비-강 타일 소품 먼저
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const sx = Math.floor(tx * TILE_SIZE - camX + effW / 2);
      const sy = Math.floor(ty * TILE_SIZE - camY + effH / 2);
      const info = getTileInfo(tx, ty);
      const { isRoadX, isRoadY, isRoad, isIce, nearRiver, buildingRect, treeRect, rnd, rnd2, mx, my } = info;

      if (isIce) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = patterns.ice;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(20, 32);
        ctx.lineTo(54, 14);
        ctx.moveTo(74, 96);
        ctx.lineTo(108, 78);
        ctx.stroke();
        ctx.restore();
      } else if (isRoadY && !isRoadX && !nearRiver) {
        // 가로 도로 (강과 겹치지 않는 곳)
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = patterns.sidewalk;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
        const curb = 11;
        ctx.fillStyle = patterns.asphalt;
        ctx.fillRect(0, curb, TILE_SIZE + 1, TILE_SIZE - curb * 2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(0, curb - 3, TILE_SIZE + 1, 3);
        ctx.fillRect(0, TILE_SIZE - curb, TILE_SIZE + 1, 3);
        ctx.fillStyle = 'rgba(250, 204, 21, 0.6)';
        ctx.fillRect(8, TILE_SIZE / 2 - 4, 48, 2.5);
        ctx.fillRect(8, TILE_SIZE / 2 + 1.5, 48, 2.5);
        ctx.fillRect(72, TILE_SIZE / 2 - 4, 48, 2.5);
        ctx.fillRect(72, TILE_SIZE / 2 + 1.5, 48, 2.5);
        ctx.restore();
      } else if (!isRoad && !nearRiver && !buildingRect && !treeRect) {
        if (currentMapTheme === 'city') {
          const px = sx + Math.floor(TILE_SIZE * 0.5);
          const py = sy + Math.floor(TILE_SIZE * 0.5);

          // 소품 수를 대폭 줄여(약 15%만) 깔끔하고 시인성 높은 도시 구성
          if (rnd > 0.90) {
            // 불타는 잔해 & 피어오르는 연기
            ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
            ctx.fillRect(px - 16, py - 12, 32, 24);
            ctx.fillStyle = '#334155';
            ctx.fillRect(px - 12, py - 6, 24, 12);

            const fGlow = ctx.createRadialGradient(px, py, 2, px, py, 44);
            fGlow.addColorStop(0, 'rgba(249, 115, 22, 0.35)');
            fGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
            ctx.fillStyle = fGlow;
            ctx.beginPath();
            ctx.arc(px, py, 44, 0, Math.PI * 2);
            ctx.fill();

            const flicker = Math.sin(elapsed * 12 + tx * 3 + ty) * 3;
            ctx.fillStyle = '#ea580c';
            ctx.fillRect(px - 8, py - 6 + flicker * 0.4, 16, 10);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(px - 4, py - 4 - flicker * 0.5, 8, 6);

            for (let s = 0; s < 3; s++) {
              const phase = (elapsed * 0.9 + s * 0.33 + rnd) % 1;
              const smX = px - 4 + Math.sin(elapsed * 3 + s * 2) * 5;
              const smY = py - 8 - phase * 28;
              ctx.fillStyle = `rgba(148, 163, 184, ${(1 - phase) * 0.42})`;
              ctx.fillRect(smX, smY, 7 + phase * 6, 7 + phase * 6);
            }
          } else if (rnd > 0.56 && rnd <= 0.62) {
            // 고장난 폐차 (선명한 60x28 픽셀 스프라이트)
            const wSpr = typeof getPixelSprite === 'function' ? getPixelSprite('prop_wreck') : null;
            if (wSpr) {
              ctx.save();
              ctx.translate(px, py);
              ctx.rotate((rnd2 - 0.5) * 0.55);
              ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
              ctx.fillRect(-28, -11, 60, 28);
              ctx.drawImage(wSpr, -30, -14, 60, 26);
              ctx.restore();
            }
          } else if (rnd > 0.48 && rnd <= 0.52) {
            // 깔끔한 상자 더미
            const bSpr = typeof getPixelSprite === 'function' ? getPixelSprite('prop_boxes') : null;
            if (bSpr) {
              ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
              ctx.fillRect(px - 18, py - 8, 40, 22);
              ctx.drawImage(bSpr, px - 20, py - 12, 40, 22);
            }
          } else if (rnd > 0.42 && rnd <= 0.46) {
            // 쓰레기통
            const tSpr = typeof getPixelSprite === 'function' ? getPixelSprite('prop_trash') : null;
            if (tSpr) {
              ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
              ctx.fillRect(px - 16, py - 6, 36, 22);
              ctx.drawImage(tSpr, px - 18, py - 10, 36, 22);
            }
          }

          if ((mx === 1 || mx === ROAD_PERIOD - 1) && my % 2 === 1 && rnd > 0.45) {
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
        } else if (currentMapTheme === 'snow' && rnd < 0.14) {
          ctx.fillStyle = '#64748b';
          ctx.fillRect(sx + 44, sy + 52, 18, 12);
          ctx.fillStyle = '#f8fafc';
          ctx.fillRect(sx + 44, sy + 50, 18, 5);
        } else if (currentMapTheme === 'jungle' && rnd < 0.22) {
          ctx.fillStyle = '#22c55e';
          ctx.fillRect(sx + 38, sy + 44, 10, 10);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(sx + 42, sy + 46, 4, 4);
        }
      }
    }
  }

  // 1.5패스: 시티맵 구불구불한 연속 강 렌더링
  if (currentMapTheme === 'city') {
    drawSmoothRiver(ctx, camX, camY, effW, effH, patterns, elapsed);
  }

  // 1.8패스: 세로 도로 & 강 위 다리 & 교차로 렌더링 (강물 위에 다리가 자연스럽게 얹힘)
  if (currentMapTheme === 'city') {
    for (let ty = startTy; ty <= endTy; ty++) {
      for (let tx = startTx; tx <= endTx; tx++) {
        const info = getTileInfo(tx, ty);
        if (!info.isRoadX) continue;
        const sx = Math.floor(tx * TILE_SIZE - camX + effW / 2);
        const sy = Math.floor(ty * TILE_SIZE - camY + effH / 2);
        const isBridge = info.nearRiver;

        ctx.save();
        ctx.translate(sx, sy);
        if (info.isRoadY && !isBridge) {
          // 교차로
          ctx.fillStyle = patterns.asphalt;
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
        } else {
          // 세로 도로 또는 강 위 다리
          ctx.fillStyle = isBridge ? '#3f4b5e' : patterns.sidewalk;
          ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
          const curb = 11;
          ctx.fillStyle = isBridge ? '#242c3a' : patterns.asphalt;
          ctx.fillRect(curb, 0, TILE_SIZE - curb * 2, TILE_SIZE + 1);
          ctx.fillStyle = isBridge ? '#cbd5e1' : '#64748b';
          ctx.fillRect(curb - 3, 0, 3, TILE_SIZE + 1);
          ctx.fillRect(TILE_SIZE - curb, 0, 3, TILE_SIZE + 1);
          if (isBridge) {
            ctx.fillStyle = '#0f172a';
            for (let r = 8; r < TILE_SIZE; r += 24) {
              ctx.fillRect(curb - 5, r, 6, 8);
              ctx.fillRect(TILE_SIZE - curb - 1, r, 6, 8);
            }
          }
          ctx.fillStyle = 'rgba(250, 204, 21, 0.6)';
          ctx.fillRect(TILE_SIZE / 2 - 4, 8, 2.5, 48);
          ctx.fillRect(TILE_SIZE / 2 + 1.5, 8, 2.5, 48);
          ctx.fillRect(TILE_SIZE / 2 - 4, 72, 2.5, 48);
          ctx.fillRect(TILE_SIZE / 2 + 1.5, 72, 2.5, 48);
        }
        ctx.restore();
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
          ctx.fillRect(bx + 16, roofTop + 16, 14, 14);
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
        const bx = Math.floor(tr.x - camX + effW / 2);
        const by = Math.floor(tr.y - camY + effH / 2);
        const bw = tr.w;
        const bh = tr.h;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(bx + 8, by + 8, bw, bh);

        ctx.fillStyle = '#143318';
        ctx.fillRect(bx, by, bw, bh);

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
