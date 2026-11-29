// Input mapping: two players on one keyboard, double-tap dash,
// edge-triggered attack buttons so a held key never auto-repeats.

const DOUBLE_TAP_WINDOW_MS = 260;

export const PLAYER_KEYS = {
  p1: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    block: 'KeyS',
    light: 'KeyF',
    heavy: 'KeyG',
    special: 'KeyH',
  },
  p2: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    block: 'ArrowDown',
    light: 'Comma',
    heavy: 'Period',
    special: 'Slash',
  },
};

export function createInputState() {
  return {
    held: new Set(),
    pressedThisFrame: new Set(),
    lastTapAt: { p1: {}, p2: {} },
    dashQueued: { p1: 0, p2: 0 },
  };
}

export function attachKeyboard(input, onPauseKey) {
  window.addEventListener('keydown', (event) => {
    if (event.code.startsWith('Arrow') || event.code === 'Space') event.preventDefault();
    if (event.repeat) return;
    input.held.add(event.code);
    input.pressedThisFrame.add(event.code);
    if (event.code === 'Escape' || event.code === 'KeyP') onPauseKey();

    for (const player of ['p1', 'p2']) {
      const keys = PLAYER_KEYS[player];
      for (const [direction, code] of [['left', keys.left], ['right', keys.right]]) {
        if (event.code !== code) continue;
        const now = performance.now();
        const last = input.lastTapAt[player][direction] || 0;
        if (now - last <= DOUBLE_TAP_WINDOW_MS) {
          input.dashQueued[player] = direction === 'left' ? -1 : 1;
        }
        input.lastTapAt[player][direction] = now;
      }
    }
  });
  window.addEventListener('keyup', (event) => {
    input.held.delete(event.code);
  });
  window.addEventListener('blur', () => {
    input.held.clear();
  });
}

export function readPlayerInput(input, player) {
  const keys = PLAYER_KEYS[player];
  const dashDirection = input.dashQueued[player];
  input.dashQueued[player] = 0;
  return {
    left: input.held.has(keys.left),
    right: input.held.has(keys.right),
    jump: input.pressedThisFrame.has(keys.jump),
    block: input.held.has(keys.block),
    light: input.pressedThisFrame.has(keys.light),
    heavy: input.pressedThisFrame.has(keys.heavy),
    special: input.pressedThisFrame.has(keys.special),
    dash: dashDirection !== 0,
    dashDirection,
  };
}

export function clearFramePresses(input) {
  input.pressedThisFrame.clear();
}
