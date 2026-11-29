// Tiny DOM builder. Text is never passed in as literals for UI: use the i18n prop
// (data-i18n key) so language switching works. Plain string children are only for
// data values such as the seed.
//
// props: class, i18n (key), i18nPlaceholder (key), onXxx (event listeners), others -> attributes

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'i18n') el.dataset.i18n = v;
    else if (k === 'i18nPlaceholder') el.dataset.i18nPlaceholder = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  if (tag === 'button') {
    el.type = 'button';
    el.tabIndex = -1; // focus is managed by Menu, not by Tab/native focus
    el.addEventListener('mousedown', (e) => e.preventDefault());
  }
  for (const c of children.flat()) {
    if (c === null || c === undefined || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
