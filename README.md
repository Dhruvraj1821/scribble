# ✏️ Scribble — 2-Player Drawing Game

A real-time 2-player Scribble clone. One person draws, the other guesses. 3 rounds × 3 words × 80 seconds each.

---

## 📁 Folder Structure

```
scribble/
├── server/
│   ├── index.js          # Express + Socket.io server
│   ├── gameState.js      # Game logic & state helpers
│   ├── words.js          # Word bank
│   └── package.json
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Lobby.jsx + .css
│   │   │   ├── GameScreen.jsx + .css
│   │   │   ├── GameOver.jsx + .css
│   │   │   ├── Toolbar.jsx + .css
│   │   │   ├── Chat.jsx + .css
│   │   │   ├── Scoreboard.jsx + .css
│   │   │   └── WordSelection.jsx + .css
│   │   ├── hooks/
│   │   │   ├── useCanvas.js
│   │   │   └── useSocket.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json
├── render.yaml
└── .gitignore
```

---

## 🚀 Local Development

### 1. Install dependencies

```bash
# In the root /scribble folder:
cd server && npm install
cd ../client && npm install
```

### 2. Run the server

```bash
# From /scribble/server
node index.js
# Server starts on http://localhost:3001
```

### 3. Run the client (separate terminal)

```bash
# From /scribble/client
npm run dev
# React dev server starts on http://localhost:5173
```

Open two browser tabs at `http://localhost:5173` to test with two players.

---

## ☁️ Deploy to Render

### Option A — Using render.yaml (Recommended)

1. Push this repo to GitHub.
2. Go to [render.com](https://render.com) → **New** → **Blueprint**.
3. Connect your GitHub repo. Render will auto-detect `render.yaml`.
4. Click **Apply** — it'll build and deploy automatically.

### Option B — Manual Setup on Render

1. Push to GitHub.
2. Go to Render → **New** → **Web Service**.
3. Connect your repo.
4. Set these fields:
   - **Build Command:** `npm install && cd client && npm install && npm run build`
   - **Start Command:** `node server/index.js`
   - **Environment:** Node
5. Add environment variable:
   - `NODE_ENV` = `production`
6. Click **Deploy**.

Once deployed, share the Render URL with your friend. First person to open it enters a nickname and waits. Second person joins, then the first player (host) clicks **Start Game**.

---

## 🎮 How to Play

1. Both players open the same URL and enter nicknames.
2. The **host** (first to join) clicks **Start Game** once both are in.
3. The **drawer** picks one of 3 random words and draws it on the canvas.
4. The **guesser** types guesses in the chat box.
5. Correct guesses score points based on speed (faster = more points).
6. The drawer scores 10 pts per player who guesses correctly.
7. After **3 rounds × 3 words**, scores are totalled and a winner is declared.
8. Click **Play Again** to restart.

---

## ⚙️ Tech Stack

- **Backend:** Node.js + Express + Socket.io (ESM modules)
- **Frontend:** React 18 + Vite (ESM modules)
- **Realtime:** WebSockets via Socket.io
- **Canvas:** Native HTML5 Canvas API
- **Deployment:** Render (single service, server serves built React app)
