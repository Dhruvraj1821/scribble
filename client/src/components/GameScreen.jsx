import { useEffect, useRef, useState } from "react";
import { useCanvas } from "../hooks/useCanvas.js";
import Toolbar from "./Toolbar.jsx";
import Chat from "./Chat.jsx";
import Scoreboard from "./Scoreboard.jsx";
import WordSelection from "./WordSelection.jsx";
import "./GameScreen.css";

export default function GameScreen({ state, socket, myId, messages, timeLeft }) {
  const isDrawer = state.currentDrawer === myId;
  const drawerName = state.players[state.currentDrawer]?.nickname || "";
  const alreadyGuessed = state.guessedCorrectly?.includes(myId);

  const { canvasRef, setTool, clearCanvas } = useCanvas({
    socket,
    isDrawer,
    drawHistory: state.drawHistory,
  });

  const showWordSelection = state.phase === "word_selection";
  const showRoundEnd = state.phase === "round_end";

  const timerPct = (timeLeft / 80) * 100;
  const timerColor =
    timeLeft > 40 ? "var(--secondary)" : timeLeft > 15 ? "var(--accent)" : "var(--primary)";

  const wordDisplay = state.currentWord
    ? state.currentWord.split("").map((ch, i) =>
        ch === " " ? (
          <span key={i} className="word-space" />
        ) : (
          <span key={i} className="word-letter">{ch}</span>
        )
      )
    : null;

  return (
    <div className="game-screen">
      {/* ── Top Bar ─────────────────────────────── */}
      <div className="top-bar">
        <div className="top-left">
          <span className="logo-small">✏️ Scribble</span>
        </div>

        <div className="word-area">
          {state.phase === "drawing" || state.phase === "round_end" ? (
            <>
              {isDrawer || state.phase === "round_end" ? (
                <div className="word-revealed">{wordDisplay}</div>
              ) : alreadyGuessed ? (
                <div className="word-revealed guessed">{wordDisplay}</div>
              ) : (
                <div className="word-blanks">
                  {state.currentWord?.split("").map((ch, i) =>
                    ch === " " ? (
                      <span key={i} className="blank-space" />
                    ) : (
                      <span key={i} className="blank" />
                    )
                  )}
                  <span className="word-len">({state.wordLength} letters)</span>
                </div>
              )}
            </>
          ) : (
            <span className="drawer-hint">
              {isDrawer ? "Choose your word!" : `${drawerName} is choosing…`}
            </span>
          )}
        </div>

        <div className="top-right">
          <div className="timer-wrap">
            <div
              className="timer-ring"
              style={{
                background: `conic-gradient(${timerColor} ${timerPct}%, var(--border) 0%)`,
              }}
            >
              <div className="timer-inner">
                <span className="timer-num" style={{ color: timerColor }}>
                  {timeLeft}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main Area ────────────────────────────── */}
      <div className="main-area">
        {/* Canvas column */}
        <div className="canvas-col">
          {isDrawer && state.phase === "drawing" && (
            <Toolbar setTool={setTool} clearCanvas={clearCanvas} />
          )}
          <div className="canvas-wrap">
            <canvas
              ref={canvasRef}
              width={800}
              height={520}
              className={`game-canvas ${isDrawer && state.phase === "drawing" ? "can-draw" : ""}`}
            />
            {showWordSelection && (
              <WordSelection state={state} socket={socket} myId={myId} />
            )}
            {showRoundEnd && (
              <div className="round-end-overlay">
                <div className="round-end-card">
                  <div className="round-end-icon">
                    {state.guessedCorrectly.length > 0 ? "🎉" : "😅"}
                  </div>
                  <p className="round-end-word">
                    The word was: <strong>{state.currentWord}</strong>
                  </p>
                  <p className="round-end-sub">Next word coming up…</p>
                </div>
              </div>
            )}
          </div>

          {isDrawer && state.phase === "drawing" && (
            <p className="drawer-label">🖊 You are drawing!</p>
          )}
          {!isDrawer && state.phase === "drawing" && !alreadyGuessed && (
            <p className="guesser-label">💭 Guess the word in the chat!</p>
          )}
          {!isDrawer && alreadyGuessed && state.phase === "drawing" && (
            <p className="guessed-label">✅ You got it! Waiting for others…</p>
          )}
        </div>

        {/* Side column */}
        <div className="side-col">
          <Scoreboard state={state} myId={myId} />
          <Chat socket={socket} myId={myId} state={state} messages={messages} />
        </div>
      </div>
    </div>
  );
}
