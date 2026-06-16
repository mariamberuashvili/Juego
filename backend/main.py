import asyncio
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Query
from fastapi.middleware.cors import CORSMiddleware

from game import check_win, find_win_cells, is_draw, ai_move
from manager import join_room, remove_player, delete_room, broadcast, rooms
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"status": "ok"}


@app.websocket("/ws/{room_id}")
async def ws_endpoint(
    websocket: WebSocket,
    room_id: str,
    mode: str = Query(default="online"),
):
    await websocket.accept()

    room, player_num = join_room(room_id, mode, websocket)

    if player_num > 2:
        await websocket.send_json({"type": "error", "message": "Sala llena"})
        await websocket.close()
        return

    await websocket.send_json({
        "type": "joined",
        "player": player_num,
        "board": room["board"],
    })

    if room["mode"] == "ai" or len(room["players"]) == 2:
        room["status"] = "playing"
        await broadcast(room, {"type": "start", "board": room["board"], "turn": 1})

    try:
        while True:
            data = await websocket.receive_json()

            if data.get("type") != "move" or room["status"] != "playing":
                continue

            row = data.get("row", data.get("x", -1))
            col = data.get("col", data.get("y", -1))
            current = room["turn"]

            if room["players"].index(websocket) + 1 != current:
                continue

            if not (0 <= row < 6 and 0 <= col < 6) or room["board"][row][col] != 0:
                await websocket.send_json({"type": "error", "message": "Movimiento inválido"})
                continue

            room["board"][row][col] = current

            if check_win(room["board"], row, col, current):
                cells = find_win_cells(room["board"], row, col, current)
                await broadcast(room, {
                    "type": "winner",
                    "winner": current,
                    "cells": cells,
                    "board": room["board"],
                })
                delete_room(room_id)
                break

            if is_draw(room["board"]):
                await broadcast(room, {"type": "draw", "board": room["board"]})
                delete_room(room_id)
                break

            room["turn"] = 2 if current == 1 else 1
            await broadcast(room, {
                "type": "update",
                "board": room["board"],
                "turn": room["turn"],
            })

            if room["mode"] == "ai" and room["turn"] == 2:
                await asyncio.sleep(0.4)
                move = ai_move(room["board"], 2, 1)
                if move:
                    r, c = move
                    room["board"][r][c] = 2

                    if check_win(room["board"], r, c, 2):
                        cells = find_win_cells(room["board"], r, c, 2)
                        await broadcast(room, {
                            "type": "winner",
                            "winner": 2,
                            "cells": cells,
                            "board": room["board"],
                        })
                        delete_room(room_id)
                        break

                    if is_draw(room["board"]):
                        await broadcast(room, {"type": "draw", "board": room["board"]})
                        delete_room(room_id)
                        break

                    room["turn"] = 1
                    await broadcast(room, {
                        "type": "update",
                        "board": room["board"],
                        "turn": room["turn"],
                    })

    except WebSocketDisconnect:
        remove_player(room_id, websocket)
        if room_id in rooms and room["players"]:
            await broadcast(room, {"type": "opponent_left"})
