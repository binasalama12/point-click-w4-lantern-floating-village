// dialogue.js — every line the game speaks, and the little choice menu that
// appears when Mei has something to ask. Lines are picked from the state, so
// the NPC always answers with what the player has actually done.
'use strict';

const Dialogue = {
  // The opening line, shown on the cover shot.
  opening: 'Mei: "Selamat datang di desa lampion! Malam festival hampir tiba — bantu aku menyalakan satu lampion untuk sungai?"',

  // Lines per moment; npc.js chooses between them using the memory flags.
  lines: {
    paperFirst: 'Mei: "Kertas lampion itu untukmu. Lipat dengan hati-hati — kertasnya tipis, tapi wish yang dibawa harus kuat."',
    paperAgain: 'Mei: "Kau sudah membawa kertas lampion. Nyalakan di brazier, lalu kirim ke sungai."',
    brazierNoLantern: 'Narator: "Api brazier menari. Kau butuh lampion kertas dulu — ambil di Paper Stall."',
    brazierLit: 'Mei: "Lihat! Lampionmu menyala — hangat dan terang. Sekarang, kirim ke sungai sebelum apinya padam."',
    riverNoLantern: 'Narator: "Sungai mengalir tenang. Lampion yang menyala akan membawanya jauh — kau belum punya."',
    riverPaperOnly: 'Narator: "Lampion kertas tanpa api akan tenggelam. Nyalakan dulu di brazier."',
    solved: 'Mei: "Lihat — lampionmu mengambang, bergabung dengan seribu cahaya desa. Malam ini, wish-mu ikut mengalir. Terima kasih, traveller."',
    meiIdle: 'Mei: "Desa ini terapung di atas sungai, dan setiap lampion membawa satu wish. Malam ini giliranmu."',
    meiRemembersPaper: 'Mei: "Kau sudah membawa kertas lampion dari stall-ku — aku ingat tanganmu yang hati-hati melipatnya."',
    meiRemembersLit: 'Mei: "Lampionmu sudah menyala! Aku masih ingat saat apinya pertama kali menyala di tanganmu."',
    choiceAsk: 'Kamu: "Kenapa lampion dilepas ke sungai, Mei?"',
    choiceAskAnswer: 'Mei: "Sungai membawa wish ke laut, dan laut membawanya ke siapa pun yang membutuhkan. Satu lampion, satu wish, satu desa."',
    choiceThanks: 'Kamu: "Terima kasih, Mei. Aku akan menyalakannya."',
    choiceThanksAnswer: 'Mei: "Hati-hati dengan apinya, ya. Dan jangan lupa wish-mu saat melepasnya."',
  },

  // Two choices offered after the player first talks to Mei with the paper.
  choices: [
    { id: 'ask', label: '“Kenapa lampion dilepas ke sungai?”', answer: 'choiceAskAnswer' },
    { id: 'thanks', label: '“Terima kasih, Mei.”', answer: 'choiceThanksAnswer' },
  ],

  // Pick the line for a hotspot click, given the current flags.
  forHotspot(id, state) {
    if (id === 'paper') {
      return state.hasPaperLantern || state.hasLitLantern || state.solved
        ? this.lines.paperAgain : this.lines.paperFirst;
    }
    if (id === 'brazier') {
      if (state.solved) return this.lines.solved;
      if (state.hasLitLantern) return this.lines.brazierLit;
      return this.lines.brazierNoLantern;
    }
    if (id === 'river') {
      if (state.solved) return this.lines.solved;
      if (state.hasLitLantern) return this.lines.solved;
      if (state.hasPaperLantern) return this.lines.riverPaperOnly;
      return this.lines.riverNoLantern;
    }
    return this.lines.meiIdle;
  },
};
