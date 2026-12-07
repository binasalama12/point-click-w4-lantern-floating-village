// scenes.js — the village layout: where the three hotspots sit, what they are
// called, and how each one draws itself (label plate, icon, highlight ring).
// Hotspot geometry is the single source of truth for clicks and for drawing.
'use strict';

const Scenes = {
  W: 1280,
  H: 720,
  SCENE_H: 560,

  // The three usable hotspots. Each has a rect, a big label, and a draw hook.
  hotspots: [
    {
      id: 'paper',
      label: 'Paper Stall',
      sub: 'rice paper & frames',
      x: 120, y: 330, w: 220, h: 170,
      hint: 'Mei folds lanterns here.',
    },
    {
      id: 'brazier',
      label: 'Candle Brazier',
      sub: 'a steady festival flame',
      x: 560, y: 300, w: 200, h: 200,
      hint: 'Light a lantern at the flame.',
    },
    {
      id: 'river',
      label: 'The River',
      sub: 'send a lantern downstream',
      x: 960, y: 400, w: 280, h: 120,
      hint: 'The river carries wishes away.',
    },
  ],

  // Mei stands beside the brazier; the player stands by the paper stall.
  npcPos: { x: 880, y: 500 },
  playerPos: { x: 330, y: 500 },

  at(x, y) {
    for (const h of this.hotspots) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  },

  // A hotspot's painted look: dashed gold frame, label plate, small icon.
  drawHotspot(ctx, h, state, t, highlighted) {
    const pulse = highlighted ? 0.65 + 0.35 * Math.sin(t * 3) : 0;
    ctx.save();
    if (highlighted) {
      ctx.strokeStyle = `rgba(255, 200, 87, ${0.55 + pulse * 0.4})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 6]);
      ctx.strokeRect(h.x - 6, h.y - 6, h.w + 12, h.h + 12);
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = 'rgba(255, 232, 170, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.setLineDash([]);
    }
    // Label plate above the hotspot: dark teal, gold text, big and readable.
    const label = h.label;
    ctx.font = 'bold 24px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const px = h.x + h.w / 2 - tw / 2 - 14;
    const py = h.y - 46;
    ctx.fillStyle = 'rgba(8, 42, 46, 0.92)';
    ctx.beginPath();
    ctx.roundRect(px, py, tw + 28, 36, 8);
    ctx.fill();
    ctx.strokeStyle = highlighted ? '#ffc857' : 'rgba(255, 200, 87, 0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a3';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(label, px + 14, py + 19);
    // Small sub-label under the plate.
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = 'rgba(223, 247, 239, 0.9)';
    ctx.textAlign = 'center';
    ctx.fillText(h.sub, h.x + h.w / 2, py + 52);
    ctx.restore();
  },

  // The paper stall's props: stacked rice paper, folded frames, ink pot.
  drawPaperStall(ctx, state, t) {
    ctx.save();
    ctx.translate(230, 470);
    // Table.
    ctx.fillStyle = '#5d3d24'; ctx.fillRect(-95, -18, 190, 18);
    ctx.fillStyle = '#4a2f1d'; ctx.fillRect(-88, 0, 10, 30); ctx.fillRect(78, 0, 10, 30);
    // Stack of rice paper sheets.
    ctx.fillStyle = '#f3e6c8';
    for (let i = 0; i < 5; i++) ctx.fillRect(-70 + i * 2, -34 - i * 3, 60, 3);
    // A folded lantern frame.
    ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(40, -34, 26, 18, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -34); ctx.lineTo(66, -34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(40, -52); ctx.lineTo(40, -16); ctx.stroke();
    // Ink pot + brush.
    ctx.fillStyle = '#1d1410'; ctx.beginPath(); ctx.arc(78, -26, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(78, -30); ctx.lineTo(92, -52); ctx.stroke();
    ctx.restore();
    if (!state.hasPaperLantern && !state.hasLitLantern && !state.solved) {
      // One fresh sheet glints until the player takes it.
      const a = 0.5 + 0.4 * Math.sin(t * 3);
      ctx.fillStyle = `rgba(255, 233, 163, ${a})`;
      ctx.beginPath(); ctx.arc(185, 428, 8, 0, Math.PI * 2); ctx.fill();
    }
  },

  // The brazier: stone bowl on a tripod, a live flame, candles waiting.
  drawBrazier(ctx, state, t) {
    ctx.save();
    ctx.translate(660, 470);
    // Tripod legs.
    ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(-26, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(26, 30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 32); ctx.stroke();
    // Stone bowl.
    ctx.fillStyle = '#5a5a52';
    ctx.beginPath(); ctx.ellipse(0, -12, 46, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3d3d38';
    ctx.beginPath(); ctx.ellipse(0, -16, 40, 10, 0, 0, Math.PI * 2); ctx.fill();
    // Flame: two flickering tongues.
    const f = 1 + 0.18 * Math.sin(t * 9) + 0.1 * Math.sin(t * 17);
    const fg = ctx.createRadialGradient(0, -52, 2, 0, -52, 44 * f);
    fg.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
    fg.addColorStop(0.5, 'rgba(255, 160, 60, 0.7)');
    fg.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.arc(0, -52, 44 * f, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(0, -92 * f);
    ctx.quadraticCurveTo(14, -60, 8, -38);
    ctx.quadraticCurveTo(0, -30, -8, -38);
    ctx.quadraticCurveTo(-14, -60, 0, -92 * f);
    ctx.fill();
    // Spare candles leaning on the bowl.
    ctx.fillStyle = '#f3e6c8';
    ctx.fillRect(-58, -34, 7, 34); ctx.fillRect(52, -30, 7, 30);
    ctx.fillStyle = '#ffb347';
    ctx.fillRect(-56, -38, 3, 5); ctx.fillRect(54, -34, 3, 5);
    ctx.restore();
  },

  // The river hotspot's painted cue: a small wooden jetty + floating petals.
  drawRiverCue(ctx, state, t) {
    ctx.save();
    // Jetty planks reaching into the water.
    ctx.fillStyle = '#5d3d24';
    ctx.fillRect(990, 470, 190, 14);
    ctx.fillStyle = '#6b4a2f';
    for (let x = 990; x < 1180; x += 38) ctx.fillRect(x + 2, 472, 34, 10);
    // Petals drifting downstream.
    ctx.fillStyle = 'rgba(255, 170, 190, 0.8)';
    for (let i = 0; i < 6; i++) {
      const px = 1000 + ((t * 22 + i * 47) % 220);
      const py = 500 + Math.sin(t * 1.5 + i) * 4 + i * 3;
      ctx.beginPath(); ctx.ellipse(px, py, 5, 3, 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
};
