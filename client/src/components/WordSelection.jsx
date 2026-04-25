import "./WordSelection.css";

export default function WordSelection({ state, socket, myId }) {
  const isDrawer = state.currentDrawer === myId;
  const drawerName = state.players[state.currentDrawer]?.nickname || "Someone";

  const choose = (word) => {
    socket.emit("choose_word", { word });
  };

  return (
    <div className="word-overlay">
      <div className="word-card">
        {isDrawer ? (
          <>
            <p className="word-prompt">Choose a word to draw:</p>
            <div className="word-choices">
              {state.wordChoices.map((w) => (
                <button key={w} className="word-btn" onClick={() => choose(w)}>
                  {w}
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="waiting-icon">🎨</div>
            <p className="word-prompt">
              <strong>{drawerName}</strong> is choosing a word…
            </p>
            <div className="dots">
              <span /><span /><span />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
