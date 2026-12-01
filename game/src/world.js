// Sprout Valley — world state and rules. No drawing here, only simulation.
// A plot holds at most one crop; weeds and aphids are hazards that block it.
import {
  COLS,
  ROWS,
  PLOT,
  GRID_X,
  GRID_Y,
  DAY_SECONDS,
  NIGHT_SECONDS,
  GOAL_DAY,
  GOAL_COINS,
  CAN_MAX,
  WET_SECONDS,
  CROPS,
  WEED_EVERY,
  WEED_MAX,
  APHID_EVERY,
  APHID_MAX,
  PLAYER_SPEED,
  PLAYER_RADIUS,
  POND,
} from './config.js';
import { mulberry32, randInt } from './random.js';

export function plotCenter(col, row) {
  return { x: GRID_X + col * PLOT + PLOT / 2, y: GRID_Y + row * PLOT + PLOT / 2 };
}

export function newWorld(seed) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      plots.push({ col, row, crop: null, growth: 0, wet: 0, weed: false, aphid: false });
    }
  }
  return {
    rng,
    seed,
    mode: 'title', // title | play | won
    day: 1,
    clock: 0, // seconds into the current day+night cycle
    coins: 10,
    earned: 0,
    harvests: 0,
    seeds: { carrot: 3, tomato: 2, pumpkin: 1 },
    selected: 'carrot',
    water: CAN_MAX,
    plots,
    player: { x: GRID_X - 60, y: GRID_Y + ROWS * PLOT + 40, vx: 0, vy: 0, facing: 1 },
    weedTimer: WEED_EVERY,
    aphidTimer: APHID_EVERY,
    won: false,
    message: '',
    messageTimer: 0,
    time: 0,
  };
}

export function isNight(w) {
  return w.clock >= DAY_SECONDS;
}

export function cycleLength() {
  return DAY_SECONDS + NIGHT_SECONDS;
}

// The plot nearest to a point, or null when the point is far from any plot.
export function plotAt(w, x, y) {
  const col = Math.floor((x - GRID_X) / PLOT);
  const row = Math.floor((y - GRID_Y) / PLOT);
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  const c = plotCenter(col, row);
  const dx = x - c.x;
  const dy = y - c.y;
  if (dx * dx + dy * dy > (PLOT * 0.85) * (PLOT * 0.85)) return null;
  return w.plots[row * COLS + col];
}

export function nearestPlot(w) {
  return plotAt(w, w.player.x, w.player.y);
}

function say(w, text) {
  w.message = text;
  w.messageTimer = 3;
}

export function buySeed(w) {
  const crop = CROPS[w.selected];
  if (w.coins < crop.seedCost) {
    say(w, `Not enough coins for ${crop.name} seeds (${crop.seedCost})`);
    return;
  }
  w.coins -= crop.seedCost;
  w.seeds[w.selected] += 1;
  say(w, `Bought 1 ${crop.name} seed`);
}

export function selectCrop(w, id) {
  if (CROPS[id]) w.selected = id;
}

