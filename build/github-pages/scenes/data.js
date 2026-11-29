// Data screen (hidden: Shift+D on the Title). All telemetry rows in a table, Export CSV
// (UTF-8 with BOM so Excel shows Korean correctly) and Clear data (asks for confirmation).
// Keys: Left/Right choose a button, Up/Down scroll the table, Enter confirm, Esc back.

import { h } from '../ui/dom.js';
import { t } from '../core/i18n.js';
import { input } from '../core/input.js';
import { sfx } from '../core/audio.js';
import { setControls } from '../ui/controls.js';
import * as telemetry from '../systems/telemetry.js';

export const dataScene = {
  enter(ctx) {
    let confirming = false;
    let focus = 0;

    const count = h('p', { class: 'note' });
    const wrap = h('div', { class: 'data-wrap' });
    const bar = h('div', { class: 'data-bar' });
    const status = h('p', { class: 'status' });
    const csvBox = h('textarea', { class: 'csv-box hidden', readonly: true, rows: 5 });
    const storageWarn = h('p', { class: 'warn-line' });

    ctx.overlay.append(
      h('div', { class: 'screen data-screen' },
        h('h2', {}, t('data.title')),
        count, wrap, bar, status, csvBox, storageWarn));
    setControls('data.hint');

    const back = () => ctx.scenes.go('title');

    const exportCsv = () => {
      const rows = telemetry.getRows();
      const csv = telemetry.toCsv(rows);
      const file = 'packdelve-playtest-' + new Date().toISOString().slice(0, 10) + '.csv';
      try {
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const a = h('a', { href: url, download: file });
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        status.textContent = t('data.exported', { n: rows.length, file });
      } catch (e) {
        status.textContent = t('data.exportFailed');
      }
      // A downloads-blocked iframe fails silently, so the CSV text is always offered for copying.
      csvBox.value = csv.replace(/^﻿/, '');
      csvBox.classList.remove('hidden');
    };

    const clearAll = () => {
      telemetry.clearRows();
      confirming = false;
      focus = 0;
      status.textContent = t('data.cleared');
      csvBox.classList.add('hidden');
      renderTable();
      renderBar();
    };

    const actions = () => (confirming
      ? [
        { key: 'data.confirmYes', fn: clearAll, danger: true },
        { key: 'data.confirmNo', fn: () => { confirming = false; focus = 1; renderBar(); } }
      ]
      : [
        { key: 'data.export', fn: exportCsv },
        { key: 'data.clear', fn: () => { confirming = true; focus = 1; renderBar(); }, danger: true },
        { key: 'data.back', fn: back }
      ]);

    const renderBar = () => {
      const list = actions();
      focus = Math.min(focus, list.length - 1);
      const nodes = list.map((a, i) => h('button', {
        class: 'opt' + (a.danger ? ' danger' : '') + (i === focus ? ' focused' : ''),
        onClick: () => { focus = i; a.fn(); }
      }, t(a.key)));
      bar.replaceChildren(
        ...(confirming ? [h('span', { class: 'confirm-text' }, t('data.confirmClear', { n: telemetry.getRows().length }))] : []),
        ...nodes);
    };

    const renderTable = () => {
      const rows = telemetry.getRows();
      count.textContent = t('data.rows', { n: rows.length });
      if (!rows.length) { wrap.replaceChildren(h('p', { class: 'note' }, t('data.empty'))); return; }
      wrap.replaceChildren(h('table', { class: 'data-table' },
        h('thead', {}, h('tr', {}, ...telemetry.COLUMNS.map((c) => h('th', {}, c)))),
        h('tbody', {}, ...rows.map((r) => h('tr', {}, ...telemetry.COLUMNS.map((c) => h('td', {}, String(r[c] === undefined || r[c] === null ? '' : r[c]))))))));
    };

    storageWarn.textContent = telemetry.isPersistent() ? '' : t('data.storageOff');
    renderTable();
    renderBar();

    input.setHandler((action) => {
      if (action === 'up') wrap.scrollTop -= 40;
      else if (action === 'down') wrap.scrollTop += 40;
      else if (action === 'left') { focus = Math.max(0, focus - 1); renderBar(); }
      else if (action === 'right') { focus = Math.min(actions().length - 1, focus + 1); renderBar(); }
      else if (action === 'confirm') { sfx('confirm'); actions()[focus].fn(); }
      else if (action === 'cancel') { if (confirming) { confirming = false; focus = 1; renderBar(); } else back(); }
    });
  }
};
