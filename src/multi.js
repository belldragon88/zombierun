// WebSocket Multiplayer Client (Local server.py + Render.com Free Tier)
(function () {
  const GAME_CLIENT_VERSION = 'v101';
  window.GAME_CLIENT_VERSION = GAME_CLIENT_VERSION;

  // Render 배포 후 발급받은 주소를 여기에 넣으세요 (예: 'https://zombie-run-multi.onrender.com')
  const RENDER_SERVER_URL = 'https://zombierun.onrender.com';

  function normalizeWsUrl(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    let u = trimmed;
    if (u.startsWith('https://')) u = 'wss://' + u.slice(8);
    else if (u.startsWith('http://')) u = 'ws://' + u.slice(7);
    else if (!u.startsWith('ws://') && !u.startsWith('wss://')) u = 'wss://' + u;
    u = u.replace(/\/+$/, '');
    if (!u.endsWith('/ws')) u += '/ws';
    return u;
  }

  function resolveWsUrl() {
    const params = new URLSearchParams(window.location.search);
    const paramServer = params.get('server');
    if (paramServer) {
      try { localStorage.setItem('zombie_run_ws_url', paramServer); } catch {}
      return normalizeWsUrl(paramServer);
    }

    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.onrender.com') || /^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(host);
    if (isLocal) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${window.location.host}/ws`;
    }

    if (RENDER_SERVER_URL) return normalizeWsUrl(RENDER_SERVER_URL);

    try {
      const saved = localStorage.getItem('zombie_run_ws_url');
      if (saved) return normalizeWsUrl(saved);
    } catch {}

    return '';
  }

  class MultiClient {
    constructor() {
      this.ws = null;
      this.myId = null;
      this.room = null;
      this.isHost = false;
      this.listeners = new Map();
      this.connectPromise = null;
    }

    on(event, fn) {
      if (!this.listeners.has(event)) this.listeners.set(event, new Set());
      this.listeners.get(event).add(fn);
      return () => this.listeners.get(event)?.delete(fn);
    }

    emit(event, data) {
      const set = this.listeners.get(event);
      if (!set) return;
      for (const fn of set) fn(data);
    }

    connect() {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        return Promise.resolve();
      }
      if (this.connectPromise) return this.connectPromise;

      const wsUrl = resolveWsUrl();
      if (!wsUrl) {
        return Promise.reject(
          new Error('Render 서버 주소가 설정되지 않았습니다. src/multi.js의 RENDER_SERVER_URL을 입력하세요.')
        );
      }

      this.connectPromise = new Promise((resolve, reject) => {
        const ws = new WebSocket(wsUrl);
        this.ws = ws;
        let settled = false;

        // 무료 Render 서버는 절전 해제에 최대 30초 소요될 수 있음
        const timer = setTimeout(() => {
          if (!settled) {
            settled = true;
            this.connectPromise = null;
            try { ws.close(); } catch {}
            reject(new Error('서버 응답 시간 초과 (Render 무료 서버 깨우는 중일 수 있습니다. 다시 시도해주세요.)'));
          }
        }, 35000);

        ws.addEventListener('open', () => {
          clearTimeout(timer);
          settled = true;
          this.connectPromise = null;
          this.emit('status', 'connected');
          resolve();
        });

        ws.addEventListener('message', (ev) => {
          let msg;
          try {
            msg = JSON.parse(ev.data);
          } catch {
            return;
          }
          if (msg.type === 'welcome') {
            this.myId = msg.id || msg.clientId;
            this.emit('welcome', msg);
          } else if (msg.type === 'room_state') {
            this.room = msg;
            this.isHost = !!this.myId && msg.hostId === this.myId;
            this.emit('room_state', msg);
          } else if (msg.type === 'left_room') {
            this.room = null;
            this.isHost = false;
            this.emit('left_room');
          } else if (msg.type === 'game_started') {
            if (this.room) {
              this.room.started = true;
              if (msg.map) this.room.map = msg.map;
              if (msg.players) this.room.players = msg.players;
            }
            this.emit('game_started', {
              ...msg,
              started: true,
              players: msg.players || this.room?.players || [],
            });
          } else if (msg.type === 'error') {
            this.emit('error', msg.message || '오류가 발생했습니다.');
          } else if (msg.type === 'relay') {
            this.emit('relay', msg);
          }
        });

        ws.addEventListener('close', () => {
          clearTimeout(timer);
          this.connectPromise = null;
          this.ws = null;
          if (!settled) {
            settled = true;
            reject(new Error('멀티플레이 서버에 연결할 수 없습니다.'));
          } else {
            this.emit('status', 'disconnected');
            if (this.room) {
              this.room = null;
              this.isHost = false;
              this.emit('left_room');
              this.emit('error', '서버와의 연결이 끊어졌습니다.');
            }
          }
        });

        ws.addEventListener('error', () => {
          if (!settled) {
            clearTimeout(timer);
            settled = true;
            this.connectPromise = null;
            reject(new Error('서버 연결에 실패했습니다.'));
          }
        });
      });

      return this.connectPromise;
    }

    async send(obj) {
      try {
        await this.connect();
      } catch (err) {
        this.emit('error', err?.message || '서버에 연결할 수 없습니다.');
        return;
      }
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify(obj));
      }
    }

    createRoom({ name, char, map, isPublic = false }) {
      this.send({ type: 'create_room', name, char, map, public: isPublic, ver: GAME_CLIENT_VERSION });
    }

    joinRoom({ code, name, char }) {
      this.send({ type: 'join_room', code, name, char, ver: GAME_CLIENT_VERSION });
    }

    quickMatch({ name, char, map }) {
      this.send({ type: 'quick_match', name, char, map, ver: GAME_CLIENT_VERSION });
    }

    leaveRoom() {
      this.send({ type: 'leave_room' });
    }

    toggleReady() {
      this.send({ type: 'toggle_ready' });
    }

    setChar(char) {
      this.send({ type: 'set_char', char });
    }

    setMap(map) {
      this.send({ type: 'set_map', map });
    }

    startGame() {
      this.send({ type: 'start_game' });
    }

    relay(payload) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'relay', payload }));
      }
    }

    getInviteUrl(code) {
      const url = new URL(window.location.href);
      url.searchParams.set('room', code);
      return url.toString();
    }
  }

  window.multiClient = new MultiClient();
})();
