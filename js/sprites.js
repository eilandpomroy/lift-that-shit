// Pixel characters drawn from 16x16 letter grids. Each letter is a palette slot.
// H hair, S skin, E eyes, T shirt, P pants, K shoes, B bar, L plates, G belt, W tears, C crown
(function () {
  const IDLE = [
    "................",
    "......HHHH......",
    ".....HHHHHH.....",
    ".....SSSSSS.....",
    ".....SESSES.....",
    ".....SSSSSS.....",
    "......SSSS......",
    "....TTTTTTTT....",
    "...STTTTTTTTS...",
    "...S.TTTTTT.S...",
    "...S.TTTTTT.S...",
    ".....GGGGGG.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    "....KKK..KKK....",
  ];
  const LIFT_UP = [
    "LBBBBBBBBBBBBBBL",
    "L..S.HHHHHH.S..L",
    "...S.HHHHHH.S...",
    "...S.SSSSSS.S...",
    "...S.SESSES.S...",
    "...S.SSSSSS.S...",
    "...SS.SSSS.SS...",
    "....TTTTTTTT....",
    ".....TTTTTT.....",
    ".....TTTTTT.....",
    ".....TTTTTT.....",
    ".....GGGGGG.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    "....KKK..KKK....",
  ];
  const LIFT_DOWN = [
    "................",
    "................",
    "......HHHH......",
    ".....HHHHHH.....",
    ".....SSSSSS.....",
    ".....SESSES.....",
    "LBBBBBBBBBBBBBBL",
    "L..STTTTTTTTS..L",
    "...STTTTTTTTS...",
    ".....TTTTTT.....",
    ".....GGGGGG.....",
    "....PPPPPPPP....",
    "...PP......PP...",
    "...PP......PP...",
    "....PP....PP....",
    "...KKK....KKK...",
  ];
  const FLEX = [
    "................",
    "......HHHH......",
    ".....HHHHHH.....",
    ".....SSSSSS.....",
    "SS...SESSES...SS",
    "SS...SSSSSS...SS",
    "SS....SSSS....SS",
    "SS..TTTTTTTT..SS",
    "...TTTTTTTTTT...",
    ".....TTTTTT.....",
    ".....TTTTTT.....",
    ".....GGGGGG.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    ".....PP..PP.....",
    "....KKK..KKK....",
  ];
  const SAD = [
    "................",
    "................",
    "................",
    "......HHHH......",
    ".....HHHHHH.....",
    ".....SSSSSS.....",
    ".....SESSES.....",
    ".....SWSSWS.....",
    "....TTTTTTTT....",
    "...STTTTTTTTS...",
    "...STTTTTTTTS...",
    "...S.GGGGGG.S...",
    "....PPPPPPPP....",
    "....PPPPPPPP....",
    "...PPPP..PPPP...",
    "..KKK......KKK..",
  ];
  const CROWN = ["....C.C..C.C....", "....CCCCCCCC...."];

  // Check every frame is 16x16 so a typo never shears a sprite.
  [IDLE, LIFT_UP, LIFT_DOWN, FLEX, SAD].forEach((f, i) => {
    if (f.length !== 16 || f.some(r => r.length !== 16)) console.error("Bad sprite frame", i);
  });

  const SKIN = ["#f1c27d", "#e0ac69", "#c68642", "#8d5524", "#ffdbac"];
  const HAIR = ["#2b1b0e", "#6b3e1f", "#d9a441", "#1a1a1a", "#b0362b"];
  const SHIRT = ["#ff4f5e", "#4fb3ff", "#4fe07a", "#c77dff", "#ff9f1c", "#2ec4b6", "#ffd23f", "#ff7eb6", "#8ac926", "#f15bb5", "#00bbf9", "#e9c46a"];

  // Rank index (0 Couch Goblin ... 5 Atlas) changes the outfit.
  const RANKS = ["Couch Goblin", "Gym Rat", "Iron Peasant", "Plate Knight", "Titan", "Atlas"];

  function hash(s) {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d) >>> 0; h ^= h >>> 12;
    return h >>> 0;
  }

  function paletteFor(name, rankName, slot) {
    const h = hash(name);
    const rank = Math.max(0, RANKS.indexOf(rankName));
    return {
      rank,
      H: HAIR[h % HAIR.length],
      S: SKIN[(h >>> 3) % SKIN.length],
      E: "#111",
      T: rank >= 3 ? "#9aa3b5" : SHIRT[(slot != null ? slot : (h >>> 5)) % SHIRT.length],
      P: rank >= 3 ? "#5c6478" : "#2d3a6b",
      K: "#eeeeee",
      G: rank >= 2 ? "#ffd23f" : (rank >= 3 ? "#5c6478" : "#2d3a6b"),
      B: "#cfcfcf",
      L: "#333333",
      W: "#4fb3ff",
      C: "#ffd23f",
    };
  }

  function drawFrame(ctx, frame, pal, ox, oy, px) {
    for (let y = 0; y < 16; y++) {
      const row = frame[y];
      for (let x = 0; x < 16; x++) {
        const k = row[x];
        if (k === "." || !pal[k]) continue;
        ctx.fillStyle = pal[k];
        ctx.fillRect(ox + x * px, oy + y * px, px, px);
      }
    }
  }

  // mood: "lift", "flex", "sad", "idle". t: time in ms.
  function drawCharacter(ctx, opts) {
    const { name, rankName, slot, mood = "idle", t = 0, x = 0, y = 0, px = 1 } = opts;
    const pal = paletteFor(name, rankName, slot);
    const phase = Math.floor((t + hash(name) % 700) / 350) % 2;
    let frame = IDLE, bob = 0;
    if (mood === "lift") frame = phase ? LIFT_UP : LIFT_DOWN;
    else if (mood === "flex") frame = phase ? FLEX : IDLE;
    else if (mood === "sad") { frame = SAD; bob = phase; }
    else { bob = phase; }
    // Titan and Atlas glow.
    if (pal.rank >= 4) {
      ctx.fillStyle = pal.rank >= 5 ? "rgba(255,210,63,0.25)" : "rgba(79,179,255,0.25)";
      ctx.fillRect(x + 2 * px, y + (1 + phase) * px, 12 * px, 15 * px);
    }
    drawFrame(ctx, frame, pal, x, y + bob * px, px);
    if (pal.rank >= 5 && frame !== LIFT_UP) {
      const top = frame === LIFT_DOWN || frame === SAD ? 1 : 0;
      drawFrame(ctx, CROWN.concat(Array(14).fill("................")), pal, x, y + (top - 1 + bob) * px, px);
    }
  }

  window.LTS_SPRITES = { drawCharacter, RANKS, paletteFor, hash };
})();
