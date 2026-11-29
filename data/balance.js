// ALL tunable numbers live here. Change a value, reload, done.
// Values are starting values to tune (see DESIGN.md).

export const BALANCE = {
  satchel: {
    slots: 16                 // one item per slot, no stacking
  },

  money: {
    startWallet: 300,         // carried into the dungeon; lost on defeat
    startBank: 0,             // stored safely; never lost
    transferStep: 100         // money moved per Deposit/Withdraw press at the Keeping House
  },

  names: {
    playerMax: 10             // the Keeper's name: at most this many characters (empty = default name)
  },

  // Starting values of the options; the player's choices are saved separately from the game save.
  settings: {
    volumeSteps: 10,          // volume sliders go 0..volumeSteps
    master: 8,
    music: 7,
    sfx: 8,
    textSpeed: 'normal',      // slow | normal | fast (used by dialogue from the story phase on)
    showControls: true,
    reduceDistortion: false
  },
  textSpeeds: ['slow', 'normal', 'fast'],

  // Your companions. HP is used now; Power and Guard arrive with their own moves, Nerve with Sanity.
  species: {
    dolmoss:   { hp: 70, power: 4, guard: 3, nerve: 10 },
    origale:   { hp: 52, power: 5, guard: 1, nerve: 5 },
    patchmere: { hp: 62, power: 3, guard: 2, nerve: 25 }
  },

  team: {
    size: 3,                  // companions on a team (one on the field, the rest on the bench)
    rosterMax: 36,            // all companions you can keep
    nameMax: 10,              // a companion's name (empty = its species name)
    joinAfterJobs: [1, 2],    // the other two starters join after these successful jobs
    sanityMax: 100,
    bench: { hp: 1, hpEvery: 4, sanity: 1, sanityEvery: 5 }   // benched recovery: +hp every hpEvery turns
  },

  // Job Board: floor and money reward (the valuable reward is set in jobs.js).
  jobs: {
    lost_compass: { floor: 3, money: 200 },
    stolen_lantern: { floor: 3, money: 300 },
    moon_charm: { floor: 3, money: 450 }
  },

  // Dungeon (one placeholder dungeon until the themed dungeons arrive).
  dungeon: {
    floors: 3,
    targetFloor: 3,           // the job target lies on this floor
    gridW: 40, gridH: 28,
    minRooms: 4, maxRooms: 6,
    roomMinW: 5, roomMaxW: 9, roomMinH: 4, roomMaxH: 6,
    roomGap: 2,               // minimum empty tiles between rooms
    enemiesMin: 4, enemiesMax: 8,
    itemsMin: 3, itemsMax: 6,
    enemySight: 8,            // enemies chase when the walking distance to the player is at most this
    throwRange: 5,            // range for thrown items that are not Sling Pebbles


    moves: {
      strike: { damage: 15, maxFocus: 15 },   // front tile (replaced by the monsters' moves later)
      wave: { damage: 10, maxFocus: 8 }       // all adjacent tiles
    },

    enemies: {
      crawler: { hp: 20, damage: 3 },
      stalker: { hp: 30, damage: 5 },
      brute: { hp: 45, damage: 8 }
    },

    // Spawn weights per floor
    enemyWeights: {
      1: { crawler: 6, stalker: 3, brute: 0 },
      2: { crawler: 4, stalker: 4, brute: 1 },
      3: { crawler: 2, stalker: 4, brute: 3 }
    },

    // Floor loot weights (itemId: weight)
    lootWeights: {
      mending_paste: 14, keen_drop: 8, keen_flask: 3, ember_knot: 3, home_thread: 4,
      flashpowder_twist: 8, nodding_powder: 5, sling_pebble: 10, faded_crownpiece: 5, starglass_shard: 2
    }
  },

  // Storage contents at the start of a new game (itemId: count)
  startStorage: {
    mending_paste: 2,
    keen_drop: 2,
    ember_knot: 1,
    home_thread: 1,
    faded_crownpiece: 1
  },

  // Sound mix and music playback (the player's volume settings scale these)
  audio: {
    sfxVolume: 0.2,           // loudness of sound effects at full volume settings (0..1)
    musicVolume: 0.14,        // loudness of music at full volume settings (0..1)
    musicFadeMs: 600,         // fade when the music changes
    scheduleAheadMs: 600,     // how far ahead notes are queued
    tickMs: 120,              // how often the music queue is filled
    noteLength: 0.95          // part of its written length a note sounds (0..1)
  },

  // Feedback (screen shake, flashing messages)
  feedback: {
    shakePx: 5,               // screen shake size when you take damage
    shakeMs: 240,             // screen shake duration
    fullFlashMs: 1400,        // how long "Satchel full" flashes on the map
    tipMs: 12000              // a first-time tip fades after this long (or on the next key press after 3 s)
  },

  // Animated title background (low-resolution canvas scaled up)
  titleArt: {
    width: 240, height: 160,  // art pixels; drawn at x4 on the 960x640 stage
    motes: 40,
    lamps: 5
  },

  // Prep screen presets
  prep: {
    maxPresets: 3,            // saved presets (Last run is extra and automatic)
    nameMaxLength: 16
  },

  // Per item: buy / sell price and effect numbers. buy: null = cannot be bought (sell only).
  items: {
    mending_paste:     { buy: 40,   sell: 20,  heal: 30 },
    keen_drop:         { buy: 150,  sell: 75,  focus: 10 },
    keen_flask:        { buy: 400,  sell: 200 },                        // restores all Focus
    ember_knot:        { buy: 300,  sell: 150, reviveHpPercent: 50 },
    home_thread:       { buy: 250,  sell: 125 },
    flashpowder_twist: { buy: 100,  sell: 50,  damage: 30, range: 1 },  // range 1 = front tile
    nodding_powder:    { buy: 150,  sell: 75,  sleepTurns: 5 },
    sling_pebble:      { buy: 20,   sell: 10,  damage: 10, range: 5 },
    faded_crownpiece:  { buy: null, sell: 300 },
    starglass_shard:   { buy: null, sell: 800 }
  }
};