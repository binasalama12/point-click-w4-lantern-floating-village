// inventory.js — the strip at the bottom of the screen: two starting objects,
// a third earned mid-puzzle, click-to-select, keys 1/2/3. Selection is the
// only way to "use" an item on a hotspot, so the strip is the puzzle's verb.
'use strict';

const Inventory = {
  // Slot geometry: three slots, starting right of the strip's label.
  slots: [
    { x: 170, y: 648, w: 150, h: 56 },
    { x: 332, y: 648, w: 150, h: 56 },
    { x: 494, y: 648, w: 150, h: 56 },
  ],

  // Items are plain objects: id, name, and a tiny drawn icon key.
  startingItems() {
    return [
      { id: 'paper', name: 'Blank Paper', icon: 'paper' },
      { id: 'candle', name: 'Unlit Candle', icon: 'candle' },
    ];
  },

  addItem(state, item) {
    if (!state.inventory.some((i) => i.id === item.id)) state.inventory.push(item);
  },

  removeItem(state, id) {
    state.inventory = state.inventory.filter((i) => i.id !== id);
  },

  has(state, id) {
    return state.inventory.some((i) => i.id === id);
  },

  selectedItem(state) {
    return state.selected >= 0 ? state.inventory[state.selected] ?? null : null;
  },

  slotAt(x, y) {
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) return i;
    }
    return -1;
  },

  // A small icon per item, drawn inside its slot.
  drawIcon(ctx, icon, x, y, lit) {
    ctx.save();
    ctx.translate(x, y);
    if (icon === 'paper') {
      ctx.fillStyle = '#f3e6c8';
      ctx.fillRect(-12, -14, 24, 28);
      ctx.strokeStyle = '#b3402e'; ctx.lineWidth = 2;
      ctx.strokeRect(-12, -14, 24, 28);
      ctx.beginPath(); ctx.moveTo(-7, -5); ctx.lineTo(7, -5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, 2); ctx.lineTo(7, 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-7, 9); ctx.lineTo(3, 9); ctx.stroke();
    } else if (icon === 'candle') {
      ctx.fillStyle = '#f3e6c8';
      ctx.fillRect(-5, -8, 10, 22);
      ctx.fillStyle = '#ffc857';
      ctx.fillRect(-2, -14, 4, 6);
      if (lit) {
        ctx.fillStyle = '#ffd98a';
        ctx.beginPath(); ctx.ellipse(0, -18, 5, 8, 0, 0, Math.PI * 2); ctx.fill();
      }
    } else if (icon === 'lantern') {
      Art.drawLantern(ctx, 0, 0, 0.5, lit, 0);
    }
    ctx.restore();
  },

  draw(ctx, state) {
    ctx.save();
    // Strip background.
    ctx.fillStyle = 'rgba(8, 42, 46, 0.96)';
    ctx.fillRect(0, 640, 1280, 80);
    ctx.fillStyle = 'rgba(255, 200, 87, 0.35)';
    ctx.fillRect(0, 640, 1280, 2);
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = '#7fe0c3';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', 24, 676);
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i];
      const item = state.inventory[i];
      const selected = state.selected === i;
      ctx.fillStyle = selected ? 'rgba(255, 200, 87, 0.28)' : 'rgba(23, 96, 106, 0.6)';
      ctx.beginPath(); ctx.roundRect(s.x, s.y, s.w, s.h, 8); ctx.fill();
      ctx.strokeStyle = selected ? '#ffc857' : 'rgba(127, 224, 195, 0.5)';
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
      if (item) {
        this.drawIcon(ctx, item.icon, s.x + 26, s.y + 30, item.id === 'litlantern');
        ctx.font = 'bold 16px Georgia, serif';
        ctx.fillStyle = selected ? '#ffe9a3' : '#dff7ef';
        ctx.fillText(item.name, s.x + 50, s.y + 24);
        ctx.font = '13px Georgia, serif';
        ctx.fillStyle = 'rgba(223, 247, 239, 0.65)';
        ctx.fillText(selected ? 'selected' : `press ${i + 1}`, s.x + 50, s.y + 44);
      } else {
        ctx.font = '14px Georgia, serif';
        ctx.fillStyle = 'rgba(223, 247, 239, 0.4)';
        ctx.fillText('— empty —', s.x + 18, s.y + 30);
      }
    }
    // Hint on the right side of the strip.
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = 'rgba(223, 247, 239, 0.75)';
    ctx.textAlign = 'right';
    ctx.fillText('Click an item, then click a hotspot to use it.  Esc closes dialogue.', 1256, 676);
    ctx.restore();
  },
};
