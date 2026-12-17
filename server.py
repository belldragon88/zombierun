import asyncio
import json
import mimetypes
import os
import random
import urllib.parse
from http import HTTPStatus
from pathlib import Path
import websockets

ROOT_DIR = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "8765"))
RANKINGS_FILE = ROOT_DIR / "rankings.json"

def load_rankings():
    try:
        if RANKINGS_FILE.is_file():
            data = json.loads(RANKINGS_FILE.read_text(encoding="utf-8"))
            if isinstance(data, list):
                return data
    except Exception:
        pass
    return []

def save_rankings(rows):
    try:
        RANKINGS_FILE.write_text(json.dumps(rows[:150], ensure_ascii=False), encoding="utf-8")
    except Exception:
        pass

RANKINGS = load_rankings()

# rooms: code -> { code, public, map, state('waiting'|'playing'), host_id, players: { pid: {...} } }
ROOMS = {}
CLIENTS = {}  # ws -> { id, room_code }


def gen_room_code():
    for _ in range(50):
        code = str(random.randint(1000, 9999))
        if code not in ROOMS:
            return code
    return str(random.randint(10000, 99999))


def room_snapshot(room):
    return {
        "type": "room_state",
        "code": room["code"],
        "public": room["public"],
        "map": room["map"],
        "state": room["state"],
        "hostId": room["host_id"],
        "players": [
            {
                "id": p["id"],
                "name": p["name"],
                "char": p["char"],
                "ready": p["ready"],
                "ver": p.get("ver", ""),
                "isHost": p["id"] == room["host_id"],
            }
            for p in room["players"].values()
        ],
    }


async def send_json(ws, obj):
    try:
        await ws.send(json.dumps(obj, ensure_ascii=False))
    except Exception:
        pass


async def broadcast_room(room, obj, exclude_ws=None):
    payload = json.dumps(obj, ensure_ascii=False)
    tasks = []
    for p in list(room["players"].values()):
        if p["ws"] is exclude_ws:
            continue
        tasks.append(p["ws"].send(payload))
    if tasks:
        await asyncio.gather(*tasks, return_exceptions=True)


async def leave_current_room(ws):
    info = CLIENTS.get(ws)
    if not info:
        return
    code = info.get("room_code")
    pid = info.get("id")
    info["room_code"] = None
    if not code or code not in ROOMS:
        return
    room = ROOMS[code]
    room["players"].pop(pid, None)
    if not room["players"]:
        ROOMS.pop(code, None)
        return
    if room["host_id"] == pid:
        next_host = next(iter(room["players"].values()))
        room["host_id"] = next_host["id"]
        next_host["ready"] = True
    await broadcast_room(room, room_snapshot(room))


