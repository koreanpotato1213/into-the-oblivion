// Playtest-mode rules: 3 runs in one version, then 3 in the other. Pure functions, no DOM.
// The order alternates by tester ID to reduce order bias: odd number = A first, even = B first.

// The number in a tester ID: its LAST run of digits ("T01" -> 1, "P12" -> 12, "A1B2" -> 2).
// Returns null when the ID has no digits (playtest mode then cannot pick an order).
export function testerNumber(testerId) {
  const m = String(testerId || '').match(/(\d+)(?!.*\d)/);
  return m ? parseInt(m[1], 10) : null;
}

// ['a','b'] (odd) or ['b','a'] (even), or null when the ID has no number.
export function blockOrder(testerId) {
  const n = testerNumber(testerId);
  if (n === null) return null;
  return n % 2 === 1 ? ['a', 'b'] : ['b', 'a'];
}

// What happens after `runsDone` finished runs: keep going, switch version, or finish.
export function planAfterRun(runsDone, runsPerBlock) {
  if (runsDone >= runsPerBlock * 2) return 'done';
  if (runsDone === runsPerBlock) return 'switch';
  return 'continue';
}

// Which version run number `runIndex` (1-based) is played in.
export function versionForRun(order, runIndex, runsPerBlock) {
  return runIndex <= runsPerBlock ? order[0] : order[1];
}
