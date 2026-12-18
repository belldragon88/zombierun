// Online Leaderboard Client (Supabase if configured -> Render/Local server -> localStorage fallback)
(function () {
  // Supabase Project Settings -> API 에서 발급받은 URL과 anon/publishable 키를 입력하세요.
  const SUPABASE_URL = 'https://sytwsvwwffccyvceshlj.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_tqtSnK5IgDP6EfkEBeuDIQ_xkY886IP';
  const RENDER_HTTP_URL = 'https://zombierun.onrender.com';
  const LOCAL_KEY = 'zombie_run_local_rankings_v1';

  function isSupabaseConfigured() {
    return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  }

  function resolveServerBase() {
    const host = window.location.hostname;
    const isLocalOrRender =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.onrender.com') ||
      /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(host);
    if (isLocalOrRender) {
      return window.location.origin;
    }
    return RENDER_HTTP_URL;
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {}
    return [];
  }

  function saveLocal(rows) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(rows));
    } catch {}
  }

  async function fetchRankings({ mode = 'all', sortBy = 'score', limit = 0 } = {}) {
    const orderCol = sortBy === 'survival_time' ? 'survival_time' : 'score';
    const hasLimit = Number(limit) > 0;
    const reqLimit = hasLimit ? Math.floor(Number(limit)) : 0;

    if (isSupabaseConfigured()) {
      const base = SUPABASE_URL.replace(/\/+$/, '');
      const filter = (mode === 'solo' || mode === 'multi') ? `&mode=eq.${mode}` : '';
      const headers = {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      };
      if (hasLimit) {
        const url = `${base}/rest/v1/rankings?select=*&order=${orderCol}.desc&limit=${reqLimit}${filter}`;
        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error(`랭킹 불러오기 실패 (${res.status})`);
        const rows = await res.json();
        return { source: 'supabase', rows: Array.isArray(rows) ? rows : [] };
      }
      // 전체 랭킹 조회 (Supabase 1000건 기본 상한을 넘겨도 끝까지 페이지네이션)
      const allRows = [];
      const pageSize = 1000;
      let offset = 0;
      while (true) {
        const url = `${base}/rest/v1/rankings?select=*&order=${orderCol}.desc&limit=${pageSize}&offset=${offset}${filter}`;
        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error(`랭킹 불러오기 실패 (${res.status})`);
        const page = await res.json();
        if (!Array.isArray(page) || page.length === 0) break;
        allRows.push(...page);
        if (page.length < pageSize) break;
        offset += pageSize;
      }
      return { source: 'supabase', rows: allRows };
    }

    try {
      const base = resolveServerBase();
      const url = `${base}/api/rankings?mode=${encodeURIComponent(mode)}&sort=${encodeURIComponent(orderCol)}&limit=${reqLimit}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        return { source: 'server', rows: Array.isArray(data.rows) ? data.rows : [] };
      }
    } catch {}

    let rows = loadLocal();
    if (mode !== 'all') rows = rows.filter((r) => r.mode === mode);
    rows.sort((a, b) => (b[orderCol] || 0) - (a[orderCol] || 0));
    return { source: 'local', rows: hasLimit ? rows.slice(0, reqLimit) : rows };
  }

  async function startRunSession() {
    try {
      const base = resolveServerBase();
      const res = await fetch(`${base}/api/run_start`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && data.token) return data.token;
      }
    } catch {}
    return null;
  }

  function validateAntiCheat(clean, antiCheat) {
    const ac = antiCheat || {};
    if (ac.webdriver || navigator.webdriver) {
      throw new Error('자동화 도구(AI/매크로) 환경에서는 랭킹을 등록할 수 없습니다.');
    }
    if ((ac.untrustedInputs || 0) > 0) {
      throw new Error('비정상적인 스크립트 입력이 감지되어 랭킹을 등록할 수 없습니다.');
    }
    if (clean.survival_time > 15 && (ac.humanInputs ?? 1) <= 0) {
      throw new Error('실제 조작 입력이 확인되지 않아 랭킹을 등록할 수 없습니다.');
    }
    if (typeof ac.realElapsedSec === 'number' && clean.survival_time > ac.realElapsedSec + 8) {
      throw new Error('실제 플레이 시간과 생존 시간이 일치하지 않습니다.');
    }
    const maxPlausibleScore = clean.kills * 600 + clean.survival_time * 150 + 30000;
    if (clean.score > maxPlausibleScore) {
      throw new Error('비정상적인 점수 수치가 감지되었습니다.');
    }
    const maxPlausibleLevel = Math.min(10, 2 + Math.floor(clean.survival_time / 25));
    if (clean.level > maxPlausibleLevel) {
      throw new Error('비정상적인 레벨 수치가 감지되었습니다.');
    }
  }

  async function submitRanking(entry) {
    const clean = {
      name: String(entry.name || '생존자').trim().slice(0, 12) || '생존자',
      mode: entry.mode === 'multi' ? 'multi' : 'solo',
      score: Math.max(0, Math.round(Number(entry.score) || 0)),
      survival_time: Math.max(0, Number(Number(entry.survival_time || 0).toFixed(1))),
      kills: Math.max(0, Math.round(Number(entry.kills) || 0)),
      level: Math.max(1, Math.round(Number(entry.level) || 1)),
      map: String(entry.map || 'city'),
      char_id: String(entry.char_id || 'male'),
    };

    const ac = entry.antiCheat || {};
    validateAntiCheat(clean, ac);

    if (entry.runToken) {
      const base = resolveServerBase();
      const vParams = new URLSearchParams({
        token: String(entry.runToken),
        score: String(clean.score),
        survival_time: String(clean.survival_time),
        kills: String(clean.kills),
        level: String(clean.level),
        wd: ac.webdriver || navigator.webdriver ? '1' : '0',
        ut: String(ac.untrustedInputs || 0),
        hi: String(ac.humanInputs ?? 1),
      });
      let vRes = null;
      try {
        vRes = await fetch(`${base}/api/run_verify?${vParams.toString()}`, { cache: 'no-store' });
      } catch {}
      if (vRes) {
        const vData = await vRes.json().catch(() => null);
        if (!vRes.ok || (vData && vData.ok === false)) {
          throw new Error((vData && vData.error) || '서버 기록 검증에 실패했습니다.');
        }
      }
    }

    const localRows = loadLocal();
    localRows.push({ ...clean, created_at: new Date().toISOString() });
    localRows.sort((a, b) => b.score - a.score);
    saveLocal(localRows);

    if (isSupabaseConfigured()) {
      const base = SUPABASE_URL.replace(/\/+$/, '');
      const res = await fetch(`${base}/rest/v1/rankings`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify(clean),
      });
      if (!res.ok) throw new Error(`랭킹 등록 실패 (${res.status})`);
      return { source: 'supabase', saved: true };
    }

    try {
      const base = resolveServerBase();
      const params = new URLSearchParams({
        name: clean.name,
        mode: clean.mode,
        score: String(clean.score),
        survival_time: String(clean.survival_time),
        kills: String(clean.kills),
        level: String(clean.level),
        map: clean.map,
        char_id: clean.char_id,
      });
      const res = await fetch(`${base}/api/ranking_submit?${params.toString()}`);
      if (res.ok) return { source: 'server', saved: true };
    } catch {}

    return { source: 'local', saved: true };
  }

  window.rankingClient = {
    isConfigured: isSupabaseConfigured,
    startRunSession,
    fetchRankings,
    submitRanking,
  };
})();
