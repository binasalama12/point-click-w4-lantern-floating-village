// main.js — boots the game, owns the loop, routes mouse and keyboard, and
// sets up the deterministic shot states and the self-test hook. Everything
// the player sees is drawn here from the modules above, every frame.
'use strict';

window.__errs = [];
window.addEventListener('error', (e) => window.__errs.push(String(e.message || e.error)));

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

// ---- state ---------------------------------------------------------------
function freshState() {
  return {
    inventory: Inventory.startingItems(),
    selected: -1,
    hasPaperLantern: false,
    hasLitLantern: false,
    solved: false,
    flags: { tookPaper: false, litLantern: false, sentLantern: false },
    dialogue: Dialogue.opening,
    choicesVisible: false,
    hoverHotspot: null,
    hoverSlot: -1,
    highlightId: 'paper', // cover highlights the paper stall
  };
}

const state = freshState();

// ---- text helpers --------------------------------------------------------
function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

// ---- dialogue bar + choices ----------------------------------------------
const BAR = { x: 0, y: 560, w: 1280, h: 80 };
let choiceRects = [];

function choiceLayout() {
  // Two choice buttons side by side in the lower half of the dialogue bar.
  const bw = 560, bh = 30, gap = 24;
  const x0 = (1280 - (bw * 2 + gap)) / 2;
  return Dialogue.choices.map((c, i) => ({
    choice: c,
    x: x0 + i * (bw + gap), y: 606, w: bw, h: bh,
  }));
}

function drawDialogueBar() {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 38, 42, 0.97)';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  ctx.fillStyle = 'rgba(255, 200, 87, 0.4)';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, 2);
  const font = '22px Georgia, serif';
  const lines = wrapText(state.dialogue, 1220, font);
  ctx.font = font;
  ctx.fillStyle = '#fdf6dd';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const startY = state.choicesVisible ? 578 : BAR.y + BAR.h / 2 - (lines.length - 1) * 13;
  lines.forEach((ln, i) => ctx.fillText(ln, 30, startY + i * 26));
  // Choice buttons, when Mei has a question open.
  choiceRects = [];
  if (state.choicesVisible) {
    for (const r of choiceLayout()) {
      choiceRects.push(r);
      ctx.fillStyle = 'rgba(23, 96, 106, 0.9)';
      ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 8); ctx.fill();
      ctx.strokeStyle = '#ffc857'; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '16px Georgia, serif';
      ctx.fillStyle = '#ffe9a3';
      ctx.textAlign = 'center';
      ctx.fillText(r.choice.label, r.x + r.w / 2, r.y + r.h / 2 + 1);
    }
  }
  ctx.restore();
}

// ---- scene ---------------------------------------------------------------
function drawNamePlate(x, y, name, color) {
  ctx.save();
  ctx.font = 'bold 16px Georgia, serif';
  const tw = ctx.measureText(name).width;
  ctx.fillStyle = 'rgba(8, 42, 46, 0.9)';
  ctx.beginPath(); ctx.roundRect(x - tw / 2 - 10, y, tw + 20, 26, 7); ctx.fill();
  ctx.fillStyle = color || '#ffe9a3';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(name, x, y + 14);
  ctx.restore();
}

function draw(t) {
  ctx.clearRect(0, 0, 1280, 720);
  Art.drawScene(ctx, state, t);
  Scenes.drawPaperStall(ctx, state, t);
  Scenes.drawBrazier(ctx, state, t);
  Scenes.drawRiverCue(ctx, state, t);
  // Hotspots, one highlighted (hover wins, else the shot's highlight).
  for (const h of Scenes.hotspots) {
    const hl = state.hoverHotspot === h.id || (state.hoverHotspot === null && state.highlightId === h.id);
    Scenes.drawHotspot(ctx, h, state, t, hl);
  }
  // People.
  Sprites.drawPlayer(ctx, Scenes.playerPos.x, Scenes.playerPos.y, state, t);
  Sprites.drawMei(ctx, Scenes.npcPos.x, Scenes.npcPos.y, state, t);
  drawNamePlate(Scenes.playerPos.x, 392, 'You — the traveller', '#dff7ef');
  drawNamePlate(Scenes.npcPos.x, 356, 'Mei — lantern-maker', '#ffe9a3');
  // The lantern on the river once it is sent.
  if (state.solved) {
    Sprites.drawRiverLantern(ctx, 1090 + ((t * 14) % 60), 500, t);
  }
  drawDialogueBar();
  Inventory.draw(ctx, state);
  // Status line for screen readers.
  statusEl.textContent = state.dialogue;
}

// ---- input ----------------------------------------------------------------
function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (1280 / r.width),
    y: (e.clientY - r.top) * (720 / r.height),
  };
}

function setDialogue(line) {
  state.dialogue = line;
  state.choicesVisible = false;
}

