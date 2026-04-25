import { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";
import Lobby from "./components/Lobby.jsx";
import GameScreen from "./components/GameScreen.jsx";
import GameOver from "./components/GameOver.jsx";

const SOCKET_URL =
  import.meta.env.MODE === "development"
    ? "http://localhost:3001"
    : window.location.origin;

export default function App() {
  const socketRef = useRef(null);
  const [myId, setMyId] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [messages, setMessages] = useState([]);
  const [timeLeft, setTimeLeft] = useState(80);
  const [error, setError] = useState("");

  useEffect(() => {
    const socket = io(SOCKET_URL);
    socketRef.current = socket;

    socket.on("connect", () => setMyId(socket.id));
    socket.on("state", (s) => setGameState(s));
    socket.on("chat", (msg) => setMessages((prev) => [...prev.slice(-100), msg]));
    socket.on("timer", (t) => setTimeLeft(t));
    socket.on("error", (msg) => setError(msg));
    socket.on("disconnect", () => setMyId(null));

    return () => socket.disconnect();
  }, []);

  if (error) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center",
        justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <span style={{ fontSize: 48 }}>🚫</span>
        <h2 style={{ fontFamily: "var(--font-display)", color: "var(--primary)", fontSize: 28 }}>
          {error}
        </h2>
        <p style={{ color: "#888", fontWeight: 600 }}>The game already has 2 players.</p>
      </div>
    );
  }

  if (!myId) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center",
        justifyContent: "center", flexDirection: "column", gap: 12 }}>
        <span style={{ fontSize: 44 }}>✏️</span>
        <p style={{ fontFamily: "var(--font-display)", fontSize: 22, color: "var(--primary)" }}>
          Connecting…
        </p>
      </div>
    );
  }

  const phase = gameState?.phase;

  if (phase === "game_over") {
    return <GameOver state={gameState} socket={socketRef.current} myId={myId} />;
  }

  if (!gameState || phase === "waiting" || phase === "lobby" || !gameState.players?.[myId]) {
    return <Lobby state={gameState} socket={socketRef.current} myId={myId} />;
  }

  return (
    <GameScreen
      state={gameState}
      socket={socketRef.current}
      myId={myId}
      messages={messages}
      timeLeft={timeLeft}
    />
  );
}