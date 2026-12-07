// sprites.js — the two people of the village, drawn as bold canvas silhouettes
// so each reads at a glance: the travelling player with a satchel, and Mei,
// the lantern-maker, in her teal apron with a paper lantern in hand.
'use strict';

const Sprites = {
  // The player: a small traveller in a jade cloak, satchel at the hip, holding
  // whatever lantern state the puzzle is in (none / paper / lit).
  drawPlayer(ctx, x, y, state, t) {
    const bob = Math.sin(t * 2) * 1.5;
    ctx.save();
    ctx.translate(x, y + bob);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Cloak: jade trapezoid with a warm hem.
    ctx.fillStyle = '#2f8f7a';
    ctx.beginPath();
    ctx.moveTo(-16, -72); ctx.lineTo(16, -72);
    ctx.lineTo(24, -2); ctx.lineTo(-24, -2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffc857';
    ctx.fillRect(-24, -8, 48, 5);
    // Belt + satchel.
    ctx.fillStyle = '#4a2f1d'; ctx.fillRect(-16, -46, 32, 6);
    ctx.fillStyle = '#8a5a33'; ctx.fillRect(14, -44, 16, 18);
    ctx.fillStyle = '#ffc857'; ctx.fillRect(19, -40, 6, 6);
    // Head: warm skin, dark hair bun, straw hat brim.
    ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(0, -86, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1d12';
    ctx.beginPath(); ctx.arc(0, -90, 13, Math.PI, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -102, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9b36a';
    ctx.beginPath(); ctx.ellipse(0, -96, 24, 5, 0, 0, Math.PI * 2); ctx.fill();
    // Arm reaching toward the stall, holding the lantern when we have one.
    ctx.strokeStyle = '#2f8f7a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, -62); ctx.lineTo(30, -48); ctx.stroke();
    if (state.hasLitLantern) {
      Art.drawLantern(ctx, 34, -34, 0.55, true, t);
    } else if (state.hasPaperLantern) {
      Art.drawLantern(ctx, 34, -34, 0.55, false, t);
    }
    ctx.restore();
  },

  // Mei, the lantern-maker: tall teal apron, hair pinned up, red ribbon,
  // a paper lantern cradled in one arm, warm smile.
  drawMei(ctx, x, y, state, t) {
    const sway = Math.sin(t * 1.2) * 2;
    ctx.save();
    ctx.translate(x + sway, y);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 2, 28, 7, 0, 0, Math.PI * 2); ctx.fill();
    // Long dress, teal with jade trim.
    ctx.fillStyle = '#14655a';
    ctx.beginPath();
    ctx.moveTo(-18, -96); ctx.lineTo(18, -96);
    ctx.lineTo(30, -2); ctx.lineTo(-30, -2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7fe0c3';
    ctx.fillRect(-30, -8, 60, 4);
    // Apron front, cream with a red knot.
    ctx.fillStyle = '#f3e6c8';
    ctx.beginPath();
    ctx.moveTo(-12, -92); ctx.lineTo(12, -92); ctx.lineTo(16, -30); ctx.lineTo(-16, -30);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b3402e'; ctx.fillRect(-4, -52, 8, 8);
    // Arms: one cradles a lantern, one rests on the stall edge.
    ctx.strokeStyle = '#14655a'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-14, -84); ctx.lineTo(-32, -58); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -84); ctx.lineTo(30, -60); ctx.stroke();
    Art.drawLantern(ctx, 38, -52, 0.5, state.solved, t);
    // Head: skin, pinned-up hair, red ribbon, smile.
    ctx.fillStyle = '#f6d3a5'; ctx.beginPath(); ctx.arc(0, -110, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d1410';
    ctx.beginPath(); ctx.arc(0, -114, 14, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(-11, -122, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, -122, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b3402e';
    ctx.beginPath(); ctx.moveTo(-4, -126); ctx.lineTo(4, -126); ctx.lineTo(0, -118); ctx.closePath(); ctx.fill();
    // Eyes + smile.
    ctx.fillStyle = '#1d1410';
    ctx.beginPath(); ctx.arc(-5, -110, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(5, -110, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#8a4a2a'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -105, 5, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.restore();
  },

  // The little paper lantern once it is set loose on the river: drifts right,
  // bobbing, glowing — the solved scene's proof.
  drawRiverLantern(ctx, x, y, t) {
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.6) * 4);
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 70);
    g.addColorStop(0, 'rgba(255, 200, 87, 0.6)');
    g.addColorStop(1, 'rgba(255, 200, 87, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -8, 70, 0, Math.PI * 2); ctx.fill();
    // Reflection shimmer on the water under it.
    ctx.fillStyle = 'rgba(255, 200, 87, 0.25)';
    ctx.fillRect(-16, 14, 32, 4);
    ctx.fillRect(-10, 22, 20, 3);
    Art.drawLantern(ctx, 0, 0, 0.8, true, t);
    ctx.restore();
  },
};
