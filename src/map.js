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

let cachedPatterns = null;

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

  // 1. 아스팔트 픽셀 노이즈 텍스처 (4px 도트 단위)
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

  // 2. 보도블럭 픽셀 패턴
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

  // 3. 황무지/잔디 픽셀 텍스처 (4px 도트 단위)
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

  // 4. 강 수면 픽셀 텍스처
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

  cachedPatterns = { asphalt, sidewalk, ground, water };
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

  const rnd = hash2D(tx, ty);
  const rnd2 = hash2D(tx + 97, ty - 53);

  const nearOrigin = Math.abs(tx) <= 1 && Math.abs(ty) <= 1;
  const hasBuilding = !isRoad && !isRiverLine && !nearOrigin && rnd > 0.65;

  let buildingRect = null;
  if (hasBuilding) {
    const pad = 12 + Math.floor(rnd2 * 8);
    const x0 = tx * TILE_SIZE + pad;
    const y0 = ty * TILE_SIZE + pad;
    const size = TILE_SIZE - pad * 2;
    buildingRect = {
      x: x0,
      y: y0,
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
    tx,
    ty,
    mx,
    my,
    isRoadX,
    isRoadY,
    isRoad,
    isRiverY,
    isRiverX,
    isBridge,
    isWater,
    hasBuilding,
    buildingRect,
    waterRect,
    rnd,
    rnd2,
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
    }
  }
  return list;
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
  // 고정 맵 외곽 경계 벽 충돌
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
  if (!info.buildingRect) return false;
  const b = info.buildingRect;
  return wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h;
}

