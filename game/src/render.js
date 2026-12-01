// Sprout Valley — canvas rendering. Draws the lawn, pond, plots, crops by
// growth stage, the gardener, the HUD, and the title / win overlays.
import {
  VIEW_W,
  VIEW_H,
  COLS,
  ROWS,
  PLOT,
  GRID_X,
  GRID_Y,
  DAY_SECONDS,
  NIGHT_SECONDS,
  GOAL_COINS,
  GOAL_DAY,
  CAN_MAX,
  CROPS,
  CROP_ORDER,
  POND,
} from './config.js';
import { isNight, plotCenter } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCrop(ctx, p, cx, cy) {
  const crop = CROPS[p.crop];
  const frac = Math.min(1, p.growth / crop.growSeconds);
  if (frac < 0.35) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.sprout;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 8);
    ctx.quadraticCurveTo(cx - 8, cy - 2, cx - 10, cy - 10);
    ctx.moveTo(cx, cy + 8);
    ctx.quadraticCurveTo(cx + 8, cy - 2, cx + 10, cy - 10);
    ctx.stroke();
  } else if (frac < 1) {
    // Bushy plant.
    ctx.fillStyle = crop.sprout;
    ctx.beginPath();
    ctx.arc(cx - 8, cy, 9, 0, Math.PI * 2);
    ctx.arc(cx + 8, cy, 9, 0, Math.PI * 2);
    ctx.arc(cx, cy - 8, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.ripe;
    ctx.beginPath();
    ctx.arc(cx, cy + 2, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Ripe: the produce itself, with a glow ring so it is easy to spot.
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, Math.PI * 2);
    ctx.stroke();
    if (p.crop === 'carrot') {
      ctx.fillStyle = crop.ripe;
      ctx.beginPath();
      ctx.moveTo(cx - 9, cy - 8);
      ctx.lineTo(cx + 9, cy - 8);
      ctx.lineTo(cx, cy + 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#2f8f2f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx - 5, cy - 16);
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 5, cy - 16);
      ctx.stroke();
    } else if (p.crop === 'tomato') {
      ctx.fillStyle = crop.ripe;
      ctx.beginPath();
      ctx.arc(cx - 7, cy - 2, 8, 0, Math.PI * 2);
      ctx.arc(cx + 7, cy - 2, 8, 0, Math.PI * 2);
      ctx.arc(cx, cy - 9, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2f8f2f';
      ctx.fillRect(cx - 2, cy - 16, 4, 6);
    } else {
      ctx.fillStyle = crop.ripe;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, 15, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c25e00';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx, cy + 12);
      ctx.stroke();
    }
  }
  // Growth bar under the crop.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(cx - 16, cy + 22, 32, 4);
  ctx.fillStyle = frac >= 1 ? '#ffd60a' : '#7ee081';
  ctx.fillRect(cx - 16, cy + 22, 32 * frac, 4);
}

function drawPlot(ctx, p) {
  const { x, y } = plotCenter(p.col, p.row);
  ctx.fillStyle = p.wet > 0 ? '#5a3a22' : '#7a5230';
  roundRect(ctx, x - PLOT / 2 + 3, y - PLOT / 2 + 3, PLOT - 6, PLOT - 6, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();
  if (p.weed) {
    ctx.strokeStyle = '#8a5a00';
    ctx.lineWidth = 3;
    for (const [ox, oy] of [[-10, 6], [0, 8], [10, 6]]) {
      ctx.beginPath();
      ctx.moveTo(x + ox, y + oy + 8);
      ctx.quadraticCurveTo(x + ox - 4, y + oy - 6, x + ox - 8, y + oy - 12);
      ctx.moveTo(x + ox, y + oy + 8);
      ctx.quadraticCurveTo(x + ox + 4, y + oy - 6, x + ox + 8, y + oy - 12);
      ctx.stroke();
    }
  }
  if (p.crop) drawCrop(ctx, p, x, y);
  if (p.aphid) {
    ctx.fillStyle = '#1a1a1a';
    for (const [ox, oy] of [[-8, -14], [6, -18], [0, -8]]) {
      ctx.beginPath();
      ctx.arc(x + ox, y + oy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + 16, y - 18);
  }
}

function drawPond(ctx, t) {
  ctx.fillStyle = '#3fa7d6';
  ctx.beginPath();
  ctx.ellipse(POND.x, POND.y, POND.r, POND.r * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b7ba0';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  const wob = Math.sin(t * 1.4) * 6;
  ctx.beginPath();
  ctx.ellipse(POND.x - 10 + wob, POND.y - 26, 30, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('POND', POND.x, POND.y + 4);
  ctx.font = '12px sans-serif';
  ctx.fillText('press E to refill', POND.x, POND.y + 22);
}

function drawPlayer(ctx, w) {
  const { x, y } = w.player;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Body (overalls) and head.
  ctx.fillStyle = '#3a6ea5';
  roundRect(ctx, x - 12, y - 2, 24, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#f2c29b';
  ctx.beginPath();
  ctx.arc(x, y - 10, 11, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.ellipse(x, y - 16, 17, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 17, 8, Math.PI, 0);
  ctx.fill();
  // Watering can in the facing hand.
  ctx.fillStyle = '#8d99ae';
  const hx = x + 14 * w.player.facing;
  ctx.fillRect(hx - 5, y + 2, 10, 9);
  ctx.strokeStyle = '#8d99ae';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx + 5 * w.player.facing, y + 4);
  ctx.lineTo(hx + 11 * w.player.facing, y - 2);
  ctx.stroke();
}

function drawHud(ctx, w) {
  ctx.fillStyle = 'rgba(20, 40, 20, 0.85)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 Sprout Valley', 16, 40);
  ctx.font = '18px sans-serif';
  ctx.fillText(`🪙 ${w.coins} coins`, 250, 40);
  ctx.fillText(`Day ${w.day} / ${GOAL_DAY}`, 420, 40);
  // Day clock bar.
  const frac = Math.min(1, w.clock / (DAY_SECONDS + NIGHT_SECONDS));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.fillRect(560, 26, 180, 12);
  ctx.fillStyle = isNight(w) ? '#7b8cff' : '#ffd60a';
  ctx.fillRect(560, 26, 180 * frac, 12);
  ctx.fillStyle = '#fff';
  ctx.font = '14px sans-serif';
  ctx.fillText(isNight(w) ? 'Night' : 'Daylight', 750, 38);
  ctx.textAlign = 'right';
  ctx.font = '18px sans-serif';
  ctx.fillText(`Goal: 150 by day ${GOAL_DAY} · earned ${w.earned}`, VIEW_W - 16, 40);
  ctx.textAlign = 'left';

  // Bottom bar: seeds, water, harvests on the first row; controls on the second.
  ctx.fillStyle = 'rgba(20, 40, 20, 0.85)';
  ctx.fillRect(0, VIEW_H - 64, VIEW_W, 64);
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  let sx = 16;
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    const sel = w.selected === id;
    ctx.fillStyle = sel ? '#ffd60a' : '#fff';
    ctx.fillText(`${sel ? '▶ ' : ''}${id === 'carrot' ? '🥕' : id === 'tomato' ? '🍅' : '🎃'} ${c.name} x${w.seeds[id]}  (${c.seedCost}c)`, sx, VIEW_H - 38);
    sx += 240;
  }
  ctx.fillStyle = '#fff';
  ctx.fillText(`💧 Water ${w.water}/${CAN_MAX}`, sx + 10, VIEW_H - 38);
  ctx.fillText(`Harvests: ${w.harvests}`, sx + 170, VIEW_H - 38);
  ctx.fillStyle = '#cfe8cf';
  ctx.font = '14px sans-serif';
  ctx.fillText('WASD move · E plant / water / harvest · B buy seed · 1/2/3 pick crop', 16, VIEW_H - 14);

  if (w.message && w.messageTimer > 0) {
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    const tw = ctx.measureText(w.message).width + 28;
    roundRect(ctx, (VIEW_W - tw) / 2, 76, tw, 34, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(w.message, VIEW_W / 2, 98);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, w) {
  ctx.fillStyle = 'rgba(10, 30, 10, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('🌱 Sprout Valley', VIEW_W / 2, 220);
  ctx.font = '26px sans-serif';
  ctx.fillText('Grow the best garden — plant, water, harvest, repeat.', VIEW_W / 2, 268);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(`Earn ${GOAL_COINS} coins by the end of Day ${GOAL_DAY} to win the Harvest Festival.`, VIEW_W / 2, 310);
  ctx.fillStyle = '#fff';
  ctx.font = '18px sans-serif';
  ctx.fillText('WASD / arrows — walk     E — plant · water · harvest · clear weeds', VIEW_W / 2, 380);
  ctx.fillText('B — buy a seed of the selected crop     1 / 2 / 3 — pick carrot / tomato / pumpkin', VIEW_W / 2, 410);
  ctx.fillText('Refill the watering can at the pond. Pull weeds, clear aphids, keep crops wet.', VIEW_W / 2, 440);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = '#ffd60a';
  ctx.fillText(w.time % 1 < 0.6 ? 'Press Enter to start' : '', VIEW_W / 2, 520);
  ctx.textAlign = 'left';
}

function drawWon(ctx, w) {
  ctx.fillStyle = 'rgba(10, 30, 10, 0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd60a';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText('🎉 Harvest Festival!', VIEW_W / 2, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '24px sans-serif';
  ctx.fillText(`You earned ${w.earned} coins in ${w.harvests} harvests — the garden wins!`, VIEW_W / 2, 350);
  ctx.font = '18px sans-serif';
  ctx.fillText('Keep playing as long as you like. Press Enter to keep gardening.', VIEW_W / 2, 400);
  ctx.textAlign = 'left';
}

export function render(ctx, w) {
  // Lawn.
  ctx.fillStyle = '#69a84f';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#5d9a45';
  for (let gy = 0; gy < 8; gy++) {
    for (let gx = 0; gx < 14; gx++) {
      if ((gx + gy) % 2 === 0) ctx.fillRect(gx * 96, gy * 96, 48, 48);
    }
  }
  // Garden bed frame.
  ctx.fillStyle = '#8b5e34';
  roundRect(ctx, GRID_X - 14, GRID_Y - 14, COLS * PLOT + 28, ROWS * PLOT + 28, 12);
  ctx.fill();
  drawPond(ctx, w.time);
  for (const p of w.plots) drawPlot(ctx, p);
  // Fence posts along the top of the bed.
  ctx.fillStyle = '#a9713f';
  for (let i = 0; i <= COLS; i++) {
    ctx.fillRect(GRID_X - 14 + i * PLOT, GRID_Y - 26, 8, 16);
  }
  drawPlayer(ctx, w);
  // Night darkens the field (crops rest).
  if (isNight(w) && w.mode === 'play') {
    ctx.fillStyle = 'rgba(10, 10, 60, 0.35)';
    ctx.fillRect(0, 64, VIEW_W, VIEW_H - 128);
    ctx.fillStyle = '#ffe98a';
    for (let i = 0; i < 24; i++) {
      const fx = ((i * 173 + 41) % VIEW_W);
      const fy = 90 + ((i * 97 + 13) % 520);
      ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(w.time * 2 + i));
      ctx.beginPath();
      ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  drawHud(ctx, w);
  if (w.mode === 'title') drawTitle(ctx, w);
  if (w.mode === 'won') drawWon(ctx, w);
}
