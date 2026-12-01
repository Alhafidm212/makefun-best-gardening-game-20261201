// Keyboard input. Tracks held movement keys and fires one-shot actions
// (interact / buy / select) exactly once per key press.
export function newInput() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    // one-shot flags, consumed by the game loop each frame
    interact: false,
    buy: false,
    select: null, // crop id or null
    start: false,
  };
}

const MOVE_KEYS = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

export function attachInput(input) {
  window.addEventListener('keydown', (e) => {
    if (MOVE_KEYS[e.code]) {
      input[MOVE_KEYS[e.code]] = true;
      e.preventDefault();
      return;
    }
    if (e.repeat) return;
    if (e.code === 'KeyE') input.interact = true;
    else if (e.code === 'KeyB') input.buy = true;
    else if (e.code === 'Digit1') input.select = 'carrot';
    else if (e.code === 'Digit2') input.select = 'tomato';
    else if (e.code === 'Digit3') input.select = 'pumpkin';
    else if (e.code === 'Enter') input.start = true;
  });
  window.addEventListener('keyup', (e) => {
    if (MOVE_KEYS[e.code]) input[MOVE_KEYS[e.code]] = false;
  });
  window.addEventListener('blur', () => {
    input.up = input.down = input.left = input.right = false;
  });
}
