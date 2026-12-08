(function () {
  const cfg = window.LTS_CONFIG;
  const { drawCharacter, paletteFor } = window.LTS_SPRITES;

  const DEMO = {
    demo: true,
    summary: { life: 41.6, week: 12.3, object: "Blue whale", weight: 150, onObject: 41.6, pct: 0.277, toGo: 108.4, weekStart: "", lifted: 0 },
    players: [
      { slot: 0, name: "Eiland", life: 14.2, week: 4.9, sessions: 4, rank: "Couch Goblin" },
      { slot: 1, name: "Sam", life: 11.0, week: 3.1, sessions: 3, rank: "Couch Goblin" },
      { slot: 2, name: "Jo", life: 9.4, week: 2.8, sessions: 2, rank: "Couch Goblin" },
      { slot: 3, name: "Alex", life: 5.0, week: 1.5, sessions: 1, rank: "Couch Goblin" },
      { slot: 4, name: "Riley", life: 2.0, week: 0, sessions: 0, rank: "Couch Goblin" },
      { slot: 5, name: "Casey", life: 8.1, week: 2.2, sessions: 2, rank: "Couch Goblin" },
      { slot: 6, name: "Morgan", life: 6.3, week: 1.9, sessions: 2, rank: "Couch Goblin" },
      { slot: 7, name: "Taylor", life: 4.4, week: 1.2, sessions: 1, rank: "Couch Goblin" },
      { slot: 8, name: "Jordan", life: 3.9, week: 0.9, sessions: 1, rank: "Couch Goblin" },
      { slot: 9, name: "Drew", life: 3.0, week: 0.6, sessions: 1, rank: "Couch Goblin" },
      { slot: 10, name: "Quinn", life: 1.2, week: 0.3, sessions: 1, rank: "Couch Goblin" },
      { slot: 11, name: "Avery", life: 0.5, week: 0, sessions: 0, rank: "Couch Goblin" },
    ],
  };

  function gvizUrl(range) {
    const q = new URLSearchParams({ tqx: "out:csv", sheet: cfg.groupTab, range, headers: "0" });
    return `https://docs.google.com/spreadsheets/d/${cfg.sheetId}/gviz/tq?${q}`;
  }

  function parseCsv(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (c !== "\r") cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function num(v) {
    if (v == null) return 0;
    const s = String(v).replace(/[, ]|lb|t$/g, "");
    const pct = s.endsWith("%");
    const n = parseFloat(pct ? s.slice(0, -1) : s);
    if (isNaN(n)) return 0;
    return pct ? n / 100 : n;
  }

  async function fetchCsv(range) {
    const res = await fetch(gvizUrl(range), { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const text = await res.text();
    if (text.trim().startsWith("<")) throw new Error("Sheet is not shared publicly");
    return parseCsv(text);
  }

  async function load() {
    try {
      // Google drops text from a column it reads as numbers, so the two text
      // cells (object name and week start) are fetched on their own.
      const [sum, board, objCell, weekCell] = await Promise.all([
        fetchCsv(cfg.summaryRange), fetchCsv(cfg.boardRange), fetchCsv(cfg.objectCell), fetchCsv(cfg.weekStartCell),
      ]);
      const v = sum.map(r => r[1]);
      const one = rows => ((rows[0] || [])[0] || "").trim();
      const summary = {
        life: num(v[0]), week: num(v[1]), object: one(objCell) || "???", weight: num(v[3]),
        onObject: num(v[4]), pct: num(v[5]), toGo: num(v[6]), weekStart: one(weekCell), lifted: num(v[8]),
      };
      const players = board
        .filter(r => r[0] && r[0].trim())
        .map((r, slot) => ({ slot, name: r[0].trim(), life: num(r[2]), week: num(r[3]), sessions: num(r[4]), rank: (r[5] || "Couch Goblin").trim() }));
      return { demo: false, summary, players };
    } catch (e) {
      console.warn("Falling back to demo data:", e);
      return DEMO;
    }
  }

  const fmt = n => n >= 100 ? Math.round(n).toLocaleString() : n.toFixed(1);
  const $ = id => document.getElementById(id);

  let state = { data: null, sort: "week" };
  const boardCanvases = [];

  function renderStatic() {
    const { summary: s, players, demo } = state.data;
    $("demo-banner").hidden = !demo;
    $("week-label").textContent = s.weekStart ? `WEEK OF ${s.weekStart}` : "THIS WEEK";
    $("object-name").textContent = String(s.object).toUpperCase();
    $("object-pct").textContent = `${(s.pct * 100).toFixed(1)}%`;
    $("object-tons").textContent = `${fmt(s.onObject)} / ${fmt(s.weight)} TONS`;
    $("object-togo").textContent = `${fmt(Math.max(0, s.toGo))} TONS TO GO`;
    $("bar-fill").style.width = `${Math.min(100, s.pct * 100)}%`;
    $("stat-life").textContent = fmt(s.life);
    $("stat-week").textContent = fmt(s.week);
    $("stat-objects").textContent = String(s.lifted);

    const shares = $("bar-shares"); shares.innerHTML = "";
    const totalWeek = players.reduce((a, p) => a + p.week, 0);
    if (totalWeek > 0) players.forEach(p => {
      const el = document.createElement("span");
      el.style.width = `${(p.week / totalWeek) * 100}%`;
      el.style.background = paletteFor(p.name, p.rank, p.slot).T;
      el.title = `${p.name}: ${fmt(p.week)} tons this week`;
      shares.appendChild(el);
    });

    renderBoard();
    $("updated").textContent = `UPDATED ${new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  }

  function renderBoard() {
    const { players } = state.data;
    const key = state.sort === "week" ? "week" : "life";
    const sorted = [...players].sort((a, b) => b[key] - a[key]);
    const board = $("board"); board.innerHTML = ""; boardCanvases.length = 0;
    sorted.forEach((p, i) => {
      const first = i === 0 && p[key] > 0;
      const last = i === sorted.length - 1 && sorted.length > 1;
      const ghost = state.sort === "week" && p.sessions === 0;
      const mood = first ? "flex" : (ghost || last) ? "sad" : "idle";
      const title = state.sort === "week" ? (first ? "WORKHORSE" : ghost ? "GHOST" : "") : "";
      const li = document.createElement("li");
      li.className = "row" + (first ? " first" : "") + (last ? " last" : "");
      const c = document.createElement("canvas"); c.width = 16; c.height = 16;
      li.innerHTML = `<div class="place">${i + 1}</div>`;
      li.appendChild(c);
      const who = document.createElement("div"); who.className = "who";
      who.innerHTML = `<div class="name"></div><div class="rank"></div>${title ? `<div class="title">${title}</div>` : ""}`;
      who.querySelector(".name").textContent = p.name.toUpperCase();
      who.querySelector(".rank").textContent = p.rank.toUpperCase();
      li.appendChild(who);
      const nums = document.createElement("div"); nums.className = "nums";
      nums.innerHTML = `<div class="big">${fmt(p[key])} T</div><div class="small">${state.sort === "week" ? `${p.sessions} ${p.sessions === 1 ? "DAY" : "DAYS"}` : `${fmt(p.week)} T THIS WEEK`}</div>`;
      li.appendChild(nums);
      board.appendChild(li);
      boardCanvases.push({ ctx: c.getContext("2d"), p, mood });
    });
  }

  const scene = $("scene").getContext("2d");
  function frame(t) {
    if (state.data) {
      const { summary, players } = state.data;
      window.LTS_SCENE.draw(scene, { objectName: summary.object, pct: summary.pct, players }, t);
      boardCanvases.forEach(({ ctx, p, mood }) => {
        ctx.clearRect(0, 0, 16, 16);
        drawCharacter(ctx, { name: p.name, rankName: p.rank, slot: p.slot, mood, t, x: 0, y: 0, px: 1 });
      });
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll(".tab").forEach(btn => btn.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b === btn));
    state.sort = btn.dataset.sort;
    if (state.data) renderBoard();
  }));

  $("log-link").href = `https://docs.google.com/spreadsheets/d/${cfg.sheetId}/edit`;

  async function refresh() { state.data = await load(); renderStatic(); }
  refresh();
  setInterval(refresh, cfg.refreshMinutes * 60 * 1000);
  requestAnimationFrame(frame);
})();