async def handle_ws(ws, path):
    pid = f"p_{random.randint(100000, 999999)}"
    CLIENTS[ws] = {"id": pid, "room_code": None}
    await send_json(ws, {"type": "welcome", "id": pid})

    try:
        async for raw in ws:
            try:
                msg = json.loads(raw)
            except Exception:
                continue

            mtype = msg.get("type")
            info = CLIENTS[ws]

            if mtype == "create_room":
                await leave_current_room(ws)
                code = gen_room_code()
                is_public = bool(msg.get("public", False))
                name = str(msg.get("name") or "생존자")[:14]
                char = str(msg.get("char") or "male")
                map_id = str(msg.get("map") or "city")
                ver = str(msg.get("ver") or "")
                room = {
                    "code": code,
                    "public": is_public,
                    "map": map_id,
                    "state": "waiting",
                    "host_id": pid,
                    "players": {
                        pid: {"id": pid, "ws": ws, "name": name, "char": char, "ready": True, "ver": ver}
                    },
                }
                ROOMS[code] = room
                info["room_code"] = code
                await send_json(ws, room_snapshot(room))

            elif mtype == "join_room":
                code = str(msg.get("code") or "").strip()
                room = ROOMS.get(code)
                if not room:
                    await send_json(ws, {"type": "error", "message": f"방 코드 [{code}]를 찾을 수 없습니다."})
                    continue
                if room["state"] != "waiting":
                    await send_json(ws, {"type": "error", "message": "이미 게임이 진행 중인 방입니다."})
                    continue
                if len(room["players"]) >= 3:
                    await send_json(ws, {"type": "error", "message": "방이 가득 찼습니다 (최대 3명)."})
                    continue

                await leave_current_room(ws)
                name = str(msg.get("name") or "생존자")[:14]
                char = str(msg.get("char") or "male")
                ver = str(msg.get("ver") or "")
                room["players"][pid] = {
                    "id": pid,
                    "ws": ws,
                    "name": name,
                    "char": char,
                    "ready": False,
                    "ver": ver,
                }
                info["room_code"] = code
                await broadcast_room(room, room_snapshot(room))

            elif mtype == "quick_match":
                await leave_current_room(ws)
                name = str(msg.get("name") or "생존자")[:14]
                char = str(msg.get("char") or "male")
                map_id = str(msg.get("map") or "city")
                ver = str(msg.get("ver") or "")
                target = None
                for r in ROOMS.values():
                    if r["public"] and r["state"] == "waiting" and len(r["players"]) < 3:
                        target = r
                        break
                if target:
                    target["players"][pid] = {
                        "id": pid,
                        "ws": ws,
                        "name": name,
                        "char": char,
                        "ready": False,
                        "ver": ver,
                    }
                    info["room_code"] = target["code"]
                    await broadcast_room(target, room_snapshot(target))
                else:
                    code = gen_room_code()
                    room = {
                        "code": code,
                        "public": True,
                        "map": map_id,
                        "state": "waiting",
                        "host_id": pid,
                        "players": {
                            pid: {"id": pid, "ws": ws, "name": name, "char": char, "ready": True, "ver": ver}
                        },
                    }
                    ROOMS[code] = room
                    info["room_code"] = code
                    await send_json(ws, room_snapshot(room))

            elif mtype == "leave_room":
                await leave_current_room(ws)
                await send_json(ws, {"type": "left_room"})

            elif mtype in ("toggle_ready", "set_char", "set_map", "start_game", "relay"):
                code = info.get("room_code")
                room = ROOMS.get(code)
                if not room or pid not in room["players"]:
                    continue
                player = room["players"][pid]

                if mtype == "toggle_ready":
                    if pid != room["host_id"]:
                        player["ready"] = not player["ready"]
                        await broadcast_room(room, room_snapshot(room))
                elif mtype == "set_char":
                    player["char"] = str(msg.get("char") or "male")
                    await broadcast_room(room, room_snapshot(room))
                elif mtype == "set_map":
                    if pid == room["host_id"]:
                        room["map"] = str(msg.get("map") or "city")
                        await broadcast_room(room, room_snapshot(room))
                elif mtype == "start_game":
                    if pid == room["host_id"]:
                        host_ver = room["players"][pid].get("ver", "")
                        if any(p.get("ver", "") != host_ver for p in room["players"].values()):
                            await send_json(ws, {"type": "error", "message": "버전이 맞지 않는 팀원이 있어 게임을 시작할 수 없습니다. 모두 업데이트(새로고침)해주세요."})
                            continue
                        room["state"] = "playing"
                        await broadcast_room(
                            room,
                            {
                                "type": "game_started",
                                "code": room["code"],
                                "map": room["map"],
                                "hostId": room["host_id"],
                                "players": room_snapshot(room)["players"],
                            },
                        )
                elif mtype == "relay":
                    # Step 2: real-time input / state relay
                    msg["from"] = pid
                    await broadcast_room(room, msg, exclude_ws=ws)
    finally:
        await leave_current_room(ws)
        CLIENTS.pop(ws, None)