function handleClick(x, y) {
  // 1. Dialogue choices, when open.
  if (state.choicesVisible) {
    for (const r of choiceRects) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        const answer = Dialogue.lines[r.choice.answer];
        state.choicesVisible = false;
        state.dialogue = answer;
        AudioFX.pluck(700);
        return;
      }
    }
  }
  // 2. Inventory slots: select / deselect.
  const slot = Inventory.slotAt(x, y);
  if (slot >= 0) {
    if (slot < state.inventory.length) {
      state.selected = state.selected === slot ? -1 : slot;
      state.dialogue = state.selected >= 0
        ? `Kamu memilih ${state.inventory[state.selected].name}. Klik hotspot untuk memakainya.`
        : 'Kamu menyimpan kembali barang itu.';
      AudioFX.pluck(520);
    }
    return;
  }
  // 3. Mei herself: she talks, and remembers.
  if (Npc.hitAt(x, y)) {
    state.dialogue = Npc.lineFor(state);
    state.choicesVisible = Npc.offersChoices(state);
    AudioFX.pluck(600);
    return;
  }
  // 4. Hotspots: the puzzle router.
  const h = Scenes.at(x, y);
  if (h) {
    state.dialogue = Puzzles.useHotspot(h.id, state);
    state.choicesVisible = false;
    return;
  }
  // 5. Anywhere else: close choices.
  state.choicesVisible = false;
}

canvas.addEventListener('mousemove', (e) => {
  const p = canvasPos(e);
  const h = Scenes.at(p.x, p.y);
  state.hoverHotspot = h ? h.id : null;
  state.hoverSlot = Inventory.slotAt(p.x, p.y);
  const overChoice = state.choicesVisible && choiceRects.some(
    (r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
  const overNpc = Npc.hitAt(p.x, p.y);
  canvas.style.cursor = (h || state.hoverSlot >= 0 || overChoice || overNpc) ? 'pointer' : 'default';
});

canvas.addEventListener('click', (e) => {
  const p = canvasPos(e);
  handleClick(p.x, p.y);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    state.choicesVisible = false;
    state.dialogue = state.solved ? Dialogue.lines.solved : Dialogue.lines.meiIdle;
    return;
  }
  const n = Number(e.key);
  if (n >= 1 && n <= 3 && n <= state.inventory.length) {
    state.selected = state.selected === n - 1 ? -1 : n - 1;
  }
});

// ---- deterministic shots --------------------------------------------------
function applyShot(shot) {
  if (shot === 'dialogue') {
    // After step 1: paper taken, Mei remembers it, choices open.
    Puzzles.takePaper(state);
    state.dialogue = Dialogue.lines.meiRemembersPaper;
    state.choicesVisible = true;
    state.highlightId = 'brazier';
  } else if (shot === 'puzzle') {
    // Mid-puzzle: lantern lit, selected, river waiting.
    Puzzles.takePaper(state);
    Puzzles.lightLantern(state);
    state.dialogue = Dialogue.lines.brazierLit;
    state.highlightId = 'river';
  } else if (shot === 'solved') {
    Puzzles.takePaper(state);
    Puzzles.lightLantern(state);
    Puzzles.sendLantern(state);
    state.dialogue = Dialogue.lines.solved;
    state.highlightId = null;
  }
  // 'cover' (and anything else) keeps the fresh opening state.
}

// ---- self-test hook --------------------------------------------------------
window.__pc = {
  get flags() { return state.flags; },
  get inventory() { return state.inventory.map((i) => i.id); },
  get solved() { return state.solved; },
};
window.__testResult = 'NOT RUN';

function runAutotest() {
  try {
    const paper = Scenes.hotspots[0];
    handleClick(paper.x + paper.w / 2, paper.y + paper.h / 2);
    if (!state.hasPaperLantern) throw new Error('step1 paper not taken');
    if (state.dialogue.indexOf('Kau sudah membawa') < 0 && state.dialogue.indexOf('untukmu') < 0) {
      throw new Error('step1 dialogue wrong');
    }
    const brazier = Scenes.hotspots[1];
    handleClick(brazier.x + brazier.w / 2, brazier.y + brazier.h / 2);
    if (!state.hasLitLantern) throw new Error('step1.5 lantern not lit');
    const river = Scenes.hotspots[2];
    handleClick(river.x + river.w / 2, river.y + river.h / 2);
    if (!state.solved) throw new Error('step2 lantern not sent');
    if (state.dialogue.indexOf('mengambang') < 0) throw new Error('solved dialogue wrong');
    window.__testResult = 'PASS';
  } catch (e) {
    window.__testResult = 'FAIL: ' + (e && e.message ? e.message : String(e));
  }
}

// ---- boot -----------------------------------------------------------------
Art.init();
const params = new URLSearchParams(location.search);
applyShot(params.get('shot') || 'cover');

let start = null;
function frame(ts) {
  if (start === null) start = ts;
  draw((ts - start) / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

if (params.get('autotest') === '1') {
  // Let one frame paint first, then run the chain.
  setTimeout(runAutotest, 300);
}
