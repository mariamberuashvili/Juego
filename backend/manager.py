from fastapi import WebSocket
from game import empty_board

rooms: dict = {}


def get_or_create_room(room_id: str, mode: str) -> dict:
    if room_id not in rooms:
        rooms[room_id] = {
            "board": empty_board(),
            "turn": 1,
            "players": [],
            "mode": mode,
            "status": "waiting",
        }
    return rooms[room_id]


def join_room(room_id: str, mode: str, websocket: WebSocket):
    room = get_or_create_room(room_id, mode)
    player_num = len(room["players"]) + 1
    room["players"].append(websocket)
    return room, player_num


def remove_player(room_id: str, websocket: WebSocket):
    room = rooms.get(room_id)
    if not room:
        return
    if websocket in room["players"]:
        room["players"].remove(websocket)
    if not room["players"]:
        rooms.pop(room_id, None)


def delete_room(room_id: str):
    rooms.pop(room_id, None)


async def broadcast(room: dict, msg: dict):
    for ws in room["players"]:
        try:
            await ws.send_json(msg)
        except Exception:
            pass
