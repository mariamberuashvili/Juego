SIZE = 6


def empty_board():
    return [[0] * SIZE for _ in range(SIZE)]


def in_bounds(r, c):
    return 0 <= r < SIZE and 0 <= c < SIZE


def check_win(board, r, c, player):
    for dr, dc in [(1, 0), (0, 1), (1, 1), (1, -1)]:
        count = 1
        for sign in (1, -1):
            i, j = r + sign * dr, c + sign * dc
            while in_bounds(i, j) and board[i][j] == player:
                count += 1
                i += sign * dr
                j += sign * dc
        if count >= 4:
            return True
    return False


def find_win_cells(board, r, c, player):
    for dr, dc in [(1, 0), (0, 1), (1, 1), (1, -1)]:
        cells = [(r, c)]
        for sign in (1, -1):
            i, j = r + sign * dr, c + sign * dc
            while in_bounds(i, j) and board[i][j] == player:
                cells.append((i, j))
                i += sign * dr
                j += sign * dc
        if len(cells) >= 4:
            return [[x, y] for x, y in cells[:4]]
    return []


def is_draw(board):
    return all(board[r][c] != 0 for r in range(SIZE) for c in range(SIZE))


def ai_move(board, ai_player, opp_player):
    center = SIZE // 2

    # Ganar si es posible
    for r in range(SIZE):
        for c in range(SIZE):
            if board[r][c] == 0:
                board[r][c] = ai_player
                if check_win(board, r, c, ai_player):
                    board[r][c] = 0
                    return r, c
                board[r][c] = 0

    # Bloquear al oponente
    for r in range(SIZE):
        for c in range(SIZE):
            if board[r][c] == 0:
                board[r][c] = opp_player
                if check_win(board, r, c, opp_player):
                    board[r][c] = 0
                    return r, c
                board[r][c] = 0

    # Preferir centro
    candidates = sorted(
        [(r, c) for r in range(SIZE) for c in range(SIZE) if board[r][c] == 0],
        key=lambda p: abs(p[0] - center) + abs(p[1] - center),
    )
    return candidates[0] if candidates else None
