import { useState, useEffect, useRef } from "react";
import "./Chat.css";

export default function Chat({ socket, myId, state, messages }) {
  const [input, setInput] = useState("");
  const bottomRef = useRef(null);

  const isDrawer = state.currentDrawer === myId;
  const alreadyGuessed = state.guessedCorrectly?.includes(myId);
  const canGuess = !isDrawer && state.phase === "drawing" && !alreadyGuessed;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    socket.emit("guess", { text });
    setInput("");
  };

  return (
    <div className="chat-panel">
      <div className="chat-header">
        <span>💬 Chat / Guesses</span>
      </div>
      <div className="chat-messages">
        {messages.map((msg, i) => (
          <div key={i} className={`chat-msg chat-msg--${msg.type}`}>
            {msg.type === "system" || msg.type === "correct" ? (
              <span>{msg.text}</span>
            ) : (
              <>
                <span className="msg-nick">{msg.nickname}:</span>
                <span className="msg-text">{msg.text}</span>
              </>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <form className="chat-input-row" onSubmit={send}>
        <input
          className="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={
            isDrawer
              ? "You're drawing…"
              : alreadyGuessed
              ? "You guessed it! 🎉"
              : "Type your guess…"
          }
          disabled={!canGuess}
          autoComplete="off"
        />
        <button className="chat-send" type="submit" disabled={!canGuess}>
          ↵
        </button>
      </form>
    </div>
  );
}
