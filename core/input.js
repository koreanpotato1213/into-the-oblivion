// Keyboard input -> abstract actions.
//   up, down, left, right   arrows / WASD (by physical key, so a Korean IME layout works)
//   confirm                 Enter
//   cancel                  Backspace or X (closes menus)
//   options                 Esc (the options menu in the plaza and dungeon)
//   satchel                 I or Tab (dungeon Satchel)
//   move1..move4            1-4 (dungeon: use a move)
//   movepanel               Q (dungeon: choose a move; the range is shown)
//   wait                    Space (dungeon). Shift+arrows turn in place (handlers read e.shiftKey).
//   swap                    C (dungeon: change who is on the field)
// One active handler at a time; scenes set it on enter and the scene manager clears it on every
// scene change. A global hook sees "options" first. While a text field has focus, only
// Up/Down/Enter/Esc act, so typing (including Backspace) is never stolen.

const MAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Enter: 'confirm', NumpadEnter: 'confirm',
  Backspace: 'cancel', KeyX: 'cancel',
  Escape: 'options',
  KeyI: 'satchel', Tab: 'satchel',
  Digit1: 'move1', Numpad1: 'move1',
  Digit2: 'move2', Numpad2: 'move2',
  Digit3: 'move3', Numpad3: 'move3',
  Digit4: 'move4', Numpad4: 'move4',
  KeyQ: 'movepanel',
  KeyC: 'swap',
  Space: 'wait'
};
const WHILE_TYPING = new Set(['ArrowUp', 'ArrowDown', 'Enter', 'NumpadEnter', 'Escape']);
const NO_REPEAT = new Set(['confirm', 'cancel', 'options', 'satchel', 'swap', 'movepanel']);

let handler = null;
let optionsHook = null;

export const input = {
  setHandler(fn) { handler = fn || null; },
  getHandler() { return handler; },
  setOptionsHook(fn) { optionsHook = fn; },   // returns true when it handled Esc

  init() {
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey || e.isComposing) return;
      const action = MAP[e.code];
      if (!action) return;
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (typing && !WHILE_TYPING.has(e.code)) return;
      e.preventDefault();
      if (e.repeat && NO_REPEAT.has(action)) return;
      if (action === 'options' && optionsHook && optionsHook()) return;
      if (handler) handler(action, e);
    });
  }
};