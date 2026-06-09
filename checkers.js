let players, board, turn, from_square;
let undo_array = [];
let AI = 7;

function bulid_board() {
    document.querySelector(".homepage").style.display = "none";
    document.querySelector(".board").style.display = "flex";
    

    board = [                             // 0=סטטי
        [0, 1, 0, 1, 0, 1, 0, 1],         // 1 = חייל שחור
        [1, 0, 1, 0, 1, 0, 1, 0],         // 2 = חייל אדום
        [0, 1, 0, 1, 0, 1, 0, 1],         // 3 = מלך שחור
        [0, 0, 0, 0, 0, 0, 0, 0],         // 4 = מלך אדום
        [0, 0, 0, 0, 0, 0, 0, 0],
        [2, 0, 2, 0, 2, 0, 2, 0],
        [0, 2, 0, 2, 0, 2, 0, 2],
        [2, 0, 2, 0, 2, 0, 2, 0]
    ];
    turn = 2;

    let board_html = "";


    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {                                                                                      
            board_html += `<span class="${(row * 7 + column) % 2 == 0 ? "white" : "brown"}-square" id="${row}${column}" onclick="click_square(this)">${board[row][column] ? `<img src="pieces/${board[row][column]}.png">` : ""}</span>`
        }
    }
    

    document.querySelector(".board").innerHTML = board_html;
}
function remove_overlays() {
    for (const overlay_type of ["highlight", "possible-move"]) {
        for (const overlay of document.querySelectorAll(`.${overlay_type}-overlay`)) {
            overlay.remove()
        }
    }
}

function click_square(square) {
    if (board[Math.floor(square.id / 10)][square.id % 10] && board[Math.floor(square.id / 10)][square.id % 10] % 2 == turn % 2) {
        add_option(square);
    } else {
        go_to(square);
    }
}

function add_option(square) {
    remove_overlays();

    from_square = square;

    square.insertAdjacentHTML("afterbegin", "<span class='highlight-overlay'></span>");
    for (const move of possible_moves(Math.floor(square.id / 10), square.id % 10)) {
        document.getElementById(`${move.row}${move.column}`).insertAdjacentHTML("beforeend", `<span class="possible-move-overlay"></span>`);
    }
}

function go_to(square) {
    if (square.querySelector(".possible-move-overlay")) {
        const move = {
            from: { row: Math.floor(from_square.id / 10), column: from_square.id % 10 },
            to: { row: Math.floor(square.id / 10), column: square.id % 10 }
        };

        apply_move(move);
        render_board(move);
        


        if (players == 1) setTimeout(() => play_AI_move(), 100);
    } else {
        remove_overlays();
    }
}

function apply_move(move) {
    undo_array.push({
        move,
        moved_piece: board[move.from.row][move.from.column],
        captures_piece: board[move.to.row + (move.from.row - move.to.row > 0 ? 1 : -1)][move.to.column + (move.from.column - move.to.column > 0 ? 1 : -1)],
        turn
    });

    board[move.to.row][move.to.column] = board[move.from.row][move.from.column];
    board[move.from.row][move.from.column] = 0;

    board[move.to.row + (move.from.row - move.to.row > 0 ? 1 : -1)][move.to.column + (move.from.column - move.to.column > 0 ? 1 : -1)] = 0;

    if (board[move.to.row][move.to.column] < 3 && move.to.row % 7 == 0) board[move.to.row][move.to.column] = 2 + board[move.to.row][move.to.column];

    turn = turn == 2 ? 1 : 2;
}

function undo_move() {
    const undo = undo_array.pop();

    board[undo.move.to.row][undo.move.to.column] = 0;
    board[undo.move.from.row][undo.move.from.column] = undo.moved_piece;

    board[undo.move.to.row + (undo.move.from.row - undo.move.to.row > 0 ? 1 : -1)][undo.move.to.column + (undo.move.from.column - undo.move.to.column > 0 ? 1 : -1)] = undo.captures_piece;

    turn = undo.turn;
}

function render_board(move) {
    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            document.getElementById(`${row}${column}`).innerHTML = board[row][column] ? `<img src="pieces/${board[row][column]}.png" />` : "";
        }
    }

    document.getElementById(`${move.from.row}${move.from.column}`).innerHTML = "<span class='previous-move-highlight-overlay'></span>";
    document.getElementById(`${move.to.row}${move.to.column}`).insertAdjacentHTML("afterbegin", "<span class='previous-move-highlight-overlay'></span>");

    const game_over = is_game_over();
    if (game_over != -1) show_winner(game_over);
}

function in_bounds(row, column) {
    return row < 8 && row > -1 && column < 8 && column > -1;
}

