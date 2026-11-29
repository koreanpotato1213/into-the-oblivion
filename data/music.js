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

  // Dungeon: sparse, with a slow pulse underneath (D minor). The themed dungeons get their own later.
  dungeon: {
    bpm: 84,
    voices: [
      { wave: 'triangle', vol: 0.65, attack: 0.01, notes:
        'D2:3 -:1 D2:1 -:3 | D2:3 -:1 D2:1 -:3 | D2:3 -:1 D2:1 -:3 | D#2:3 -:1 D#2:1 -:3 | D2:3 -:1 D2:1 -:3 | D2:3 -:1 D2:1 -:3 | A#1:3 -:1 A#1:1 -:3 | A1:3 -:1 A1:1 -:1 C#2:2' },
      { wave: 'sine', vol: 0.22, attack: 0.8, notes:
        'D3:16 | C3:8 D#3:8 | D3:16 | A#2:8 A2:8' },
      { wave: 'sine', vol: 0.4, attack: 0.01, notes:
        '-:4 A4:1 -:3 | -:6 F4:2 | -:2 D5:1 -:1 C5:1 -:3 | -:4 D#5:4 | -:4 A4:1 -:3 | -:5 F4:1 E4:2 | -:2 F5:1 -:5 | -:3 E5:1 C#5:4' },
      { wave: 'noise', vol: 0.12, attack: 0.002, notes:
        '-:6 x:1 -:1 | -:8 | -:6 x:1 -:1 | -:7 x:1 | -:6 x:1 -:1 | -:8 | -:6 x:1 -:1 | -:4 x:1 -:1 x:1 x:1' }
    ]
  }
});

// Which track each screen plays (null = silence, so the end-of-run sound is heard).
export const SCENE_MUSIC = Object.freeze({
  title: 'title', name: 'title', starter: 'title', town: 'plaza', prep: 'plaza', dungeon: 'dungeon', results: null, lost: null
});