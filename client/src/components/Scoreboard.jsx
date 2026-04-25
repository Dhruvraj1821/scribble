import "./Scoreboard.css";

export default function Scoreboard({ state, myId }) {
  const players = Object.entries(state.players || {});
  const ROUNDS = 3;
  const WORDS_PER_ROUND = 3;

  const totalWords = ROUNDS * WORDS_PER_ROUND * players.length;
  const doneWords = state.round * WORDS_PER_ROUND + state.wordIndex;
  const progress = totalWords > 0 ? (doneWords / totalWords) * 100 : 0;

  return (
    <div className="scoreboard">
      <div className="score-header">
        <span className="score-title">Scores</span>
        <span className="round-info">R{Math.min(state.round + 1, ROUNDS)}/{ROUNDS}</span>
      </div>
      <div className="score-list">
        {players
          .sort((a, b) => b[1].score - a[1].score)
          .map(([id, player]) => (
            <div key={id} className={`score-row ${id === myId ? "is-me" : ""}`}>
              <span className="score-avatar">{player.nickname[0].toUpperCase()}</span>
              <span className="score-name">
                {player.nickname}
                {id === myId && <span className="you-dot"> (you)</span>}
              </span>
              <span className="score-value">{player.score}</span>
            </div>
          ))}
      </div>
      <div className="progress-bar-wrap">
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