function drawInfiniteMap(ctx, camX, camY, viewW, viewH, nukePeaceTimer, elapsed = 0) {
  ctx.imageSmoothingEnabled = false;
  const patterns = ensurePatterns(ctx);

  // 월드 좌표에 정렬된 패턴 오프셋 적용
  ctx.save();
  ctx.translate(-camX + viewW / 2, -camY + viewH / 2);
  ctx.fillStyle = patterns.ground;
  ctx.fillRect(camX - viewW / 2 - 4, camY - viewH / 2 - 4, viewW + 8, viewH + 8);
  if (nukePeaceTimer > 0) {
    ctx.fillStyle = 'rgba(74, 222, 128, 0.06)';
    ctx.fillRect(camX - viewW / 2 - 4, camY - viewH / 2 - 4, viewW + 8, viewH + 8);
  }
  ctx.restore();

  const startTx = Math.max(MAP_TILE_MIN, Math.floor((camX - viewW / 2) / TILE_SIZE) - 1);
  const endTx = Math.min(MAP_TILE_MAX, Math.floor((camX + viewW / 2) / TILE_SIZE) + 1);
  const startTy = Math.max(MAP_TILE_MIN, Math.floor((camY - viewH / 2) / TILE_SIZE) - 1);
  const endTy = Math.min(MAP_TILE_MAX, Math.floor((camY + viewH / 2) / TILE_SIZE) + 1);

  // 1패스: 지면, 강, 도로, 다리 렌더링
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const sx = Math.floor(tx * TILE_SIZE - camX + viewW / 2);
      const sy = Math.floor(ty * TILE_SIZE - camY + viewH / 2);
      const info = getTileInfo(tx, ty);
      const { isRoadX, isRoadY, isRoad, isWater, isBridge, buildingRect, rnd, rnd2, mx, my } = info;

      if (isWater) {
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = patterns.water;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);
        ctx.restore();

        // 강변 콘크리트/제방 + 물거품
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

        // 흐르는 물결 반사광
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
        // 보도블럭
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = isBridge ? '#3f4b5e' : patterns.sidewalk;
        ctx.fillRect(0, 0, TILE_SIZE + 1, TILE_SIZE + 1);

        // 아스팔트 도로
        const curb = 11;
        ctx.fillStyle = patterns.asphalt;
        if (isRoadX && !isRoadY) {
          ctx.fillRect(curb, 0, TILE_SIZE - curb * 2, TILE_SIZE + 1);
          // 연석 입체선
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
          // 황색 이중선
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
          if (isBridge) {
            ctx.fillStyle = '#0f172a';
            for (let r = 8; r < TILE_SIZE; r += 24) {
              ctx.fillRect(r, curb - 5, 8, 6);
              ctx.fillRect(r, TILE_SIZE - curb - 1, 8, 6);
            }
          }
          ctx.fillStyle = 'rgba(250, 204, 21, 0.6)';
          ctx.fillRect(8, TILE_SIZE / 2 - 4, 48, 2.5);
          ctx.fillRect(8, TILE_SIZE / 2 + 1.5, 48, 2.5);
          ctx.fillRect(72, TILE_SIZE / 2 - 4, 48, 2.5);
          ctx.fillRect(72, TILE_SIZE / 2 + 1.5, 48, 2.5);
        } else {
          // 교차로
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
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      } else if (!buildingRect) {
        // 빈 블록 소품 (크레이터 / 수풀)
        if (rnd > 0.86) {
          const cx = sx + TILE_SIZE * (0.3 + rnd2 * 0.4);
          const cy = sy + TILE_SIZE * (0.3 + rnd * 0.3);
          const cr = 14 + (rnd - 0.86) * 110;
          const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, cr);
          grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
          grad.addColorStop(0.8, 'rgba(15, 23, 42, 0.35)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, cr, 0, Math.PI * 2);
          ctx.fill();
        } else if (rnd < 0.22) {
          const gx = sx + 28 + rnd2 * 56;
          const gy = sy + 28 + rnd * 56;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.arc(gx + 3, gy + 4, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(34, 197, 94, 0.22)';
          ctx.beginPath();
          ctx.arc(gx, gy, 14, 0, Math.PI * 2);
          ctx.arc(gx + 11, gy + 5, 10, 0, Math.PI * 2);
          ctx.arc(gx - 8, gy + 7, 9, 0, Math.PI * 2);
          ctx.fill();
        }

        // 가로등 조명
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
          ctx.beginPath();
          ctx.arc(lx, ly, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // 2패스: 2.5D 입체 건물 렌더링
  for (let ty = startTy; ty <= endTy; ty++) {
    for (let tx = startTx; tx <= endTx; tx++) {
      const info = getTileInfo(tx, ty);
      const b = info.buildingRect;
      if (!b) continue;

      const bx = Math.floor(b.x - camX + viewW / 2);
      const by = Math.floor(b.y - camY + viewH / 2);
      const bw = b.w;
      const bh = b.h;
      const depth = 11;

      // 1) 짙은 방향성 그림자
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.beginPath();
      ctx.moveTo(bx + bw, by);
      ctx.lineTo(bx + bw + 14, by + 16);
      ctx.lineTo(bx + bw + 14, by + bh + 16);
      ctx.lineTo(bx + 14, by + bh + 16);
      ctx.lineTo(bx, by + bh);
      ctx.closePath();
      ctx.fill();

      // 2) 2.5D 남쪽/동쪽 벽면 입체 돌출
      ctx.fillStyle = '#18202c';
      ctx.fillRect(bx, by + bh - depth, bw, depth);
      ctx.fillStyle = '#202a38';
      ctx.fillRect(bx + 4, by + bh - depth + 2, bw - 8, depth - 4);

      // 3) 옥상 지붕 본체 (상단에서 살짝 떠보이게 -depth)
      const roofTop = by - depth;
      const roofGrads = [
        ['#313e54', '#232d3f'],
        ['#3d3330', '#2a2220'],
        ['#293842', '#1d2830'],
        ['#363a47', '#262933'],
      ];
      const [c1, c2] = roofGrads[b.style % 4];
      const grad = ctx.createLinearGradient(bx, roofTop, bx + bw, roofTop + bh);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(bx, roofTop, bw, bh);

      // 옥상 난간(Parapet) 테두리
      ctx.strokeStyle = '#52627a';
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 1.5, roofTop + 1.5, bw - 3, bh - 3);
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx + 5, roofTop + 5, bw - 10, bh - 10);

      // 옥상 구조물 (환풍기 / 채광창 / 헬기장)
      if (b.style === 0) {
        // 대형 채광창 + 실외기
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx + 14, roofTop + 14, bw * 0.42, bh * 0.32);
        ctx.strokeStyle = '#38bdf8';
        ctx.globalAlpha = 0.25;
        ctx.strokeRect(bx + 14, roofTop + 14, bw * 0.42, bh * 0.32);
        ctx.globalAlpha = 1;
      } else if (b.style === 1) {
        // 물탱크
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.arc(bx + bw * 0.35, roofTop + bh * 0.38, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (b.style === 2 && b.rnd > 0.88) {
        // 헬기장 H 마크
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(bx + bw / 2, roofTop + bh / 2, bw * 0.26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.font = 'bold 20px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('H', bx + bw / 2, roofTop + bh / 2 + 1);
      }

      // 공조기 팬
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(bx + bw - 28, roofTop + bh - 28, 16, 16);
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(bx + bw - 20, roofTop + bh - 20, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3패스: 고정 맵 외곽 경계 벽 & 출입금지 구역 렌더링
  const leftX = Math.floor(WORLD_MIN - camX + viewW / 2);
  const rightX = Math.floor(WORLD_MAX - camX + viewW / 2);
  const topY = Math.floor(WORLD_MIN - camY + viewH / 2);
  const bottomY = Math.floor(WORLD_MAX - camY + viewH / 2);

  ctx.fillStyle = '#070a0f';
  if (leftX > 0) ctx.fillRect(0, 0, leftX, viewH);
  if (rightX < viewW) ctx.fillRect(rightX, 0, viewW - rightX, viewH);
  if (topY > 0) ctx.fillRect(0, 0, viewW, topY);
  if (bottomY < viewH) ctx.fillRect(0, bottomY, viewW, viewH - bottomY);

  // 외곽 콘크리트 방벽 + 노란/검정 해저드 경고 라인
  const wallT = 14;
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 4;
  ctx.strokeRect(leftX, topY, rightX - leftX, bottomY - topY);

  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 16]);
  ctx.strokeRect(leftX - wallT / 2, topY - wallT / 2, rightX - leftX + wallT, bottomY - topY + wallT);
  ctx.setLineDash([]);
}
