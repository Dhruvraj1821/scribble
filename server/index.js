import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import {
  createGameState,
  getGameConfig,
  pickNextDrawer,
  generateWordChoices,
  sanitizeStateForPlayer,
} from "./gameState.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const PORT = process.env.PORT || 3001;
const IS_PROD = process.env.NODE_ENV === "production";

const io = new Server(httpServer, {
  cors: {
    origin: IS_PROD ? false : CLIENT_ORIGIN,
    methods: ["GET", "POST"],
  },
});

app.use(cors({ origin: IS_PROD ? false : CLIENT_ORIGIN }));
app.use(express.json());

// Serve built React app in production
if (IS_PROD) {
  const clientBuild = path.join(__dirname, "../client/dist");
  app.use(express.static(clientBuild));
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientBuild, "index.html"));
  });
}

const { ROUNDS, WORDS_PER_ROUND, DRAW_TIME } = getGameConfig();

let state = createGameState();
let timerInterval = null;

// ─── Helpers ─────────────────────────────────────────────────────────────────

function emitStateToAll() {
  for (const [socketId] of Object.entries(state.players)) {
    const socket = io.sockets.sockets.get(socketId);
    if (socket) socket.emit("state", sanitizeStateForPlayer(state, socketId));
  }
}

function emitStateToSocket(socket) {
  socket.emit("state", sanitizeStateForPlayer(state, socket.id));
}

function clearTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function startDrawTimer() {
  clearTimer();
  state.timeLeft = DRAW_TIME;
  emitStateToAll();

  timerInterval = setInterval(() => {
    state.timeLeft--;
    io.emit("timer", state.timeLeft);

    if (state.timeLeft <= 0) {
      clearTimer();
      handleWordEnd(false);
    }
  }, 1000);
}

function broadcastChat(message) {
  io.emit("chat", message);
}

// ─── Game Flow ────────────────────────────────────────────────────────────────

function startWordSelection() {
  state.phase = "word_selection";
  state.wordChoices = generateWordChoices();
  state.currentWord = null;
  state.guessedCorrectly = [];
  state.drawHistory = [];
  emitStateToAll();

  // Auto-pick if drawer doesn't choose in 15s
  state._wordSelectionTimeout = setTimeout(() => {
    if (state.phase === "word_selection") {
      handleWordChosen(state.wordChoices[0]);
    }
  }, 15000);
}

function handleWordChosen(word) {
  clearTimeout(state._wordSelectionTimeout);
  state.currentWord = word;
  state.phase = "drawing";
  state.drawHistory = [];
  emitStateToAll();
  startDrawTimer();
}

function handleWordEnd(guessedByAll) {
  clearTimer();
  state.phase = "round_end";

  // Points: drawer gets 10 per guesser who got it
  if (state.guessedCorrectly.length > 0 && state.currentDrawer) {
    state.players[state.currentDrawer].score += state.guessedCorrectly.length * 10;
  }

  emitStateToAll();

  // Move to next word or round after 4s
  setTimeout(() => {
    advanceGame();
  }, 4000);
}

function advanceGame() {
  state.wordIndex++;

  if (state.wordIndex >= WORDS_PER_ROUND) {
    // Switch drawer and start new round
    state.round++;
    state.wordIndex = 0;

    if (state.round >= ROUNDS * Object.keys(state.players).length) {
      // Game over
      state.phase = "game_over";
      emitStateToAll();
      return;
    }
  }

  state.currentDrawer = pickNextDrawer(state);
  startWordSelection();
}

function resetGame() {
  clearTimer();
  const players = {};
  for (const [id, p] of Object.entries(state.players)) {
    players[id] = { ...p, score: 0 };
  }
  state = createGameState();
  state.players = players;
  state.phase = "lobby";
  emitStateToAll();
}

