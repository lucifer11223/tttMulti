const rooms = {}; // { roomId: { board: [], turn: "X", players: { socketId: symbol } } }

export function handleSocket(socket, io) {
    socket.on("join-room", ({ roomId }) => {
        if (!rooms[roomId]) {
            rooms[roomId] = { board: Array(9).fill(null), turn: "X", players: {} };
        }

        const room = rooms[roomId];
        if (Object.keys(room.players).length >= 2) {
            socket.emit("roomFull");
            return;
        }

        const symbols = Object.values(room.players);
        let playerSymbol = symbols.includes("X") ? "O" : "X";

        room.players[socket.id] = playerSymbol;
        socket.join(roomId);

        socket.emit("player-symbol", playerSymbol);

        // Start game when two players
        if (Object.keys(room.players).length === 2) {
            io.to(roomId).emit("update-board", { board: room.board, turn: room.turn });
        }
    });

    socket.on("make-move", ({ roomId, index }) => {
        const room = rooms[roomId];
        if (!room) return;

        const symbol = room.players[socket.id];
        if (room.board[index] || room.turn !== symbol) return;

        room.board[index] = symbol;
        room.turn = symbol === "X" ? "O" : "X";

        io.to(roomId).emit("update-board", { board: room.board, turn: room.turn });

        const winner = checkWinner(room.board);
        if (winner) io.to(roomId).emit("game-over", winner);
    });

    socket.on("restart-game", ({ roomId }) => {
        const room = rooms[roomId];
        if (!room) return;
        room.board = Array(9).fill(null);
        room.turn = "X";
        io.to(roomId).emit("update-board", { board: room.board, turn: room.turn });
    });

    socket.on("leave-room", ({ roomId }) => {
        const room = io.sockets.adapter.rooms.get(roomId);
        if (room) {
            room.forEach((socketId) => {
                io.sockets.sockets.get(socketId).leave(roomId);
            });
        }
        console.log(`Room ${roomId} cleared`);
    });

    socket.on("disconnect", () => {
        for (const roomId in rooms) {
            delete rooms[roomId].players[socket.id];
            if (Object.keys(rooms[roomId].players).length === 0) delete rooms[roomId];
        }
    });
}

// Check winner
function checkWinner(board) {
    const combos = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
        [0, 4, 8], [2, 4, 6]          // diagonals
    ];

    for (let [a, b, c] of combos) {
        if (board[a] && board[a] === board[b] && board[b] === board[c]) return board[a];
    }

    return board.every(cell => cell) ? "Draw" : null;
}
