import { getRandomWords } from "./words.js";

const ROUNDS = 3;
const WORDS_PER_ROUND = 3;
const DRAW_TIME = 80; // seconds per word

export function createGameState() {
  return {
    phase: "waiting", // waiting | word_selection | drawing | round_end | game_over
    players: {},      // { socketId: { nickname, score, isReady } }
    round: 0,
    wordIndex: 0,
    currentDrawer: null,
    currentWord: null,
    wordChoices: [],
    roundWords: [],   // words drawn this round
    timer: null,
    timeLeft: DRAW_TIME,
    guessedCorrectly: [],
    drawHistory: [],  // canvas strokes for reconnect
    chat: [],
  };
}

export function getGameConfig() {
  return { ROUNDS, WORDS_PER_ROUND, DRAW_TIME };
}

export function pickNextDrawer(state) {
  const playerIds = Object.keys(state.players);
  if (playerIds.length < 2) return null;
  if (!state.currentDrawer) return playerIds[0];
  const idx = playerIds.indexOf(state.currentDrawer);
  return playerIds[(idx + 1) % playerIds.length];
}

export function generateWordChoices() {
  return getRandomWords(3);
}

export function sanitizeStateForPlayer(state, socketId) {
  const isDrawer = state.currentDrawer === socketId;
  return {
    phase: state.phase,
    players: state.players,
    round: state.round,
    wordIndex: state.wordIndex,
    currentDrawer: state.currentDrawer,
    currentWord: isDrawer || state.phase === "round_end" || state.phase === "game_over"
      ? state.currentWord
      : state.currentWord
        ? "_".repeat(state.currentWord.length)
        : null,
    wordLength: state.currentWord ? state.currentWord.length : null,
    wordChoices: isDrawer && state.phase === "word_selection" ? state.wordChoices : [],
    timeLeft: state.timeLeft,
    guessedCorrectly: state.guessedCorrectly,
    drawHistory: state.drawHistory,
  };
}
