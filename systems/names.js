// Rules for names the player types (Korean or English letters, digits and spaces). No DOM.

// Hangul syllables and compatibility jamo, English letters, digits, space.
const ALLOWED = /^[ㄱ-ㆎ가-힣A-Za-z0-9 ]*$/;

export function cleanName(raw) {
  return String(raw === null || raw === undefined ? '' : raw).normalize('NFC').replace(/\s+/g, ' ').trim();
}

// -> { ok: true, name } (name may be '' = use the default name) or { ok: false, reason: 'bad_chars' | 'too_long' }
export function validateName(raw, max) {
  const name = cleanName(raw);
  if (!ALLOWED.test(name)) return { ok: false, reason: 'bad_chars' };
  if ([...name].length > max) return { ok: false, reason: 'too_long' };
  return { ok: true, name };
}