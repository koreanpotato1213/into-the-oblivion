// Original music, written as data and played by core/music.js.
// A note is "name+octave:length" (C4, F#3, A#2), "-:length" is a rest, "x:length" a noise tick.
// Lengths are in eighth notes; "|" only marks bars for the reader. All voices of a track are
// the same length, so the whole track loops cleanly.

export const TRACKS = Object.freeze({
  // Title: slow and a little uneasy (A minor).
  title: {
    bpm: 72,
    voices: [
      { wave: 'sine', vol: 0.75, attack: 0.05, notes:
        'E5:4 C5:2 D5:2 | C5:6 A4:2 | G4:4 C5:2 E5:2 | D5:8 | E5:4 A5:2 G5:2 | F5:4 E5:2 C5:2 | D5:4 F5:2 A5:2 | G#5:6 -:2' },
      { wave: 'triangle', vol: 0.3, attack: 0.02, notes:
        'A3:1 E4:1 A4:1 C5:1 B4:1 C5:1 A4:1 E4:1 | F3:1 C4:1 F4:1 A4:1 G4:1 A4:1 F4:1 C4:1 | C4:1 G4:1 C5:1 E5:1 D5:1 E5:1 C5:1 G4:1 | G3:1 D4:1 G4:1 B4:1 A4:1 B4:1 G4:1 D4:1 | A3:1 E4:1 A4:1 C5:1 B4:1 C5:1 A4:1 E4:1 | F3:1 C4:1 F4:1 A4:1 G4:1 A4:1 F4:1 C4:1 | D4:1 A4:1 D5:1 F5:1 E5:1 F5:1 D5:1 A4:1 | E3:1 B3:1 E4:1 G#4:1 B4:1 G#4:1 E4:1 B3:1' },
      { wave: 'triangle', vol: 0.6, attack: 0.08, notes:
        'A2:8 | F2:8 | C3:8 | G2:8 | A2:8 | F2:8 | D3:8 | E2:8' }
    ]
  },

  // Waylight Square: warm and unhurried (F major).
  plaza: {
    bpm: 100,
    voices: [
      { wave: 'triangle', vol: 0.65, attack: 0.02, notes:
        'A4:2 C5:2 F5:3 E5:1 | D5:2 E5:2 C5:4 | D5:2 F5:2 A5:3 G5:1 | F5:2 D5:2 A#4:4 | A4:2 C5:2 F5:2 G5:2 | G5:3 F5:1 E5:2 C5:2 | D5:2 F5:2 D5:2 A#4:2 | C5:6 -:2' },
      { wave: 'square', vol: 0.09, attack: 0.01, notes:
        '-:1 A4:1 -:1 C5:1 -:1 A4:1 -:1 C5:1 | -:1 G4:1 -:1 C5:1 -:1 G4:1 -:1 C5:1 | -:1 F4:1 -:1 A4:1 -:1 F4:1 -:1 A4:1 | -:1 F4:1 -:1 A#4:1 -:1 F4:1 -:1 A#4:1 | -:1 A4:1 -:1 C5:1 -:1 A4:1 -:1 C5:1 | -:1 G4:1 -:1 C5:1 -:1 G4:1 -:1 C5:1 | -:1 F4:1 -:1 A#4:1 -:1 F4:1 -:1 A#4:1 | -:1 G4:1 -:1 C5:1 -:1 G4:1 -:1 E4:1' },
      { wave: 'triangle', vol: 0.55, attack: 0.01, notes:
        'F2:2 C3:2 F2:2 C3:2 | C3:2 G2:2 C3:2 G2:2 | D3:2 A2:2 D3:2 A2:2 | A#2:2 F2:2 A#2:2 F2:2 | F2:2 C3:2 F2:2 C3:2 | C3:2 G2:2 C3:2 G2:2 | A#2:2 F2:2 A#2:2 F2:2 | C3:2 G2:2 C3:2 E3:2' }
    ]
  },

  // Blackwater Undercroft: a slow low drone with sparse high drips (D minor).
  undercroft: {
    bpm: 66,
    voices: [
      { wave: 'triangle', vol: 0.6, attack: 0.5, notes:
        'D2:16 | C2:8 D#2:8 | D2:16 | A#1:8 A1:8' },
      { wave: 'sine', vol: 0.2, attack: 1.2, notes:
        'A2:16 | G2:16 | A2:16 | F2:8 E2:8' },
      { wave: 'sine', vol: 0.5, attack: 0.002, notes:
        '-:5 A5:1 -:2 | -:7 D6:1 | -:2 F5:1 -:5 | -:6 D#6:1 -:1 | -:3 A5:1 -:4 | -:7 C6:1 | -:1 E5:1 -:4 F5:1 -:1 | -:5 C#6:1 -:2' }
    ]
  },

  // The Mutterstacks: a quiet two-note pulse with breathy swells.
  mutterstacks: {
    bpm: 88,
    voices: [
      { wave: 'triangle', vol: 0.55, attack: 0.02, notes:
        'E3:2 -:2 G3:2 -:2 | E3:2 -:2 G3:2 -:2 | E3:2 -:2 G3:2 -:2 | E3:2 -:2 F3:2 -:2 | E3:2 -:2 G3:2 -:2 | E3:2 -:2 G3:2 -:2 | D3:2 -:2 F3:2 -:2 | D#3:2 -:2 F#3:2 -:2' },
      { wave: 'noise', vol: 0.12, attack: 0.9, swell: true, notes:
        '-:8 | x:8 | -:8 | -:4 x:4 | -:8 | x:8 | -:8 | x:8' },
      { wave: 'sine', vol: 0.22, attack: 0.3, notes:
        '-:16 | B4:6 -:2 C5:8 | -:16 | A#4:8 -:4 B4:4' }
    ]
  },

  // Gloaming Carnival: a music-box waltz, too slow and out of tune (3 beats to the bar).
  carnival: {
    bpm: 63,
    voices: [
      { wave: 'sine', vol: 0.6, attack: 0.003, detune: 18, notes:
        'E5:2 G#5:2 B5:2 | C6:4 B5:2 | A5:2 F#5:2 D#5:2 | E5:6 | G#5:2 B5:2 E6:2 | D#6:4 C6:2 | B5:2 A5:2 F#5:2 | G5:4 -:2' },
      { wave: 'sine', vol: 0.28, attack: 0.003, detune: -24, notes:
        'E4:2 B4:2 B4:2 | E4:2 C5:2 C5:2 | D#4:2 B4:2 B4:2 | E4:2 B4:2 B4:2 | E4:2 B4:2 B4:2 | D#4:2 C5:2 C5:2 | D#4:2 A4:2 A4:2 | D#4:2 A#4:2 A#4:2' },
      { wave: 'triangle', vol: 0.5, attack: 0.01, detune: -9, notes:
        'E3:6 | A2:6 | B2:6 | E3:6 | E3:6 | G#2:6 | B2:6 | D#3:6' }
    ]
  }
});
// Which track each screen plays (null = silence, so the end-of-run sound is heard).
export const SCENE_MUSIC = Object.freeze({
  title: 'title', name: 'title', starter: 'title', town: 'plaza', prep: 'plaza', dungeon: null, results: null, lost: null, taken: null, story: 'title'
  // (the dungeon's own cue comes from data/dungeons.js)
});