// Interact with the plot the player stands on (E key).
export function interact(w) {
  if (w.mode !== 'play') return;
  // Refill at the pond first: standing close to it refills the can.
  const dx = w.player.x - POND.x;
  const dy = w.player.y - POND.y;
  if (dx * dx + dy * dy < (POND.r + 40) * (POND.r + 40)) {
    if (w.water < CAN_MAX) {
      w.water = CAN_MAX;
      say(w, 'Water can refilled');
    } else {
      say(w, 'Water can is already full');
    }
    return;
  }
  const p = nearestPlot(w);
  if (!p) return;
  if (p.weed) {
    p.weed = false;
    say(w, 'Weed pulled');
    return;
  }
  if (p.aphid) {
    p.aphid = false;
    say(w, 'Aphids cleared');
    return;
  }
  if (p.crop) {
    const crop = CROPS[p.crop];
    if (p.growth >= crop.growSeconds) {
      w.coins += crop.sell;
      w.earned += crop.sell;
      w.harvests += 1;
      say(w, `Harvested ${crop.name} (+${crop.sell} coins)`);
      p.crop = null;
      p.growth = 0;
      p.wet = 0;
    } else if (p.wet <= 0) {
      if (w.water <= 0) {
        say(w, 'Can is empty — refill at the pond');
        return;
      }
      w.water -= 1;
      p.wet = WET_SECONDS;
      say(w, 'Watered');
    } else {
      say(w, `${crop.name} is growing (${Math.floor((p.growth / crop.growSeconds) * 100)}%)`);
    }
    return;
  }
  // Empty plot: plant the selected seed.
  if (w.seeds[w.selected] <= 0) {
    say(w, `No ${CROPS[w.selected].name} seeds — press B to buy`);
    return;
  }
  w.seeds[w.selected] -= 1;
  p.crop = w.selected;
  p.growth = 0;
  p.wet = 0;
  say(w, `Planted ${CROPS[w.selected].name}`);
}

function spawnWeed(w) {
  const empty = w.plots.filter((p) => !p.crop && !p.weed);
  if (empty.length === 0) return;
  const weeds = w.plots.filter((p) => p.weed).length;
  if (weeds >= WEED_MAX) return;
  empty[randInt(w.rng, 0, empty.length - 1)].weed = true;
}

function spawnAphid(w) {
  const growing = w.plots.filter((p) => p.crop && !p.aphid && p.growth < CROPS[p.crop].growSeconds);
  if (growing.length === 0) return;
  const aphids = w.plots.filter((p) => p.aphid).length;
  if (aphids >= APHID_MAX) return;
  growing[randInt(w.rng, 0, growing.length - 1)].aphid = true;
}

export function update(w, dt, input) {
  w.time += dt;
  if (w.messageTimer > 0) w.messageTimer -= dt;
  if (w.mode !== 'play') return;

  // Clock: day, then a short night; growth pauses at night.
  w.clock += dt;
  if (w.clock >= cycleLength()) {
    w.clock -= cycleLength();
    w.day += 1;
  }
  const night = isNight(w);

  // Movement (WASD / arrows), clamped to the lawn.
  let mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  if (mx !== 0 && my !== 0) {
    mx *= Math.SQRT1_2;
    my *= Math.SQRT1_2;
  }
  w.player.x += mx * PLAYER_SPEED * dt;
  w.player.y += my * PLAYER_SPEED * dt;
  if (mx !== 0) w.player.facing = mx > 0 ? 1 : -1;
  w.player.x = Math.max(PLAYER_RADIUS + 8, Math.min(1280 - PLAYER_RADIUS - 8, w.player.x));
  w.player.y = Math.max(96 + PLAYER_RADIUS, Math.min(720 - PLAYER_RADIUS - 8, w.player.y));

  // Crops grow only in wet daylight, and never while aphids feed on them.
  if (!night) {
    for (const p of w.plots) {
      if (!p.crop || p.aphid) continue;
      if (p.wet > 0) {
        p.wet -= dt;
        p.growth += dt;
        if (p.growth > CROPS[p.crop].growSeconds) p.growth = CROPS[p.crop].growSeconds;
      }
    }
  }

  // Hazards arrive on a timer.
  w.weedTimer -= dt;
  if (w.weedTimer <= 0) {
    w.weedTimer = WEED_EVERY;
    spawnWeed(w);
  }
  w.aphidTimer -= dt;
  if (w.aphidTimer <= 0) {
    w.aphidTimer = APHID_EVERY;
    spawnAphid(w);
  }

  // Win: reach the goal before the end of day 3.
  if (!w.won && w.earned >= GOAL_COINS && w.day <= GOAL_DAY) {
    w.won = true;
    w.mode = 'won';
  }
}

export function startGame(w) {
  w.mode = 'play';
  w.message = '';
  w.messageTimer = 0;
}
