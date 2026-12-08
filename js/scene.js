// The group scene: the current object, the crew underneath it, and how high it is.
(function () {
  const W = 240, H = 120, GROUND = 104;

  function rect(ctx, c, x, y, w, h) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); }

  // Each object is drawn with its bottom-centre at (cx, by). Returns its height in pixels.
  const OBJECTS = {
    whale(ctx, cx, by) {
      const b = "#3d6fb6", d = "#2a4f86", w = "#cfe3ff";
      const rows = [[-24, 40], [-28, 50], [-30, 56], [-30, 58], [-30, 58], [-28, 56], [-26, 52], [-22, 44], [-16, 30]];
      rows.forEach(([x0, len], i) => rect(ctx, b, cx + x0, by - 18 + i * 2, len, 2));
      rect(ctx, w, cx - 20, by - 6, 36, 4);
      rect(ctx, d, cx + 28, by - 20, 4, 6); rect(ctx, d, cx + 32, by - 26, 4, 6); rect(ctx, d, cx + 32, by - 14, 4, 4);
      rect(ctx, d, cx + 36, by - 30, 6, 4); rect(ctx, d, cx + 36, by - 12, 6, 4);
      rect(ctx, "#111", cx - 20, by - 16, 3, 3);
      rect(ctx, "#9fd0ff", cx - 10, by - 30, 2, 6); rect(ctx, "#9fd0ff", cx - 14, by - 32, 2, 3); rect(ctx, "#9fd0ff", cx - 6, by - 32, 2, 3);
      return 32;
    },
    statue(ctx, cx, by) {
      const g = "#5fb39a", d = "#3f8a74";
      rect(ctx, "#8a8a8a", cx - 14, by - 10, 28, 10);
      rect(ctx, g, cx - 8, by - 40, 16, 30); rect(ctx, d, cx - 8, by - 30, 4, 20);
      rect(ctx, g, cx - 5, by - 48, 10, 8);
      for (let i = 0; i < 5; i++) rect(ctx, g, cx - 7 + i * 3, by - 52, 2, 4);
      rect(ctx, g, cx + 8, by - 56, 4, 20);
      rect(ctx, "#ffb703", cx + 7, by - 62, 6, 6); rect(ctx, "#ff4f5e", cx + 8, by - 65, 4, 3);
      rect(ctx, d, cx - 12, by - 34, 4, 10);
      return 65;
    },
    shuttle(ctx, cx, by) {
      rect(ctx, "#e07a2e", cx - 6, by - 62, 12, 58);
      rect(ctx, "#e07a2e", cx - 4, by - 66, 8, 4);
      rect(ctx, "#f2f2f2", cx - 14, by - 54, 6, 50); rect(ctx, "#f2f2f2", cx + 8, by - 54, 6, 50);
      rect(ctx, "#f2f2f2", cx - 13, by - 58, 4, 4); rect(ctx, "#f2f2f2", cx + 9, by - 58, 4, 4);
      rect(ctx, "#ffffff", cx + 14, by - 44, 10, 36); rect(ctx, "#222", cx + 14, by - 44, 3, 36);
      rect(ctx, "#ffffff", cx + 24, by - 20, 8, 12);
      rect(ctx, "#777", cx - 14, by - 4, 6, 4); rect(ctx, "#777", cx + 8, by - 4, 6, 4);
      return 66;
    },
    eiffel(ctx, cx, by) {
      const c = "#8b5a2b";
      for (let i = 0; i < 70; i += 2) {
        const half = Math.max(1, Math.round(26 * Math.pow(1 - i / 70, 1.8)));
        rect(ctx, c, cx - half, by - i - 2, 2, 2); rect(ctx, c, cx + half - 2, by - i - 2, 2, 2);
        if (i % 8 === 0) rect(ctx, c, cx - half, by - i - 2, half * 2, 2);
      }
      rect(ctx, "#111", cx - 10, by - 10, 20, 8);
      rect(ctx, c, cx - 1, by - 76, 2, 6);
      return 76;
    },
    empire(ctx, cx, by) {
      const g = "#a7a9b4", d = "#7d7f8c";
      rect(ctx, g, cx - 18, by - 30, 36, 30);
      rect(ctx, g, cx - 13, by - 58, 26, 28);
      rect(ctx, g, cx - 8, by - 74, 16, 16);
      rect(ctx, d, cx - 4, by - 84, 8, 10); rect(ctx, d, cx - 1, by - 96, 2, 12);
      for (let y = 4; y < 80; y += 5) for (let x = -16; x < 16; x += 4) {
        const half = y > 58 ? 6 : y > 30 ? 11 : 16;
        if (Math.abs(x + 1) < half && (x * 7 + y * 3) % 5) rect(ctx, "#ffe08a", cx + x, by - y - 3, 2, 2);
      }
      return 96;
    },
    mystery(ctx, cx, by) {
      rect(ctx, "#555", cx - 20, by - 30, 40, 30);
      rect(ctx, "#ffd23f", cx - 3, by - 24, 6, 4); rect(ctx, "#ffd23f", cx + 1, by - 20, 4, 6); rect(ctx, "#ffd23f", cx - 1, by - 12, 3, 3);
      return 30;
    },
  };

  function pickObject(name) {
    const n = String(name || "").toLowerCase();
    if (n.includes("whale")) return OBJECTS.whale;
    if (n.includes("liberty") || n.includes("statue")) return OBJECTS.statue;
    if (n.includes("shuttle")) return OBJECTS.shuttle;
    if (n.includes("eiffel")) return OBJECTS.eiffel;
    if (n.includes("empire")) return OBJECTS.empire;
    return OBJECTS.mystery;
  }

  // Stars fixed per load so they don't jump around.
  const STARS = Array.from({ length: 40 }, (_, i) => [(i * 53) % W, (i * 29) % 70, i % 3]);

  function draw(ctx, state, t) {
    const { objectName, pct, players } = state;
    rect(ctx, "#1b1b3a", 0, 0, W, H);
    rect(ctx, "#24244a", 0, 50, W, 30);
    STARS.forEach(([x, y, k]) => { if ((Math.floor(t / 500) + k) % 3) rect(ctx, "#ffffff", x, y, 1, 1); });
    // Ground
    rect(ctx, "#3b2a1a", 0, GROUND, W, H - GROUND);
    for (let x = 0; x < W; x += 8) rect(ctx, "#4e3823", x, GROUND, 4, 2);
    rect(ctx, "#2e7d32", 0, GROUND - 2, W, 2);

    const crew = players.length ? players : [{ name: "?", rank: "Couch Goblin" }];
    const lift = Math.max(0, Math.min(1, pct || 0));
    const gap = crew.length > 8 ? 18 : 20;
    const crewW = crew.length * gap;
    const startX = Math.round(W / 2 - crewW / 2);
    const handsY = GROUND - 16;
    const objBottom = handsY - Math.round(lift * 28) - (Math.floor(t / 350) % 2);

    // Shadow under the object
    const sw = 50 - lift * 20;
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(Math.round(W / 2 - sw / 2), GROUND - 1, Math.round(sw), 2);

    // Ropes from each lifter's bar up to the object, so the gap reads as hoisting.
    crew.forEach((p, i) => {
      const rx = startX + i * gap + 9;
      if (Math.abs(rx - W / 2) <= 24) rect(ctx, "#c9a66b", rx, objBottom - 4, 1, handsY - objBottom + 5);
    });
    pickObject(objectName)(ctx, W / 2, objBottom);

    crew.forEach((p, i) => {
      window.LTS_SPRITES.drawCharacter(ctx, { name: p.name, rankName: p.rank, slot: p.slot, mood: "lift", t: t + i * 120, x: startX + i * gap + 1, y: handsY, px: 1 });
    });

    if (lift >= 1) {
      ctx.fillStyle = "#ffd23f";
      ctx.font = "8px 'Press Start 2P', monospace";
      ctx.textAlign = "center";
      if (Math.floor(t / 400) % 2) ctx.fillText("LIFTED!", W / 2, 14);
    }
  }

  window.LTS_SCENE = { draw, W, H };
})();
