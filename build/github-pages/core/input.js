// Keyboard input -> abstract actions: up, down, left, right, confirm, cancel,
// plus move1 (1/J), move2 (2/K) and wait (Space/X) for the dungeon.
// Arrows and WASD (by physical key code, so it works with a Korean IME layout),
// Enter, Esc. One active handler at a time; scenes set it on enter and the scene
// manager clears it on every scene change. Mouse is handled by the DOM elements.
// While a text field has focus, only Up/Down/Enter/Esc act, so typing is not stolen.

const MAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Enter: 'confirm', NumpadEnter: 'confirm',
  Escape: 'cancel',
  // Dungeon moves and waiting
  Digit1: 'move1', Numpad1: 'move1', KeyJ: 'move1',
  Digit2: 'move2', Numpad2: 'move2', KeyK: 'move2',
  Space: 'wait', KeyX: 'wait',
  // Digits 3-5 (the 1-5 rating on the Results screen reads the key code from the event)
  Digit3: 'digit', Digit4: 'digit', Digit5: 'digit', Numpad3: 'digit', Numpad4: 'digit', Numpad5: 'digit'
};
const WHILE_TYPING = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'NumpadEnter', 'Escape']);

let handler = null;

export const input = {
  setHandler(fn) { handler = fn || null; },

  init() {
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      const action = MAP[e.code];
      if (!action || !handler) return;
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (typing && !WHILE_TYPING.has(e.code)) return;
      e.preventDefault();
      if (e.repeat && (action === 'confirm' || action === 'cancel')) return;
      handler(action, e); // the event is passed along for scenes that need e.code / e.shiftKey
    });
  }
};
