import "./GameOver.css";

export default function GameOver({ state, socket, myId }) {
  const players = Object.entries(state.players || {}).sort(
    (a, b) => b[1].score - a[1].score
  );

  const winner = players[0];
  const isWinner = winner?.[0] === myId;
  const tied = players.length > 1 && players[0][1].score === players[1][1].score;

  const playAgain = () => socket.emit("play_again");

  return (
    <div className="gameover-screen">
      <div className="gameover-card">
        <div className="gameover-trophy">
          {tied ? "🤝" : isWinner ? "🏆" : "🥈"}
        </div>
        <h2 className="gameover-title">
          {tied ? "It's a tie!" : isWinner ? "You won!" : `${winner?.[1].nickname} wins!`}
        </h2>
        <p className="gameover-sub">Game Over</p>

        <div className="final-scores">
          {players.map(([id, player], i) => (
            <div key={id} className={`final-score-row ${id === myId ? "is-me" : ""} rank-${i + 1}`}>
              <span className="rank-medal">{i === 0 ? "🥇" : "🥈"}</span>
              <span className="fs-avatar">{player.nickname[0].toUpperCase()}</span>
              <span className="fs-name">
                {player.nickname}
                {id === myId && <span className="you-tag"> (you)</span>}
              </span>
              <span className="fs-score">{player.score} pts</span>
            </div>
          ))}
        </div>

        <button className="btn-play-again" onClick={playAgain}>
          Play Again 🎨
        </button>
      </div>
    </div>
  );
}