async def process_request(path, request_headers):
    if request_headers.get("Upgrade", "").lower() == "websocket":
        return None

    parsed = urllib.parse.urlsplit(path)
    clean_path = urllib.parse.unquote(parsed.path)
    if clean_path == "/health":
        return (
            HTTPStatus.OK,
            [("Content-Type", "text/plain; charset=utf-8"), ("Access-Control-Allow-Origin", "*")],
            b"ok",
        )
    if clean_path == "/api/rankings":
        qs = urllib.parse.parse_qs(parsed.query)
        mode = (qs.get("mode", ["all"])[0] or "all").lower()
        sort_by = qs.get("sort", ["score"])[0] or "score"
        limit = max(1, min(50, int(qs.get("limit", ["20"])[0] or 20)))
        rows = RANKINGS
        if mode in ("solo", "multi"):
            rows = [r for r in rows if r.get("mode") == mode]
        key = "survival_time" if sort_by == "survival_time" else "score"
        sorted_rows = sorted(rows, key=lambda r: float(r.get(key, 0) or 0), reverse=True)[:limit]
        body = json.dumps({"rows": sorted_rows}, ensure_ascii=False).encode("utf-8")
        return (
            HTTPStatus.OK,
            [
                ("Content-Type", "application/json; charset=utf-8"),
                ("Access-Control-Allow-Origin", "*"),
                ("Cache-Control", "no-store"),
            ],
            body,
        )
    if clean_path == "/api/ranking_submit":
        qs = urllib.parse.parse_qs(parsed.query)
        name = str((qs.get("name", ["생존자"])[0] or "생존자")).strip()[:12] or "생존자"
        mode = "multi" if qs.get("mode", ["solo"])[0] == "multi" else "solo"
        try:
            score = max(0, int(float(qs.get("score", ["0"])[0] or 0)))
            survival_time = max(0.0, round(float(qs.get("survival_time", ["0"])[0] or 0), 1))
            kills = max(0, int(float(qs.get("kills", ["0"])[0] or 0)))
            level = max(1, int(float(qs.get("level", ["1"])[0] or 1)))
        except Exception:
            score, survival_time, kills, level = 0, 0.0, 0, 1
        map_id = str(qs.get("map", ["city"])[0] or "city")[:16]
        char_id = str(qs.get("char_id", ["male"])[0] or "male")[:16]
        entry = {
            "name": name,
            "mode": mode,
            "score": score,
            "survival_time": survival_time,
            "kills": kills,
            "level": level,
            "map": map_id,
            "char_id": char_id,
        }
        RANKINGS.append(entry)
        RANKINGS.sort(key=lambda r: float(r.get("score", 0) or 0), reverse=True)
        if len(RANKINGS) > 150:
            del RANKINGS[150:]
        save_rankings(RANKINGS)
        body = json.dumps({"ok": True}, ensure_ascii=False).encode("utf-8")
        return (
            HTTPStatus.OK,
            [
                ("Content-Type", "application/json; charset=utf-8"),
                ("Access-Control-Allow-Origin", "*"),
                ("Cache-Control", "no-store"),
            ],
            body,
        )
    if clean_path == "/" or clean_path == "":
        clean_path = "/index.html"

    rel = clean_path.lstrip("/")
    file_path = (ROOT_DIR / rel).resolve()
    if not str(file_path).startswith(str(ROOT_DIR)) or not file_path.is_file():
        return HTTPStatus.NOT_FOUND, [("Content-Type", "text/plain; charset=utf-8")], b"Not Found"

    mime, _ = mimetypes.guess_type(str(file_path))
    if not mime:
        mime = "application/octet-stream"
    if mime.startswith("text/") or mime == "application/javascript":
        mime = f"{mime}; charset=utf-8"

    data = file_path.read_bytes()
    total = len(data)
    range_hdr = request_headers.get("Range")
    if range_hdr and range_hdr.startswith("bytes="):
        spec = range_hdr[6:].split(",")[0]
        start_s, end_s = spec.split("-", 1)
        start = int(start_s) if start_s else 0
        end = int(end_s) if end_s else total - 1
        end = min(end, total - 1)
        if start <= end < total:
            chunk = data[start : end + 1]
            headers = [
                ("Content-Type", mime),
                ("Content-Range", f"bytes {start}-{end}/{total}"),
                ("Content-Length", str(len(chunk))),
                ("Accept-Ranges", "bytes"),
                ("Cache-Control", "no-cache"),
            ]
            return HTTPStatus.PARTIAL_CONTENT, headers, chunk

    headers = [
        ("Content-Type", mime),
        ("Content-Length", str(total)),
        ("Accept-Ranges", "bytes"),
        ("Cache-Control", "no-cache"),
    ]
    return HTTPStatus.OK, headers, data


async def main():
    print(f"Zombie Run HTTP + WebSocket server listening on http://0.0.0.0:{PORT}")
    async with websockets.serve(
        handle_ws,
        "0.0.0.0",
        PORT,
        process_request=process_request,
        ping_interval=20,
        ping_timeout=20,
    ):
        await asyncio.Future()


if __name__ == "__main__":
    asyncio.run(main())
