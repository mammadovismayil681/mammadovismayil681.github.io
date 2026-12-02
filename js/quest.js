/* =========================================================
   Resume Quest – game logic.
   Walk around the map, visit every station to collect a piece
   of my resume, then reach the gate to finish the quest.
   ========================================================= */

(function () {
  const boardEl = document.getElementById("quest-board");
  const logEl = document.getElementById("quest-log");
  const inventoryEl = document.getElementById("quest-inventory");
  const xpBarEl = document.getElementById("xp-bar");
  const xpTextEl = document.getElementById("xp-text");
  const levelEl = document.getElementById("level");
  const victoryEl = document.getElementById("quest-victory");

  const rows = QUEST_MAP.length;
  const cols = QUEST_MAP[0].length;
  const totalStations = Object.keys(QUEST_STATIONS).length;

  let player = findTile("P");
  let gate = findTile("F");
  let visited = new Set();
  let xp = 0;
  let finished = false;

  // ---------- helpers ----------

  function findTile(symbol) {
    for (let r = 0; r < rows; r++) {
      const c = QUEST_MAP[r].indexOf(symbol);
      if (c !== -1) return { r, c };
    }
    return null;
  }

  function tileAt(r, c) {
    return QUEST_MAP[r][c];
  }

  function isWalkable(r, c) {
    if (r < 0 || c < 0 || r >= rows || c >= cols) return false;
    const t = tileAt(r, c);
    return t !== "#" && t !== "~";
  }

  // ---------- rendering ----------

  function buildBoard() {
    boardEl.style.setProperty("--cols", cols);
    boardEl.innerHTML = "";

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cell = document.createElement("div");
        const t = tileAt(r, c);
        cell.className = "tile";
        cell.dataset.r = r;
        cell.dataset.c = c;

        if (QUEST_SETTINGS.tiles[t]) {
          cell.classList.add(t === "#" ? "tile-tree" : "tile-water");
          cell.textContent = QUEST_SETTINGS.tiles[t];
        } else if (QUEST_STATIONS[t]) {
          cell.classList.add("tile-station");
          cell.textContent = QUEST_STATIONS[t].icon;
          cell.title = QUEST_STATIONS[t].title;
        } else if (t === "F") {
          cell.classList.add("tile-gate");
          cell.textContent = QUEST_SETTINGS.gateLocked;
          cell.title = "Finish gate";
        }

        boardEl.appendChild(cell);
      }
    }
    drawPlayer();
  }

  function cellEl(r, c) {
    return boardEl.children[r * cols + c];
  }

  function drawPlayer() {
    boardEl.querySelectorAll(".player").forEach((el) => el.remove());
    const marker = document.createElement("span");
    marker.className = "player";
    marker.textContent = QUEST_SETTINGS.playerIcon;
    cellEl(player.r, player.c).appendChild(marker);
  }

  function updateHud() {
    const level = 1 + Math.floor(xp / QUEST_SETTINGS.xpPerLevel);
    const xpInLevel = xp % QUEST_SETTINGS.xpPerLevel;
    levelEl.textContent = level;
    xpTextEl.textContent = `${visited.size} / ${totalStations} stations · ${xp} XP`;
    xpBarEl.style.width = `${(xpInLevel / QUEST_SETTINGS.xpPerLevel) * 100}%`;
    if (visited.size === totalStations) xpBarEl.style.width = "100%";
  }

  function showLog(station, isNew) {
    logEl.innerHTML = `
      <h3>${station.icon} ${station.title}</h3>
      <p>${station.text}</p>
      ${isNew ? `<p class="reward">+${QUEST_SETTINGS.xpPerStation} XP · found <strong>${station.reward}</strong></p>` : `<p class="muted">Already visited.</p>`}`;
    logEl.classList.remove("pop");
    void logEl.offsetWidth; // restart animation
    logEl.classList.add("pop");
  }

  function addToInventory(station) {
    const li = document.createElement("li");
    li.textContent = `${station.icon} ${station.reward}`;
    inventoryEl.appendChild(li);
  }

  function openGate() {
    const el = cellEl(gate.r, gate.c);
    el.textContent = QUEST_SETTINGS.gateOpen;
    el.classList.add("open");
    logEl.innerHTML += `<p class="reward">🏁 The gate in the south-east is open!</p>`;
  }

  // ---------- game flow ----------

  function visitStation(key) {
    const station = QUEST_STATIONS[key];
    const isNew = !visited.has(key);

    if (isNew) {
      visited.add(key);
      xp += QUEST_SETTINGS.xpPerStation;
      cellEl(player.r, player.c).classList.add("visited");
      addToInventory(station);
    }

    showLog(station, isNew);
    updateHud();

    if (isNew && visited.size === totalStations) openGate();
  }

  function reachGate() {
    if (visited.size < totalStations) {
      logEl.innerHTML = `<h3>${QUEST_SETTINGS.gateLocked} Locked gate</h3>
        <p>Visit all ${totalStations} stations first. You still need ${totalStations - visited.size}.</p>`;
      return;
    }
    finished = true;
    victoryEl.hidden = false;
  }

  function move(dr, dc) {
    if (finished) return;
    const nr = player.r + dr;
    const nc = player.c + dc;

    if (!isWalkable(nr, nc)) {
      boardEl.classList.remove("bump");
      void boardEl.offsetWidth;
      boardEl.classList.add("bump");
      return;
    }

    player = { r: nr, c: nc };
    drawPlayer();

    const t = tileAt(nr, nc);
    if (QUEST_STATIONS[t]) visitStation(t);
    else if (t === "F") reachGate();
  }

  function restart() {
    player = findTile("P");
    visited = new Set();
    xp = 0;
    finished = false;
    inventoryEl.innerHTML = "";
    victoryEl.hidden = true;
    logEl.innerHTML = `<h3>📜 Welcome, traveller!</h3>
      <p>Use the arrow keys / WASD (or the buttons) to explore. Every station hides a part of my resume.</p>`;
    buildBoard();
    updateHud();
  }

  // ---------- controls ----------

  const KEYS = {
    ArrowUp: [-1, 0], w: [-1, 0], W: [-1, 0],
    ArrowDown: [1, 0], s: [1, 0], S: [1, 0],
    ArrowLeft: [0, -1], a: [0, -1], A: [0, -1],
    ArrowRight: [0, 1], d: [0, 1], D: [0, 1],
  };

  document.addEventListener("keydown", (e) => {
    const dir = KEYS[e.key];
    if (!dir) return;
    e.preventDefault();
    move(dir[0], dir[1]);
  });

  document.querySelectorAll("[data-move]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [dr, dc] = btn.dataset.move.split(",").map(Number);
      move(dr, dc);
    });
  });

  document.querySelectorAll("[data-restart]").forEach((btn) => btn.addEventListener("click", restart));

  // Plain list version of the resume (for people who'd rather read than play)
  document.getElementById("quest-list").innerHTML = Object.values(QUEST_STATIONS)
    .map((s) => `<li><strong>${s.icon} ${s.title}:</strong> ${s.text}</li>`)
    .join("");

  restart();
})();
