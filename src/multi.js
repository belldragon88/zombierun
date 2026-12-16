// PeerJS-based Serverless WebRTC P2P Multiplayer Client (GitHub Pages compatible)
(function () {
  const MAX_PLAYERS = 4;
  const PUBLIC_CODES = ['9901', '9902', '9903'];

  function peerIdForCode(code) {
    return `zr-p2p-room-${code}`;
  }

  class MultiClient {
    constructor() {
      this.peer = null;
      this.isHost = false;
      this.myId = null;
      this.room = null;
      this.hostConn = null; // Guest -> Host DataConnection
      this.guestConns = new Map(); // Host -> Map<peerId, DataConnection>
      this.listeners = new Map();
      this._connectSeq = 0;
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
      if (typeof window.Peer !== 'function') {
        return Promise.reject(new Error('PeerJS 라이브러리를 불러오지 못했습니다. 인터넷 연결을 확인하세요.'));
      }
      return Promise.resolve();
    }

    _cleanupPeer() {
      this._connectSeq++;
      if (this.hostConn) {
        try { this.hostConn.close(); } catch {}
        this.hostConn = null;
      }
      for (const conn of this.guestConns.values()) {
        try { conn.close(); } catch {}
      }
      this.guestConns.clear();
      if (this.peer) {
        try { this.peer.destroy(); } catch {}
        this.peer = null;
      }
      this.isHost = false;
      this.myId = null;
      this.room = null;
    }

    _broadcastRoomState() {
      if (!this.isHost || !this.room) return;
      const msg = { type: 'room_state', room: this.room };
      for (const conn of this.guestConns.values()) {
        if (conn.open) conn.send(msg);
      }
      this.emit('room_state', this.room);
    }

    _setupHostPeer(code, { name, char, map }, onReady, onIdTaken) {
      const seq = ++this._connectSeq;
      const pid = peerIdForCode(code);
      const peer = new window.Peer(pid, { debug: 0 });
      this.peer = peer;
      this.isHost = true;

      peer.on('open', (id) => {
        if (seq !== this._connectSeq) return;
        this.myId = id;
        this.room = {
          code,
          hostId: id,
          map: map || 'city',
          started: false,
          players: [{ id, name: (name || '생존자').slice(0, 12), char: char || 'male', ready: true }],
        };
        this.emit('welcome', { clientId: id });
        this._broadcastRoomState();
        if (onReady) onReady();
      });

      peer.on('connection', (conn) => {
        if (seq !== this._connectSeq) {
          try { conn.close(); } catch {}
          return;
        }
        conn.on('data', (msg) => this._handleHostData(conn, msg));
        conn.on('close', () => {
          if (!this.room) return;
          this.guestConns.delete(conn.peer);
          const before = this.room.players.length;
          this.room.players = this.room.players.filter((p) => p.id !== conn.peer);
          if (this.room.players.length !== before) {
            this._broadcastRoomState();
          }
        });
      });

      peer.on('error', (err) => {
        if (seq !== this._connectSeq) return;
        if (err && err.type === 'unavailable-id' && onIdTaken) {
          onIdTaken();
          return;
        }
        this.emit('error', `P2P 방 생성 오류: ${err?.message || err?.type || '연결 실패'}`);
      });
    }

    _handleHostData(conn, msg) {
      if (!msg || typeof msg !== 'object' || !this.room) return;

      if (msg.type === 'hello') {
        if (this.room.started) {
          conn.send({ type: 'error', message: '이미 게임이 시작된 방입니다.' });
          setTimeout(() => { try { conn.close(); } catch {} }, 150);
          return;
        }
        if (this.room.players.length >= MAX_PLAYERS) {
          conn.send({ type: 'error', message: '방 인원이 가득 찼습니다 (최대 4명).' });
          setTimeout(() => { try { conn.close(); } catch {} }, 150);
          return;
        }
        this.guestConns.set(conn.peer, conn);
        const existing = this.room.players.find((p) => p.id === conn.peer);
        if (!existing) {
          this.room.players.push({
            id: conn.peer,
            name: String(msg.name || '생존자').slice(0, 12),
            char: msg.char || 'male',
            ready: false,
          });
        }
        this._broadcastRoomState();
        return;
      }

      if (msg.type === 'toggle_ready') {
        const p = this.room.players.find((pl) => pl.id === conn.peer);
        if (p) {
          p.ready = !p.ready;
          this._broadcastRoomState();
        }
        return;
      }

      if (msg.type === 'set_char') {
        const p = this.room.players.find((pl) => pl.id === conn.peer);
        if (p && msg.char) {
          p.char = msg.char;
          this._broadcastRoomState();
        }
        return;
      }

      if (msg.type === 'relay') {
        const out = { type: 'relay', from: conn.peer, payload: msg.payload };
        for (const [pid, other] of this.guestConns.entries()) {
          if (pid !== conn.peer && other.open) other.send(out);
        }
        this.emit('relay', out);
      }
    }

    async createRoom({ name, char, map }) {
      await this.connect();
      this._cleanupPeer();
      let attempts = 0;
      const tryCreate = () => {
        attempts++;
        const code = String(Math.floor(1000 + Math.random() * 9000));
        this._setupHostPeer(code, { name, char, map }, null, () => {
          this._cleanupPeer();
          if (attempts < 5) tryCreate();
          else this.emit('error', '방 코드를 생성하지 못했습니다. 다시 시도해주세요.');
        });
      };
      tryCreate();
    }

    async joinRoom({ code, name, char }) {
      await this.connect();
      const cleanCode = String(code || '').trim();
      if (!/^\d{4}$/.test(cleanCode)) {
        this.emit('error', '4자리 숫자 방 코드를 입력하세요.');
        return;
      }
      this._cleanupPeer();
      this._connectGuestToCode(cleanCode, { name, char });
    }

    _connectGuestToCode(code, { name, char }, onUnavailable) {
      const seq = ++this._connectSeq;
      const peer = new window.Peer({ debug: 0 });
      this.peer = peer;
      this.isHost = false;

      let settled = false;
      const timer = setTimeout(() => {
        if (settled || seq !== this._connectSeq) return;
        settled = true;
        this._cleanupPeer();
        if (onUnavailable) onUnavailable();
        else this.emit('error', `방(${code})에 연결할 수 없습니다. 방 코드를 확인하세요.`);
      }, 6000);

      peer.on('open', (id) => {
        if (seq !== this._connectSeq) return;
        this.myId = id;
        const conn = peer.connect(peerIdForCode(code), { reliable: true });
        this.hostConn = conn;

        conn.on('open', () => {
          if (seq !== this._connectSeq) return;
          settled = true;
          clearTimeout(timer);
          this.emit('welcome', { clientId: id });
          conn.send({ type: 'hello', name: (name || '생존자').slice(0, 12), char: char || 'male' });
        });

        conn.on('data', (msg) => {
          if (!msg || typeof msg !== 'object') return;
          if (msg.type === 'room_state') {
            this.room = msg.room;
            this.emit('room_state', msg.room);
          } else if (msg.type === 'game_started') {
            this.room = msg.room;
            this.emit('game_started', msg.room);
          } else if (msg.type === 'error') {
            this.emit('error', msg.message || '오류가 발생했습니다.');
          } else if (msg.type === 'relay') {
            this.emit('relay', msg);
          }
        });

        conn.on('close', () => {
          if (seq !== this._connectSeq) return;
          if (this.room) {
            this._cleanupPeer();
            this.emit('left_room');
            this.emit('error', '방장과의 연결이 종료되었습니다.');
          }
        });
      });

      peer.on('error', (err) => {
        if (seq !== this._connectSeq) return;
        clearTimeout(timer);
        if (err && err.type === 'peer-unavailable') {
          settled = true;
          this._cleanupPeer();
          if (onUnavailable) onUnavailable();
          else this.emit('error', `방(${code})을 찾을 수 없습니다.`);
          return;
        }
        if (!settled) {
          settled = true;
          this._cleanupPeer();
          this.emit('error', `P2P 연결 오류: ${err?.message || err?.type || '연결 실패'}`);
        }
      });
    }

    async quickMatch({ name, char, map }) {
      await this.connect();
      this._cleanupPeer();
      const idx = 0;
      const tryPublicSlot = (slotIdx) => {
        if (slotIdx >= PUBLIC_CODES.length) {
          this.createRoom({ name, char, map });
          return;
        }
        const code = PUBLIC_CODES[slotIdx];
        this._connectGuestToCode(code, { name, char }, () => {
          // No host on this public slot -> host it ourselves!
          this._setupHostPeer(code, { name, char, map }, null, () => {
            this._cleanupPeer();
            tryPublicSlot(slotIdx + 1);
          });
        });
      };
      tryPublicSlot(idx);
    }

    leaveRoom() {
      this._cleanupPeer();
      this.emit('left_room');
    }

    toggleReady() {
      if (this.isHost) return;
      if (this.hostConn && this.hostConn.open) {
        this.hostConn.send({ type: 'toggle_ready' });
      }
    }

    setChar(char) {
      if (this.isHost && this.room) {
        const me = this.room.players.find((p) => p.id === this.myId);
        if (me) {
          me.char = char;
          this._broadcastRoomState();
        }
      } else if (this.hostConn && this.hostConn.open) {
        this.hostConn.send({ type: 'set_char', char });
      }
    }

    setMap(map) {
      if (!this.isHost || !this.room) return;
      this.room.map = map;
      this._broadcastRoomState();
    }

    startGame() {
      if (!this.isHost || !this.room) return;
      const othersReady = this.room.players.every((p) => p.id === this.room.hostId || p.ready);
      if (!othersReady) {
        this.emit('error', '모든 팀원이 준비 완료해야 시작할 수 있습니다.');
        return;
      }
      this.room.started = true;
      const msg = { type: 'game_started', room: this.room };
      for (const conn of this.guestConns.values()) {
        if (conn.open) conn.send(msg);
      }
      this.emit('game_started', this.room);
    }

    relay(payload) {
      if (!this.room) return;
      if (this.isHost) {
        const msg = { type: 'relay', from: this.myId, payload };
        for (const conn of this.guestConns.values()) {
          if (conn.open) conn.send(msg);
        }
      } else if (this.hostConn && this.hostConn.open) {
        this.hostConn.send({ type: 'relay', payload });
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
