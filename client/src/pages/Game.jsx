import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Board from "../components/Board";
import { socket } from "../lib/socket.js";

export default function Game() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [symbol, setSymbol] = useState("");
    const [opponent, setOpponent] = useState(null);

    const [board, setBoard] = useState(Array(9).fill(null));
    const [playerSymbol, setPlayerSymbol] = useState(""); // "X" or "O"
    const [turn, setTurn] = useState("X");
    const [winner, setWinner] = useState(null);

    const leaveRoom = () => {
        if (socket && roomId) {
            socket.emit("leave-room", { roomId });
        }
        navigate("/");
    };

    useEffect(() => {
        socket.emit("join-room", { roomId });

        socket.on("player-symbol", (symbol) => {
            setPlayerSymbol(symbol);
        });

        socket.on("update-board", ({ board, turn }) => {
            setBoard(board);
            setTurn(turn);
        });

        socket.on("game-over", (winner) => {
            setWinner(winner);
        });

        socket.on("error-message", (msg) => {
            alert(msg);
            navigate("/");
        });

        socket.on("roomData", ({ players }) => {
            const me = players.find(p => p.id === socket.id);
            const opp = players.find(p => p.id !== socket.id);
            setSymbol(me.symbol);
            setOpponent(opp);
        });

        socket.on("roomFull", () => {
            alert("Room is full! Please try another room.");
            navigate("/"); // optionally redirect to home
        });

        return () => {
            socket.off("roomData");
            socket.off("roomFull");
            socket.off("player-symbol");
            socket.off("update-board");
            socket.off("game-over");
            socket.off("error-message");
        };
    }, [roomId]);

    function handleMove(index) {
        if (board[index] || turn !== playerSymbol || winner) return;
        socket.emit("make-move", { roomId, index });
    }

    function restart() {
        socket.emit("restart-game", { roomId });
        setWinner(null);
    }

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-zinc-900 p-4">
            <div className="text-center mb-4">
                <h1 className="text-green-500 text-2xl mb-2">Room: {roomId}</h1>

                <button
                    onClick={() => {
                        if (roomId) {
                            navigator.clipboard.writeText(roomId);
                        }
                    }}
                    className="bg-zinc-700 font-mono text-white px-4 py-2 border border-zinc-100 hover:bg-zinc-500 transition"
                >
                    COPY ROOM ID
                </button>
            </div>

            <p className="text-zinc-400 mb-4">
                You are: {playerSymbol} | Turn: {turn}
            </p>
            <Board board={board} handleMove={handleMove} />
            <button
                onClick={leaveRoom}
                className=" w-35 px-4 py-2 border text-green-300 border-green-400 rounded hover:bg-green-400 hover:text-black"
            >
                DESTROY ROOM
            </button>
            {winner && (
                <div className="flex flex-col justify-center mt-4 text-green-300 text-lg">
                    {winner === "Draw" ? "It's a Draw!" : `Winner: ${winner}`}
                    <button
                        className="mt-4 w-35 px-4 py-2 border border-green-400 rounded hover:bg-green-400 hover:text-black"
                        onClick={restart}
                    >
                        Restart
                    </button>
                </div>
            )}
        </div>
    );
}
