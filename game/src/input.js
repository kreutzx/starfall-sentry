// STARFALL SENTRY — keyboard and mouse input.
// One shared state object the game loop reads every frame; listeners only
// record, they never act, so the simulation stays deterministic per frame.

export const input = {
  left: false,
  right: false,
  up: false,
  down: false,
  firing: false,
  mouseX: null, // when set, the ship steers toward this x
  pressed: new Set(), // keys that went down since the loop last looked
};

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  Space: 'firing',
};

export function bindInput(canvas) {
  addEventListener('keydown', (e) => {
    const name = KEYMAP[e.code];
    if (name) {
      if (!input[name]) input.pressed.add(name);
      input[name] = true;
      e.preventDefault();
    }
    if (e.code === 'Enter') input.pressed.add('confirm');
    if (e.code === 'KeyP') input.pressed.add('pause');
  });
  addEventListener('keyup', (e) => {
    const name = KEYMAP[e.code];
    if (name) input[name] = false;
  });
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - rect.left) * (canvas.width / rect.width);
  });
  canvas.addEventListener('mousedown', () => { input.firing = true; input.pressed.add('confirm'); });
  addEventListener('mouseup', () => { input.firing = false; });
}

/** True once per physical press; the loop polls this for menus. */
export function wasPressed(name) {
  if (!input.pressed.has(name)) return false;
  input.pressed.delete(name);
  return true;
}

export function clearPresses() {
  input.pressed.clear();
}
