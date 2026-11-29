// Scene manager. A scene is an object:
//   guard(ctx)          optional; return another scene name to redirect
//   enter(ctx, params)  build the HTML overlay in ctx.overlay, set input handler
//   exit()              optional cleanup
//   render(g, ctx)      optional; draws on the canvas every frame
// The overlay is cleared and the input handler reset on every scene change.

import { input } from './input.js';
import * as i18n from './i18n.js';
import { setControls } from '../ui/controls.js';

export class SceneManager {
  constructor(ctx) {
    this.ctx = ctx;           // { overlay, canvas, g, scenes }
    this.scenes = {};
    this.name = null;
    this.scene = null;
    this.listeners = new Set();
    ctx.scenes = this;
  }

  register(name, scene) { this.scenes[name] = scene; }
  onChange(fn) { this.listeners.add(fn); }

  go(name, params) {
    const next = this.scenes[name];
    if (!next) { console.error('[scenes] unknown scene', name); return; }
    const redirect = next.guard && next.guard(this.ctx);
    if (redirect) { this.go(redirect, params); return; }

    if (this.scene && this.scene.exit) this.scene.exit();
    input.setHandler(null);
    this.ctx.overlay.replaceChildren();
    this.ctx.overlay.className = '';
    setControls(null); // the scene sets its own corner hint in enter()
    this.name = name;
    this.scene = next;
    next.enter(this.ctx, params);
    i18n.apply(this.ctx.overlay);
    this.listeners.forEach(fn => fn(name));
  }

  render() {
    if (this.scene && this.scene.render) this.scene.render(this.ctx.g, this.ctx);
  }
}