// ─── Socket Handlers ──────────────────────────────────────────────────────────

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  const playerCount = Object.keys(state.players).length;

  if (playerCount >= 2) {
    socket.emit("error", "Game is full (2 players max).");
    socket.disconnect();
    return;
  }

  // ── Join ──────────────────────────────────────────────────────────────────
  socket.on("join", ({ nickname }) => {
    if (!nickname || typeof nickname !== "string") return;
    nickname = nickname.trim().slice(0, 20);
    if (!nickname) return;

    state.players[socket.id] = { nickname, score: 0 };
    console.log(`${nickname} joined`);

    if (state.phase === "waiting" && Object.keys(state.players).length === 1) {
      state.phase = "lobby";
    }

    io.emit("chat", {
      type: "system",
      text: `${nickname} joined the game!`,
    });

    emitStateToAll();
  });

  // ── Start Game ────────────────────────────────────────────────────────────
  socket.on("start_game", () => {
    const players = Object.keys(state.players);
    if (players.length < 2) return;
    if (state.phase !== "lobby") return;

    // First player (host) starts
    if (socket.id !== players[0]) return;

    state.round = 0;
    state.wordIndex = 0;
    state.currentDrawer = players[0];
    for (const id of players) state.players[id].score = 0;

    io.emit("chat", { type: "system", text: "Game started! Let's draw! 🎨" });
    startWordSelection();
  });

  // ── Word Chosen ───────────────────────────────────────────────────────────
  socket.on("choose_word", ({ word }) => {
    if (state.phase !== "word_selection") return;
    if (socket.id !== state.currentDrawer) return;
    if (!state.wordChoices.includes(word)) return;
    handleWordChosen(word);
  });

  // ── Drawing ───────────────────────────────────────────────────────────────
  socket.on("draw", (data) => {
    if (state.phase !== "drawing") return;
    if (socket.id !== state.currentDrawer) return;
    state.drawHistory.push(data);
    socket.broadcast.emit("draw", data);
  });

  socket.on("clear_canvas", () => {
    if (socket.id !== state.currentDrawer) return;
    if (state.phase !== "drawing") return;
    state.drawHistory = [];
    io.emit("clear_canvas");
  });

  // ── Guess ─────────────────────────────────────────────────────────────────
  socket.on("guess", ({ text }) => {
    if (state.phase !== "drawing") return;
    if (socket.id === state.currentDrawer) return;
    if (!text || typeof text !== "string") return;

    const player = state.players[socket.id];
    if (!player) return;

    const alreadyGuessed = state.guessedCorrectly.includes(socket.id);
    if (alreadyGuessed) return;

    const guess = text.trim();
    const isCorrect = guess.toLowerCase() === state.currentWord.toLowerCase();

    if (isCorrect) {
      // Score based on time left
      const points = Math.max(10, Math.floor((state.timeLeft / DRAW_TIME) * 100));
      state.players[socket.id].score += points;
      state.guessedCorrectly.push(socket.id);

      broadcastChat({
        type: "correct",
        nickname: player.nickname,
        text: `${player.nickname} guessed the word! (+${points} pts)`,
      });

      emitStateToAll();

      // If all guessers got it, end early
      const guessers = Object.keys(state.players).filter(
        (id) => id !== state.currentDrawer
      );
      if (guessers.every((id) => state.guessedCorrectly.includes(id))) {
        clearTimer();
        handleWordEnd(true);
      }
    } else {
      broadcastChat({
        type: "guess",
        nickname: player.nickname,
        text: guess,
        socketId: socket.id,
      });
    }
  });

  // ── Play Again ────────────────────────────────────────────────────────────
  socket.on("play_again", () => {
    if (state.phase !== "game_over") return;
    resetGame();
  });

  // ── Disconnect ────────────────────────────────────────────────────────────
  socket.on("disconnect", () => {
    const player = state.players[socket.id];
    if (!player) return;

    io.emit("chat", {
      type: "system",
      text: `${player.nickname} left the game.`,
    });

    delete state.players[socket.id];
    console.log(`${player.nickname} disconnected`);

    if (Object.keys(state.players).length < 2) {
      clearTimer();
      state.phase = Object.keys(state.players).length === 1 ? "lobby" : "waiting";
      state.currentDrawer = null;
      state.currentWord = null;
      emitStateToAll();
    }
  });
});

httpServer.listen(PORT, () => {
  console.log(`🎨 Scribble server running on port ${PORT}`);
});
