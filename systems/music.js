// Turns the written music in data/music.js into timed events (pure: no audio, no DOM).

const NOTE = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

export function noteHz(name) {
  const m = /^([A-G]#?)([0-8])$/.exec(name);
  if (!m || !(m[1] in NOTE)) throw new Error('bad note: ' + name);
  const midi = 12 * (Number(m[2]) + 1) + NOTE[m[1]];
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// -> { stepSeconds, steps, events: [{ step, len, hz (null = noise tick), voice }] } sorted by step.
export function compileTrack(track) {
  const events = [];
  let steps = null;
  track.voices.forEach((voice, v) => {
    let at = 0;
    for (const token of voice.notes.split(/\s+/)) {
      if (!token || token === '|') continue;
      const [name, lenText] = token.split(':');
      const len = Number(lenText);
      if (!Number.isInteger(len) || len < 1) throw new Error('bad length: ' + token);
      if (name !== '-') events.push({ step: at, len, hz: name === 'x' ? null : noteHz(name), voice: v });
      at += len;
    }
    if (steps === null) steps = at;
    else if (at !== steps) throw new Error(`voice ${v} is ${at} steps long, expected ${steps}`);
  });
  events.sort((a, b) => a.step - b.step);
  return { stepSeconds: 30 / track.bpm, steps, events };
}