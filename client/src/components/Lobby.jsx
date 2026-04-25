import { useState } from "react";
import "./Lobby.css";

export default function Lobby({ state, socket, myId }) {
  const [nickname, setNickname] = useState("");
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState("");

  const players = Object.values(state?.players || {});
  const playerIds = Object.keys(state?.players || {});
  const isHost = playerIds[0] === myId;
  const canStart = players.length === 2 && isHost;

  const handleJoin = (e) => {
    e.preventDefault();
    const name = nickname.trim();
    if (!name) { setError("Enter a nickname!"); return; }
    if (name.length > 20) { setError("Max 20 characters"); return; }
    socket.emit("join", { nickname: name });
    setJoined(true);
  };

  const handleStart = () => {
    socket.emit("start_game");
  };

  if (!joined || !state?.players?.[myId]) {
    return (
      <div className="lobby-screen">
        <div className="lobby-card">
          <div className="lobby-logo">
            <span className="logo-icon">✏️</span>
            <h1 className="logo-text">Scribble</h1>
            <p className="logo-sub">Draw. Guess. Win.</p>
          </div>
          <form onSubmit={handleJoin} className="join-form">
            <label className="input-label">Your nickname</label>
            <input
              className="nickname-input"
              type="text"
              placeholder="e.g. ArtMaster99"
              value={nickname}
              onChange={(e) => { setNickname(e.target.value); setError(""); }}
              maxLength={20}
              autoFocus
            />
            {error && <p className="input-error">{error}</p>}
            <button type="submit" className="btn-primary">
              Join Game →
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="lobby-screen">
      <div className="lobby-card waiting-card">
        <div className="lobby-logo">
          <span className="logo-icon">✏️</span>
          <h1 className="logo-text">Scribble</h1>
        </div>

        <div className="game-info-badges">
          <div className="badge">🎨 3 Rounds</div>
          <div className="badge">📝 3 Words/Round</div>
          <div className="badge">⏱ 80s/Word</div>
        </div>

        <div className="players-section">
          <h3 className="section-title">Players ({players.length}/2)</h3>
          <div className="player-list">
            {players.map((p, i) => (
              <div key={i} className={`player-badge ${playerIds[i] === myId ? "is-you" : ""}`}>
                <span className="player-avatar">{p.nickname[0].toUpperCase()}</span>
                <span className="player-name">{p.nickname}</span>
                {playerIds[i] === myId && <span className="you-tag">you</span>}
                {i === 0 && <span className="host-tag">host</span>}
              </div>
            ))}
            {players.length < 2 && (
              <div className="player-badge waiting">
                <span className="player-avatar pulse">?</span>
                <span className="player-name waiting-text">Waiting for player…</span>
              </div>
            )}
          </div>
        </div>

        {isHost ? (
          <button
            className={`btn-primary ${!canStart ? "btn-disabled" : ""}`}
            onClick={handleStart}
            disabled={!canStart}
          >
            {canStart ? "Start Game! 🚀" : "Waiting for 2nd player…"}
          </button>
        ) : (
          <p className="waiting-msg">Waiting for the host to start…</p>
        )}
      </div>
    </div>
  );
}
