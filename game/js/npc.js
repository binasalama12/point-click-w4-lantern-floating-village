// npc.js — Mei's memory. She is not a vending machine: what she says depends
// on what the player has already done, tracked in small boolean flags on the
// shared state. The dialogue shot proves it by quoting the paper she saw
// the player take.
'use strict';

const Npc = {
  name: 'Mei, the lantern-maker',

  // Mei's line when the player clicks on her directly (not a hotspot).
  // She remembers, in order: the lit lantern, then the paper, then nothing yet.
  lineFor(state) {
    if (state.solved) return Dialogue.lines.solved;
    if (state.hasLitLantern) return Dialogue.lines.meiRemembersLit;
    if (state.hasPaperLantern) return Dialogue.lines.meiRemembersPaper;
    return Dialogue.lines.meiIdle;
  },

  // After the first paper is taken, talking to Mei opens the two choices.
  // Before that she just greets; after the puzzle is solved she celebrates.
  offersChoices(state) {
    return state.hasPaperLantern && !state.hasLitLantern && !state.solved;
  },

  // NPC hit area: a generous circle around Mei's sprite.
  hitAt(x, y) {
    const dx = x - Scenes.npcPos.x;
    const dy = y - (Scenes.npcPos.y - 60);
    return dx * dx + dy * dy < 70 * 70;
  },
};
