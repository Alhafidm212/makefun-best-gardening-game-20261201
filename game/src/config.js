// Sprout Valley — configuration. All tuning lives here so the game can be
// balanced without touching the world or render code.
export const VIEW_W = 1280;
export const VIEW_H = 720;

// Garden grid: 10 columns x 6 rows of soil plots.
export const COLS = 10;
export const ROWS = 6;
export const PLOT = 64;
export const GRID_X = 300;
export const GRID_Y = 150;

// Day length in seconds; night is short and only pauses growth.
export const DAY_SECONDS = 100;
export const NIGHT_SECONDS = 20;
export const GOAL_DAY = 3;
export const GOAL_COINS = 150;

// Water can capacity.
export const CAN_MAX = 6;
// A watered plot stays wet this long (seconds) before it dries out.
export const WET_SECONDS = 12;

// Crops: id, display name, seed cost, grow time (seconds of wet daylight),
// sell value, colour of the ripe produce.
export const CROPS = {
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    seedCost: 2,
    growSeconds: 20,
    sell: 6,
    sprout: '#3f9e3f',
    ripe: '#ff7a1a',
  },
  tomato: {
    id: 'tomato',
    name: 'Tomato',
    seedCost: 4,
    growSeconds: 35,
    sell: 12,
    sprout: '#2f8f2f',
    ripe: '#e63946',
  },
  pumpkin: {
    id: 'pumpkin',
    name: 'Pumpkin',
    seedCost: 8,
    growSeconds: 60,
    sell: 25,
    sprout: '#2e7d32',
    ripe: '#ff8c00',
  },
};
export const CROP_ORDER = ['carrot', 'tomato', 'pumpkin'];

// Weeds and aphids: spawn timers (seconds) and caps.
export const WEED_EVERY = 24;
export const WEED_MAX = 4;
export const APHID_EVERY = 32;
export const APHID_MAX = 3;

// Player movement, pixels per second.
export const PLAYER_SPEED = 240;
export const PLAYER_RADIUS = 18;

// Pond (water refill) — circle on the left lawn.
export const POND = { x: 150, y: 360, r: 78 };
