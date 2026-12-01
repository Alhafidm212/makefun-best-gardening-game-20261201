// Screenshot poses: ?shot=<name>&seed=<n> arranges a fixed, attractive scene
// and marks window.__shotReady once it has been rendered, so the screenshot
// tool can capture it. Without a shot param the game starts on the title.
import { CROPS } from './config.js';
import { plotCenter } from './world.js';

function plantAt(w, col, row, cropId, growth) {
  const p = w.plots[row * 10 + col];
  p.crop = cropId;
  p.growth = growth;
  p.wet = 5;
}

export function applyShot(w) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed') || '7');

  if (shot === 'title') {
    w.mode = 'title';
    plantAt(w, 1, 1, 'carrot', CROPS.carrot.growSeconds);
    plantAt(w, 3, 2, 'tomato', CROPS.tomato.growSeconds * 0.6);
    plantAt(w, 5, 1, 'pumpkin', CROPS.pumpkin.growSeconds * 0.5);
    plantAt(w, 7, 3, 'carrot', CROPS.carrot.growSeconds * 0.8);
    const c = plotCenter(4, 4);
    w.player.x = c.x;
    w.player.y = c.y + 40;
  } else if (shot === 'plant') {
    w.mode = 'play';
    w.coins = 24;
    w.earned = 14;
    plantAt(w, 0, 0, 'carrot', 4);
    plantAt(w, 1, 0, 'carrot', 8);
    plantAt(w, 2, 0, 'tomato', 10);
    plantAt(w, 0, 1, 'tomato', 20);
    plantAt(w, 1, 1, 'pumpkin', 18);
    plantAt(w, 3, 2, 'carrot', CROPS.carrot.growSeconds);
    const c = plotCenter(2, 1);
    w.player.x = c.x + 10;
    w.player.y = c.y + 46;
  } else if (shot === 'water') {
    w.mode = 'play';
    w.coins = 31;
    w.earned = 21;
    w.water = 4;
    plantAt(w, 4, 2, 'tomato', 22);
    plantAt(w, 5, 2, 'tomato', 28);
    plantAt(w, 6, 2, 'pumpkin', 40);
    plantAt(w, 4, 3, 'carrot', CROPS.carrot.growSeconds);
    plantAt(w, 3, 1, 'carrot', 12);
    const c = plotCenter(5, 2);
    w.player.x = c.x;
    w.player.y = c.y + 48;
    w.player.facing = 1;
    w.message = 'Watered';
    w.messageTimer = 3;
  } else if (shot === 'harvest') {
    w.mode = 'play';
    w.coins = 132;
    w.earned = 122;
    w.harvests = 14;
    plantAt(w, 2, 1, 'pumpkin', CROPS.pumpkin.growSeconds);
    plantAt(w, 3, 1, 'pumpkin', CROPS.pumpkin.growSeconds);
    plantAt(w, 4, 1, 'tomato', CROPS.tomato.growSeconds);
    plantAt(w, 5, 1, 'tomato', CROPS.tomato.growSeconds);
    plantAt(w, 2, 2, 'carrot', CROPS.carrot.growSeconds);
    plantAt(w, 3, 2, 'carrot', CROPS.carrot.growSeconds);
    plantAt(w, 6, 3, 'tomato', 30);
    plantAt(w, 7, 2, 'pumpkin', 45);
    const c = plotCenter(3, 2);
    w.player.x = c.x + 8;
    w.player.y = c.y + 46;
    w.message = 'Harvested Pumpkin (+25 coins)';
    w.messageTimer = 3;
  } else {
    return false;
  }
  // Keep the seed visible in the world for reproducibility.
  w.seed = seed;
  return true;
}
