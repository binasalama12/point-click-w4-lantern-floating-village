// art.js — paints the whole Floating Lantern Village scene by hand on canvas.
// Every pixel comes from code below: gradient dusk sky, river, stilt houses,
// paper lanterns, stars. A tiny seeded generator keeps the static details
// identical on every load, so the four screenshots are reproducible.
'use strict';

// Seeded pseudo-random: same seed, same stars and ripples, every run.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const Art = {
  // Palette: teal dusk sky over a jade river, warm lantern gold on top.
  SKY_TOP: '#0d3b42',
  SKY_MID: '#17606a',
  SKY_LOW: '#2e8b7a',
  RIVER_TOP: '#1d7a6e',
  RIVER_LOW: '#0a3a3f',
  GOLD: '#ffc857',
  GOLD_DIM: '#e09a3a',
  JADE: '#7fe0c3',
  WOOD: '#6b4a2f',
  WOOD_DARK: '#4a2f1d',
  ROOF: '#274b43',

  // Precomputed static sparkle so the sky never flickers between frames.
  stars: [],
  ripples: [],
  fireflies: [],

  init() {
    const rnd = mulberry32(20261206);
    this.stars = [];
    for (let i = 0; i < 90; i++) {
      this.stars.push({ x: rnd() * 1280, y: rnd() * 260, r: 0.6 + rnd() * 1.6, a: 0.35 + rnd() * 0.6 });
    }
    this.ripples = [];
    for (let i = 0; i < 46; i++) {
      this.ripples.push({ x: rnd() * 1280, y: 470 + rnd() * 80, w: 30 + rnd() * 90, a: 0.10 + rnd() * 0.25 });
    }
    this.fireflies = [];
    for (let i = 0; i < 22; i++) {
      this.fireflies.push({ x: 60 + rnd() * 1160, y: 120 + rnd() * 300, p: rnd() * 6.28, s: 0.4 + rnd() * 0.8 });
    }
  },

  // A paper lantern: ribbed oval body, gold glow, little tassel.
  drawLantern(ctx, x, y, s, lit, t) {
    const glow = lit ? 0.85 : 0.35;
    ctx.save();
    ctx.translate(x, y + Math.sin(t * 1.3 + x * 0.01) * 3 * s);
    if (lit) {
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 62 * s);
      g.addColorStop(0, 'rgba(255, 200, 87, 0.55)');
      g.addColorStop(1, 'rgba(255, 200, 87, 0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(0, 0, 62 * s, 0, Math.PI * 2); ctx.fill();
    }
    // Body: warm paper oval with rib lines.
    ctx.fillStyle = lit ? '#ffd98a' : '#e8b96a';
    ctx.beginPath(); ctx.ellipse(0, 0, 20 * s, 26 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160, 90, 20, 0.55)';
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(0, 0, 20 * s, 26 * s, 0, -0.9 + i * 0.45, -0.9 + i * 0.45 + 0.001);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-18 * s, i * 10 * s); ctx.lineTo(18 * s, i * 10 * s); ctx.stroke();
    }
    // Caps and tassel.
    ctx.fillStyle = '#b3402e';
    ctx.fillRect(-9 * s, -30 * s, 18 * s, 7 * s);
    ctx.fillRect(-9 * s, 23 * s, 18 * s, 7 * s);
    ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(0, 30 * s); ctx.lineTo(0, 42 * s); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(0, 0, 5 * s * glow + 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  // One stilt house: dark wooden body, glowing window, curved roof.
  drawHouse(ctx, x, y, w, h, litWindows) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = this.WOOD_DARK;
    ctx.fillRect(-w / 2, 0, w, h); // stilts
    ctx.fillRect(-w / 2, -14, 6, h + 14);
    ctx.fillRect(w / 2 - 6, -14, 6, h + 14);
    ctx.fillStyle = this.WOOD;
    ctx.fillRect(-w / 2 - 6, -h - 46, w + 12, 52); // body
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
    ctx.strokeRect(-w / 2 - 6, -h - 46, w + 12, 52);
    // Curved roof.
    ctx.fillStyle = this.ROOF;
    ctx.beginPath();
    ctx.moveTo(-w / 2 - 16, -h - 44);
    ctx.quadraticCurveTo(0, -h - 96, w / 2 + 16, -h - 44);
    ctx.quadraticCurveTo(0, -h - 58, -w / 2 - 16, -h - 44);
    ctx.fill();
    // Windows glow warm.
    for (const wx of litWindows) {
      ctx.fillStyle = '#ffdf8a';
      ctx.fillRect(wx - 9, -h - 34, 18, 20);
      ctx.strokeStyle = '#4a2f1d'; ctx.lineWidth = 2;
      ctx.strokeRect(wx - 9, -h - 34, 18, 20);
      ctx.beginPath(); ctx.moveTo(wx, -h - 34); ctx.lineTo(wx, -h - 14); ctx.stroke();
    }
    ctx.restore();
  },

  // The full backdrop: sky, moon, village row, river, dock planks.
  drawScene(ctx, state, t) {
    const W = 1280, H = 560;
    // Dusk sky.
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (state.solved) {
      sky.addColorStop(0, '#0a2e3d'); sky.addColorStop(0.55, '#14586b'); sky.addColorStop(1, '#2e8b7a');
    } else {
      sky.addColorStop(0, this.SKY_TOP); sky.addColorStop(0.55, this.SKY_MID); sky.addColorStop(1, this.SKY_LOW);
    }
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // Stars.
    for (const s of this.stars) {
      ctx.globalAlpha = s.a * (0.7 + 0.3 * Math.sin(t * 0.8 + s.x));
      ctx.fillStyle = '#dff7ef';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Moon with halo.
    const mg = ctx.createRadialGradient(1090, 90, 10, 1090, 90, 90);
    mg.addColorStop(0, 'rgba(255, 244, 200, 0.5)'); mg.addColorStop(1, 'rgba(255, 244, 200, 0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(1090, 90, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(1090, 90, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(220, 190, 120, 0.5)';
    ctx.beginPath(); ctx.arc(1080, 82, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1102, 100, 5, 0, Math.PI * 2); ctx.fill();

    // Far bank silhouette.
    ctx.fillStyle = '#0f2f33';
    ctx.beginPath(); ctx.moveTo(0, 330);
    ctx.quadraticCurveTo(220, 290, 420, 320);
    ctx.quadraticCurveTo(700, 350, 900, 315);
    ctx.quadraticCurveTo(1120, 285, 1280, 320);
    ctx.lineTo(1280, 420); ctx.lineTo(0, 420); ctx.closePath(); ctx.fill();

    // Stilt houses along the far bank.
    this.drawHouse(ctx, 150, 330, 130, 34, [-34, 30]);
    this.drawHouse(ctx, 330, 322, 110, 30, [-24]);
    this.drawHouse(ctx, 760, 326, 140, 36, [-40, 8, 44]);
    this.drawHouse(ctx, 1010, 322, 120, 30, [-28, 26]);
    this.drawHouse(ctx, 1180, 330, 110, 32, [0]);

    // Hanging lanterns strung between the houses.
    for (const lx of [230, 420, 560, 690, 880, 960, 1120]) {
      ctx.strokeStyle = 'rgba(20, 40, 40, 0.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(lx - 40, 300); ctx.quadraticCurveTo(lx, 316, lx + 40, 300); ctx.stroke();
      this.drawLantern(ctx, lx, 322, 0.55, true, t);
    }

    // River: teal band with light ripples and moon reflection.
    const river = ctx.createLinearGradient(0, 420, 0, H);
    river.addColorStop(0, this.RIVER_TOP); river.addColorStop(1, this.RIVER_LOW);
    ctx.fillStyle = river; ctx.fillRect(0, 420, W, H - 420);
    ctx.fillStyle = 'rgba(255, 243, 196, 0.16)';
    for (let i = 0; i < 8; i++) {
      const ry = 440 + i * 14;
      ctx.fillRect(1052 - i * 4, ry, 76 - i * 6, 3);
    }
    ctx.strokeStyle = 'rgba(200, 255, 235, 0.5)'; ctx.lineWidth = 2;
    for (const r of this.ripples) {
      ctx.globalAlpha = r.a;
      ctx.beginPath(); ctx.ellipse(r.x, r.y, r.w, 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Fireflies drifting over the water.
    for (const f of this.fireflies) {
      const fy = f.y + Math.sin(t * f.s + f.p) * 10;
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(t * 2 + f.p);
      ctx.fillStyle = '#ffe9a3';
      ctx.beginPath(); ctx.arc(f.x, fy, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Wooden dock planks along the bottom of the scene.
    ctx.fillStyle = '#5d3d24';
    ctx.fillRect(0, 500, 1280, 60);
    ctx.fillStyle = '#6b4a2f';
    for (let x = 0; x < 1280; x += 64) ctx.fillRect(x + 2, 502, 60, 56);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
    for (let x = 0; x <= 1280; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x, 560); ctx.stroke();
    }

    // Solved: the sky fills with rising lanterns the whole village set loose.
    if (state.solved) {
      for (let i = 0; i < 14; i++) {
        const lx = 90 + i * 88;
        const ly = 300 - ((t * 14 + i * 53) % 260);
        this.drawLantern(ctx, lx, ly, 0.6, true, t + i);
      }
    }
  },
};
