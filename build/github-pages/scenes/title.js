import { h } from '../ui/dom.js';
import { Menu } from '../ui/menu.js';
import { input } from '../core/input.js';
import { setControls } from '../ui/controls.js';
import * as i18n from '../core/i18n.js';
import { t } from '../core/i18n.js';
import { LANGS } from '../data/strings.js';
import { state, VERSIONS, setLanguage, setVersion, setTesterId, setPlaytest, startRun } from '../core/state.js';
import { blockOrder } from '../systems/playtest.js';

const cycle = (list, cur, dir) => list[(list.indexOf(cur) + dir + list.length) % list.length];

export const titleScene = {
  enter(ctx) {
    const langBtns = LANGS.map((code) =>
      h('button', { class: 'opt', i18n: 'lang.' + code, onClick: () => { setLanguage(code); refresh(); } }));
    const versionBtns = VERSIONS.map((v) =>
      h('button', { class: 'opt', i18n: 'version.' + v, onClick: () => { chooseVersion(v); } }));
    const versionDesc = h('span', { class: 'row-desc' });

    const testerInput = h('input', {
      type: 'text', maxlength: 24, autocomplete: 'off', spellcheck: 'false',
      i18nPlaceholder: 'title.testerId.placeholder',
      onInput: (e) => { setTesterId(e.target.value); refresh(); }
    });
    testerInput.value = state.testerId;

    const check = h('span', { class: 'check' });
    const playtestDesc = h('span', { class: 'row-desc' });
    const warn = h('p', { class: 'warn-line' });

    const langRow = h('div', { class: 'row' }, h('span', { class: 'label', i18n: 'title.language' }), h('div', { class: 'opts' }, langBtns));
    const versionRow = h('div', { class: 'row' }, h('span', { class: 'label', i18n: 'title.version' }), h('div', { class: 'opts' }, versionBtns), versionDesc);
    const testerRow = h('div', { class: 'row' }, h('span', { class: 'label', i18n: 'title.testerId' }), testerInput);
    const playtestRow = h('div', { class: 'row' }, h('span', { class: 'label', i18n: 'title.playtest' }), h('div', { class: 'opts' }, check), playtestDesc);
    const seedRow = h('div', { class: 'row' }, h('span', { class: 'label', i18n: 'title.seed' }), h('span', { class: 'mono' }, state.seed));
    const startBtn = h('button', { class: 'primary', i18n: 'title.start' });

    ctx.overlay.append(
      h('div', { class: 'screen' },
        h('h1', { i18n: 'game.title' }),
        h('p', { class: 'subtitle', i18n: 'title.subtitle' }),
        h('div', { class: 'panel' }, langRow, versionRow, testerRow, playtestRow, seedRow, startBtn, warn)));
    setControls('title.hint');

    // In playtest mode the version is set by the tester number, not chosen.
    const locked = () => state.playtest.enabled && blockOrder(state.testerId) !== null;
    const chooseVersion = (v) => { if (!locked()) { setVersion(v); refresh(); } };

    const refresh = () => {
      const order = blockOrder(state.testerId);
      if (state.playtest.enabled && order && state.version !== order[0]) setVersion(order[0]);
      langBtns.forEach((b, i) => b.classList.toggle('selected', LANGS[i] === state.lang));
      versionBtns.forEach((b, i) => {
        b.classList.toggle('selected', VERSIONS[i] === state.version);
        b.classList.toggle('locked', locked());
      });
      versionDesc.dataset.i18n = 'version.' + state.version + '.desc';
      versionDesc.textContent = locked() ? t('title.playtest.locked') : t('version.' + state.version + '.desc');
      check.textContent = state.playtest.enabled ? '✓' : '';
      check.classList.toggle('on', state.playtest.enabled);
      playtestDesc.textContent = !state.playtest.enabled
        ? t('title.playtest.desc')
        : order ? t('title.playtest.order', { first: order[0].toUpperCase(), second: order[1].toUpperCase() })
          : t('title.playtest.needId');
      if (!state.playtest.enabled || order) warn.textContent = '';
      i18n.apply(ctx.overlay);
      // i18n.apply re-translates data-i18n nodes; the dynamic version text must win
      versionDesc.textContent = locked() ? t('title.playtest.locked') : t('version.' + state.version + '.desc');
    };
    refresh();

    const togglePlaytest = () => { setPlaytest(!state.playtest.enabled); refresh(); };
    const start = () => {
      if (state.playtest.enabled && !blockOrder(state.testerId)) { warn.textContent = t('title.playtest.needId'); return; }
      startRun();
      ctx.scenes.go('town');
    };
    const stepVersion = (dir) => { if (!locked()) { setVersion(cycle(VERSIONS, state.version, dir)); refresh(); } };

    const menu = new Menu([
      { el: langRow, onLeft: () => { setLanguage(cycle(LANGS, state.lang, -1)); refresh(); }, onRight: () => { setLanguage(cycle(LANGS, state.lang, 1)); refresh(); } },
      { el: versionRow, onLeft: () => stepVersion(-1), onRight: () => stepVersion(1) },
      { el: testerRow, isText: true, textEl: testerInput, onConfirm: () => menu.move(1) },
      { el: playtestRow, onLeft: togglePlaytest, onRight: togglePlaytest, onConfirm: togglePlaytest },
      { el: startBtn, onConfirm: start }
    ]);
    // Enter inside the text field moves on to the next row.
    testerInput.addEventListener('focus', () => { menu.index = 2; menu.items.forEach((it, n) => it.el.classList.toggle('focused', n === 2)); });

    // Hidden: Shift+D opens the Data screen (not while typing in the tester ID field).
    input.setHandler((action, e) => {
      if (action === 'right' && e && e.shiftKey && e.code === 'KeyD') { ctx.scenes.go('data'); return; }
      menu.handle(action);
    });
  }
};
