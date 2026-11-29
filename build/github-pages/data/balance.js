// ALL tunable numbers live here. Change a value, reload, done.
// Values marked (placeholder) were NOT given in the brief: they are the AI's starting
// guesses for you to tune. See DECISIONS.md D-013.

export const BALANCE = {
  toolbox: {
    slots: 16                 // one item per slot, no stacking
  },

  money: {
    startWallet: 300,         // carried into the dungeon; lost on defeat
    startBank: 0,             // stored safely; never lost (start value is a placeholder)
    transferStep: 100         // money moved per Deposit/Withdraw press in Storage (placeholder)
  },

  // Job Board: floor and money reward (the valuable reward is set in jobs.js). All placeholders.
  jobs: {
    lost_compass: { floor: 3, money: 200 },
    stolen_lantern: { floor: 3, money: 300 },
    moon_charm: { floor: 3, money: 450 }
  },

  // Dungeon. All placeholders to tune (see DECISIONS D-024 and the balance simulation tests/sim.html).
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
    throwRange: 5,            // range for thrown items that are not Throw Stones

    player: {
      maxHp: 60,
      maxHunger: 100,
      hungerEveryTurns: 2,    // hunger drops by hungerLoss every N turns
      hungerLoss: 1,
      starveDamage: 1         // HP lost per turn at 0 hunger
    },

    moves: {
      strike: { damage: 15, maxPP: 15 },   // front tile
      wave: { damage: 10, maxPP: 8 }       // all adjacent tiles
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
      apple: 9, big_apple: 2, berry: 14, ether: 8, elixir: 3, revive_seed: 3,
      escape_orb: 4, blast_seed: 8, sleep_orb: 5, throw_stone: 10, gold_nugget: 5, shiny_gem: 2
    }
  },

  // Storage contents at the start of a new game (itemId: count)
  startStorage: {
    apple: 3,
    berry: 2,
    ether: 2,
    revive_seed: 1,
    escape_orb: 1,
    gold_nugget: 1
  },

  // Feedback (sound, screen shake, flashing messages)
  feedback: {
    sfxVolume: 0.12,          // master volume of the WebAudio beeps (0..1)
    shakePx: 5,               // screen shake size when the player takes damage
    shakeMs: 240,             // screen shake duration
    fullFlashMs: 1400,        // how long "Toolbox full" flashes on the map
    tipMs: 12000              // a first-time tip fades after this long (or on the next key press after 3 s)
  },

  // Playtest mode (title screen checkbox)
  telemetry: {
    runsPerBlock: 3           // runs in one version before switching to the other
  },

  // Version B Prep screen presets
  prep: {
    maxPresets: 3,            // saved presets (Last run is extra and automatic)
    nameMaxLength: 16
  },

  // Per item: buy / sell price and effect numbers.
  // buy: null = cannot be bought (valuables are for selling only).
  items: {
    apple:       { buy: 30,   sell: 15,  hunger: 50 },                       // prices (placeholder)
    big_apple:   { buy: 70,   sell: 35,  hunger: 100 },                      // prices (placeholder)
    berry:       { buy: 40,   sell: 20,  heal: 30 },                         // prices (placeholder)
    ether:       { buy: 150,  sell: 75,  pp: 10 },                           // prices (placeholder)
    elixir:      { buy: 400,  sell: 200 },                                   // restores all PP; prices (placeholder)
    revive_seed: { buy: 300,  sell: 150, reviveHpPercent: 50 },              // prices (placeholder)
    escape_orb:  { buy: 250,  sell: 125 },                                   // prices (placeholder)
    blast_seed:  { buy: 100,  sell: 50,  damage: 30, range: 1 },             // range 1 = front tile; prices (placeholder)
    sleep_orb:   { buy: 150,  sell: 75,  sleepTurns: 5 },                    // prices (placeholder)
    throw_stone: { buy: 20,   sell: 10,  damage: 10, range: 5 },             // prices (placeholder)
    gold_nugget: { buy: null, sell: 300 },                                   // sell price (placeholder)
    shiny_gem:   { buy: null, sell: 800 }                                    // sell price (placeholder)
  }
};
