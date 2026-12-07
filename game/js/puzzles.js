// puzzles.js — the two-step festival puzzle, driven by the story, not by
// trying every combination: take the lantern paper, light it at the brazier,
// set it loose on the river. Each step checks the exact item the story needs.
'use strict';

const Puzzles = {
  // Step 1 — Paper Stall: the player takes a sheet; Mei folds it into a
  // paper lantern and it joins the inventory (the blank paper is used up).
  takePaper(state) {
    if (state.hasPaperLantern || state.hasLitLantern || state.solved) return false;
    Inventory.removeItem(state, 'paper');
    Inventory.addItem(state, { id: 'paperlantern', name: 'Paper Lantern', icon: 'lantern' });
    state.hasPaperLantern = true;
    state.flags.tookPaper = true;
    state.selected = state.inventory.findIndex((i) => i.id === 'paperlantern');
    AudioFX.pluck(660);
    return true;
  },

  // Step 1.5 — Brazier: only a paper lantern catches the flame. The candle
  // in the inventory is the excuse to stand close; the flame does the work.
  lightLantern(state) {
    if (state.solved || state.hasLitLantern) return false;
    if (!state.hasPaperLantern) return false;
    Inventory.removeItem(state, 'paperlantern');
    Inventory.addItem(state, { id: 'litlantern', name: 'Lit Lantern', icon: 'lantern' });
    state.hasPaperLantern = false;
    state.hasLitLantern = true;
    state.flags.litLantern = true;
    state.selected = state.inventory.findIndex((i) => i.id === 'litlantern');
    AudioFX.pluck(880);
    setTimeout(() => AudioFX.pluck(1100), 140);
    return true;
  },

  // Step 2 — River: only a lit lantern may go. It leaves the inventory and
  // the whole village lights up: solved.
  sendLantern(state) {
    if (state.solved || !state.hasLitLantern) return false;
    Inventory.removeItem(state, 'litlantern');
    state.hasLitLantern = false;
    state.solved = true;
    state.flags.sentLantern = true;
    state.selected = -1;
    AudioFX.chime();
    return true;
  },

  // The router: a hotspot click means "use the selected item here" when an
  // item is selected, otherwise "look / talk". Returns the dialogue line.
  useHotspot(id, state) {
    const sel = Inventory.selectedItem(state);
    if (id === 'paper') {
      this.takePaper(state);
      return Dialogue.forHotspot('paper', state);
    }
    if (id === 'brazier') {
      if (sel && sel.id === 'paperlantern') {
        this.lightLantern(state);
        return Dialogue.lines.brazierLit;
      }
      if (state.hasLitLantern) return Dialogue.lines.brazierLit;
      return Dialogue.lines.brazierNoLantern;
    }
    if (id === 'river') {
      if (sel && sel.id === 'litlantern') {
        this.sendLantern(state);
        return Dialogue.lines.solved;
      }
      if (state.hasPaperLantern) return Dialogue.lines.riverPaperOnly;
      if (state.hasLitLantern) {
        // Lit lantern in hand but not selected: nudge the player to select it.
        return 'Narator: "Lampionmu sudah menyala — pilih di inventory, lalu klik sungai."';
      }
      return Dialogue.lines.riverNoLantern;
    }
    return Dialogue.lines.meiIdle;
  },
};
