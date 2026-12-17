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
      localStorage.setItem(LOCAL_KEY, JSON.stringify(rows.slice(0, 50)));
    } catch {}
  }

  async function fetchRankings({ mode = 'all', sortBy = 'score', limit = 20 } = {}) {
    const orderCol = sortBy === 'survival_time' ? 'survival_time' : 'score';

    if (isSupabaseConfigured()) {
      const base = SUPABASE_URL.replace(/\/+$/, '');
      let url = `${base}/rest/v1/rankings?select=*&order=${orderCol}.desc&limit=${limit}`;
      if (mode === 'solo' || mode === 'multi') {
        url += `&mode=eq.${mode}`;
      }
      const res = await fetch(url, {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      });
      if (!res.ok) throw new Error(`랭킹 불러오기 실패 (${res.status})`);
      const rows = await res.json();
      return { source: 'supabase', rows: Array.isArray(rows) ? rows : [] };
    }

    try {
      const base = resolveServerBase();
      const url = `${base}/api/rankings?mode=${encodeURIComponent(mode)}&sort=${encodeURIComponent(orderCol)}&limit=${limit}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        return { source: 'server', rows: Array.isArray(data.rows) ? data.rows : [] };
      }
    } catch {}

    let rows = loadLocal();
    if (mode !== 'all') rows = rows.filter((r) => r.mode === mode);
    rows.sort((a, b) => (b[orderCol] || 0) - (a[orderCol] || 0));
    return { source: 'local', rows: rows.slice(0, limit) };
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
    fetchRankings,
    submitRanking,
  };
})();
