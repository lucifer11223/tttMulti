import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const anime = [
    "GoldenTime",
    "OnePiece",
    "Naruto",
    "Bleach",
    "DeathNote",
    "DemonSlayer",
    "JJK",
    "AOT",
];

function generateRoomId() {
    return `${anime[Math.floor(Math.random() * anime.length)]}-gojo-${Date.now()}`;
}

function getPlayerId() {
    let id = localStorage.getItem("playerId");
    if (!id) {
        id = `player-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem("playerId", id);
    }
    return id;
}

export default function Home() {
    const navigate = useNavigate();
    const [roomId, setRoomId] = useState("");
    const [playerId, setPlayerId] = useState("");

    useEffect(() => {
        setPlayerId(getPlayerId());
    }, []);

    function createRoom() {
        const newRoomId = generateRoomId();
        navigate(`/game/${newRoomId}`);
    }

    function joinRoom() {
        if (!roomId.trim()) return;
        navigate(`/game/${roomId}`);
    }

    return (
        <main className="relative flex min-h-screen items-center justify-center bg-black overflow-hidden">

            {/* Background glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#00ff8855,transparent_40%)]" />

            <div className="relative w-full max-w-md rounded-xl border border-green-500/30 bg-zinc-900/90 p-8 shadow-[0_0_40px_#00ff8855] backdrop-blur">

                {/* Header */}
                <div className="text-center space-y-1 mb-8">
                    <h1 className="text-3xl font-bold tracking-widest text-green-400 font-mono drop-shadow-[0_0_10px_#00ff88]">
                        &gt; TIC-TAC-TOE
                    </h1>
                    <p className="text-xs uppercase tracking-wider text-zinc-500">
                        realtime multiplayer terminal
                    </p>
                </div>

                {/* Player ID */}
                <div className="mb-6">
                    <label className="text-xs text-zinc-400 mb-1 block">
                        PLAYER ID
                    </label>
                    <div className="rounded border border-green-500/20 bg-black px-3 py-2 font-mono text-sm text-green-300 shadow-inner">
                        {playerId}
                    </div>
                </div>

                {/* Join Room */}
                <div className="space-y-3 mb-6">
                    <label className="text-xs text-zinc-400 block">
                        JOIN ROOM
                    </label>

                    <input
                        value={roomId}
                        onChange={(e) => setRoomId(e.target.value)}
                        placeholder="anime-gojo-xxxxx"
                        className="w-full rounded border border-zinc-700 bg-black px-3 py-2 text-sm text-green-200 font-mono placeholder-zinc-600 focus:outline-none focus:border-green-400 focus:ring-1 focus:ring-green-500"
                    />

                    <button
                        onClick={joinRoom}
                        disabled={!roomId.trim()}
                        className="w-full rounded border border-green-500/40 bg-green-500/10 py-2 text-sm font-bold text-green-300 hover:bg-green-500 hover:text-black transition disabled:opacity-30"
                    >
                        CONNECT
                    </button>
                </div>

                {/* Create Room */}
                <button
                    onClick={createRoom}
                    className="w-full rounded bg-green-500 py-3 text-sm font-bold text-black hover:shadow-[0_0_20px_#00ff88] transition"
                >
                    CREATE SECURE ROOM
                </button>

                {/* Footer */}
                <p className="mt-6 text-center text-xs text-zinc-600 font-mono">
                    &gt; waiting for connection...
                </p>
            </div>
        </main>

    );
}
