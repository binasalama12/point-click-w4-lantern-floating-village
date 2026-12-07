// audio.js — tiny synthetic sound, no files: a soft pluck when an item is
// taken or lit, a little chime when the lantern goes down the river. All of
// it is lazy (created on the first real click) so screenshots stay silent
// and error-free, and every call is guarded.
'use strict';

const AudioFX = {
  ctx: null,
  muted: false,

  ensure() {
    if (this.ctx || this.muted) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { this.muted = true; return; }
      this.ctx = new AC();
    } catch (e) {
      this.muted = true;
    }
  },

  tone(freq, dur, type, gain) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      osc.connect(g); g.connect(this.ctx.destination);
      osc.start(); osc.stop(this.ctx.currentTime + dur);
    } catch (e) { /* sound is decoration; never break the game */ }
  },

  // One warm note for picking something up.
  pluck(freq) {
    this.tone(freq || 520, 0.35, 'triangle', 0.07);
  },

  // Three rising notes for the lantern going down the river.
  chime() {
    this.tone(523, 0.5, 'sine', 0.07);
    setTimeout(() => this.tone(659, 0.5, 'sine', 0.07), 160);
    setTimeout(() => this.tone(784, 0.8, 'sine', 0.08), 320);
  },
};
