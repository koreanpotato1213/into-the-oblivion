// localStorage wrapper. Every access is try/catch: storage can be blocked
// (private window, iframe sandbox, cleared site data). The game must work without it.

const PREFIX = 'packdelve.';

export function load(key, fallback = null) {
  try {
    const v = window.localStorage.getItem(PREFIX + key);
    return v === null ? fallback : v;
  } catch (e) {
    return fallback;
  }
}

export function save(key, value) {
  try {
    window.localStorage.setItem(PREFIX + key, String(value));
    return true;
  } catch (e) {
    return false;
  }
}
