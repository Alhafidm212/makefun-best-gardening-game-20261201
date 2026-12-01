// Sprout Valley — entry point. Runs the game loop, wires input to the world,
// and signals screenshot readiness for posed shots.
import { VIEW_W, VIEW_H } from './config.js';
import { newWorld, update, interact, buySeed, selectCrop, startGame } from './world.js';
import { newInput, attachInput } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '7');
const world = newWorld(seed);
const input = newInput();
attachInput(input);

const posed = applyShot(world);

let last = performance.now();
let shotMarked = false;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;

  if (input.start) {
    input.start = false;
    if (world.mode === 'title' || world.mode === 'won') startGame(world);
  }
  if (input.select) {
    selectCrop(world, input.select);
    input.select = null;
  }
  if (input.buy) {
    input.buy = false;
    buySeed(world);
  }
  if (input.interact) {
    input.interact = false;
    interact(world);
  }

  update(world, dt, input);
  render(ctx, world);

  if (posed && !shotMarked) {
    shotMarked = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
