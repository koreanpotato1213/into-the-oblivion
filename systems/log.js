// Message log for a run. Entries are { key, params }: `key` is a strings.js key.
// A param named fooKey holds a strings.js key and is translated by the UI into {foo}
// (e.g. { enemyKey: 'species.sobwing', n: 5 } -> t(key, { enemy: 'Sobwing', n: 5 })).

const MAX_ENTRIES = 60;

// Feedback events for the UI (sounds, shake, flashes): the scene reads and clears run.events after
// every action. They carry no text and never change game state.
export function emit(run, type) {
  run.events.push(type);
}

export function log(run, key, params = {}) {
  run.log.push({ key, params });
  if (run.log.length > MAX_ENTRIES) run.log.shift();
}