function possible_moves(row, column) {
    const moves = [];

    if (board[row][column] < 3) {
        const direction = board[row][column] % 2 == 0 ? -1 : 1;

        for (const c of [-1, 1]) {
            if (in_bounds(row + direction, column + c) && !board[row + direction][column + c])
                moves.push({ row: row + direction, column: column + c });
            else if (in_bounds(row + direction * 2, column + c * 2) && board[row + direction][column + c] && board[row][column] % 2 != board[row + direction][column + c] % 2 && !board[row + direction * 2][column + c * 2]) {
                moves.push({ row: row + direction * 2, column: column + c * 2 });
            }
        }
    } else {
        for (const [v_direction, h_direction] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) {
            let direction_row = row + v_direction;
            let direction_column = column + h_direction;

            while (in_bounds(direction_row, direction_column)) {

                if (board[direction_row][direction_column]) break;

                moves.push({ row: direction_row, column: direction_column });
                direction_row += v_direction;
                direction_column += h_direction;
            }

            if (in_bounds(direction_row + v_direction, direction_column + h_direction) && board[direction_row][direction_column] % 2 != board[row][column] % 2 && !board[direction_row + v_direction][direction_column + h_direction]) {
                moves.push({ row: direction_row + v_direction, column: direction_column + h_direction });
            }
        }
    }

    return moves;
}

function is_game_over() {
    let red_count = 0;
    let black_count = 0;
    let is_moves = false;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c]) {
                if (board[r][c] % 2 == turn % 2 && possible_moves(r, c).length) is_moves = true;

                if (board[r][c] % 2 == 0) {
                    red_count++;
                    if (red_count > 1 && black_count && is_moves) return -1;
                } else {
                    black_count++;
                    if (black_count > 1 && red_count && is_moves) return -1;
                }
            }
        }
    }
    if (red_count + black_count < 12 && AI != 5) {
            AI = 5;
    }

    if (!is_moves) return turn == 2 ? 1 : 2;
    if (red_count == 0) return 1; // שחור ניצח
    if (black_count == 0) return 2; // אדום ניצח
    if (red_count == 1 && black_count == 1)
        return 0;//תיקו

    return -1;
}

function show_winner(player) {
    if (player == 0) {
        document.getElementById("winner-text").innerHTML = "Draw!";
    } else {
        document.getElementById("winner-text").innerHTML = player == 2 ? "Red Won!" : "Black Won!";
    }

    document.getElementById("win-popup").style.display = "flex";

}

function evaluate_board() {
    let score = 0;

    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {

            let piece = board[r][c];
            if (!piece) continue;

            let value = (piece < 3 ? 1 : 2); 

            if (piece < 3) {
                if (piece % 2 == 0)
                    value += (7 - r) * 0.1;
                else
                    value += r * 0.1;
            }

            if (r >= 2 && r <= 5 && c >= 2 && c <= 5) {
                value += 0.2;
            }

            if (c == 0 || c == 7) {
                value += 0.1;
            }

            score += (piece % 2 == turn % 2 ? value : -value);
        }
    }
    return score;
}

function play_AI_move() {
    document.querySelector(".board").style.pointerEvents = "none";

    let best_move;
    let best_move_score = -Infinity;

    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            if (board[row][column] && board[row][column] % 2 == turn % 2) {
                for (const move of possible_moves(row, column)) {
                    const full_move = {
                        from: { row, column },
                        to: { row: move.row, column: move.column }
                    };

                    apply_move(full_move);
                    const score = minimax(AI - 1);
                    undo_move();

                    if (score > best_move_score) {
                        best_move_score = score;
                        best_move = full_move;
                    }
                }
            }
        }
    }

    apply_move(best_move);
    render_board(best_move);

    document.querySelector(".board").style.pointerEvents = "";
}

function minimax(depth) {
    if (depth == 0) return (turn % 2 != 0 ? 1 : -1) * evaluate_board();

    const game_over = is_game_over();

    if (game_over == 0) {
        return -500 - depth;
    } else if (game_over == 1) {
        return 1000 + depth;
    } else if (game_over == 2) {
        return -1000 - depth;
    }

    let best_move_score = (turn % 2 != 0 ? 1 : -1) * -Infinity;

    for (let row = 0; row < 8; row++) {
        for (let column = 0; column < 8; column++) {
            if (board[row][column] && board[row][column] % 2 == turn % 2) {
                for (const move of possible_moves(row, column)) {
                    apply_move({
                        from: { row, column },
                        to: { row: move.row, column: move.column }
                    });
                    const score = minimax(depth - 1);
                    undo_move();

                    if (turn % 2 != 0) {
                        if (score > best_move_score) best_move_score = score;
                    } else {
                        if (score < best_move_score) best_move_score = score;
                    }
                }
            }
        }
    }

    return best_move_score;
}

