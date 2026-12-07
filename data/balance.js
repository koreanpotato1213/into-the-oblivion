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

  // Monster stats. Nerve is used once Sanity drains.
  species: {
    dolmoss:   { hp: 70, power: 4, guard: 3, nerve: 10 },
    origale:   { hp: 52, power: 5, guard: 1, nerve: 5 },
    patchmere: { hp: 62, power: 3, guard: 2, nerve: 25 },
    // the dungeon natives (wild ones are weaker: see dungeon.wild)
    murkglim:   { hp: 50, power: 3, guard: 2, nerve: 20 },
    sobwing:    { hp: 42, power: 4, guard: 0, nerve: 10 },
    folioworm:  { hp: 60, power: 3, guard: 3, nerve: 15 },
    smearling:  { hp: 48, power: 5, guard: 1, nerve: 5 },
    clatterkey: { hp: 66, power: 4, guard: 4, nerve: 20 },
    fraycoil:   { hp: 54, power: 6, guard: 1, nerve: 10 },
    pipetoad:   { hp: 64, power: 3, guard: 3, nerve: 15 },
    valvesnail: { hp: 58, power: 3, guard: 4, nerve: 20 },
    quillbur:   { hp: 46, power: 5, guard: 1, nerve: 10 },
    waxwick:    { hp: 56, power: 4, guard: 2, nerve: 15 },
    tatterkite: { hp: 44, power: 5, guard: 0, nerve: 10 },
    stubbin:    { hp: 52, power: 4, guard: 2, nerve: 15 },
    siltwhelk:  { hp: 60, power: 4, guard: 3, nerve: 15 },
    grateling:  { hp: 50, power: 5, guard: 2, nerve: 10 },
    bindmoth:   { hp: 46, power: 5, guard: 1, nerve: 10 },
    inkwisp:    { hp: 42, power: 6, guard: 0, nerve: 10 },
    cottonmaw:  { hp: 66, power: 3, guard: 3, nerve: 20 },
    calliopede: { hp: 50, power: 4, guard: 2, nerve: 15 }
  },

  team: {
    size: 3,                  // companions on a team (one on the field, the rest on the bench)
    shownInSquare: 4,         // how many of your companions walk around the square at once
    nameMax: 10,              // a companion's name (empty = its species name)
    joinAfterJobs: [1, 2],    // the other two starters join after these successful jobs
    maxLineups: 3,            // saved team line-ups at the Lantern House
    sanityMax: 100,
    bench: { hp: 1, hpEvery: 4, sanity: 1, sanityEvery: 5 }   // benched recovery: +hp every hpEvery turns
  },

  // Moves. Power x max Focus stays about focusBudget (Multi-hit: power is per hit, x the average
  // number of hits). Status moves have hand-set Focus and their own numbers below.
  moveRules: {
    focusBudget: 144,
    budgetTolerance: 0.03,    // whole numbers may be this far off (3%)
    multiHits: { min: 2, max: 5 },
    multiAverage: 3.5,
    lineRange: 4,             // Line: tiles ahead
    corridorRadius: 2,        // Room move used in a corridor: walking steps
    previewFlashMs: 260,      // range flash after using a move with its number key
    learnLevel: 6             // the 4th move (levels arrive with growth)
  },

  moves: {
    // dolmoss
    pebble_jab: { power: 9, maxFocus: 16 },
    tumbledown: { power: 12, maxFocus: 12 },
    brace: { maxFocus: 6 },
    topple: { power: 24, maxFocus: 6 },
    // origale
    paper_dart: { power: 9, maxFocus: 16 },
    crease_peck: { power: 4, maxFocus: 10 },
    sharpen_folds: { maxFocus: 6 },
    scrap_flurry: { power: 8, maxFocus: 18 },
    // patchmere
    patch_bump: { power: 9, maxFocus: 16 },
    heavy_quiet: { power: 9, maxFocus: 16 },
    lullaby_hum: { maxFocus: 4 },
    blanket_roll: { power: 12, maxFocus: 12 },
    // murkglim
    frill_swat: { power: 12, maxFocus: 12 },
    cold_slide: { power: 9, maxFocus: 16 },
    spot_shine: { maxFocus: 4 },
    cave_glimmer: { power: 9, maxFocus: 16 },
    // sobwing
    wet_flutter: { power: 8, maxFocus: 18 },
    droplet_spatter: { power: 3, maxFocus: 14 },
    rinse: { maxFocus: 3 },
    droplet_shot: { power: 12, maxFocus: 12 },
    // folioworm
    page_lash: { power: 12, maxFocus: 12 },
    loose_pages: { power: 9, maxFocus: 16 },
    hush: { maxFocus: 3 },
    binding_coil: { power: 18, maxFocus: 8 },
    // smearling
    ink_spit: { power: 9, maxFocus: 16 },
    smudge: { power: 16, maxFocus: 9 },
    spatter_fit: { power: 4, maxFocus: 10 },
    blot_out: { power: 8, maxFocus: 18 },
    // clatterkey
    drum_rap: { power: 12, maxFocus: 12 },
    marching_beat: { power: 9, maxFocus: 16 },
    wind_up: { maxFocus: 4 },
    drumroll: { power: 3, maxFocus: 14 },
    // fraycoil
    fabric_snap: { power: 16, maxFocus: 9 },
    streamer_whip: { power: 9, maxFocus: 16 },
    carousel_spin: { power: 12, maxFocus: 12 },
    tangle: { power: 18, maxFocus: 8 },
    // pipetoad
    pipe_spout: { power: 9, maxFocus: 16 },
    heavy_flop: { power: 12, maxFocus: 12 },
    echo_croak: { maxFocus: 4 },
    flood_burst: { power: 9, maxFocus: 16 },
    // valvesnail
    shell_knock: { power: 12, maxFocus: 12 },
    rust_spray: { power: 8, maxFocus: 18 },
    seal_tight: { maxFocus: 5 },
    pressure_release: { power: 18, maxFocus: 8 },
    // quillbur
    quill_jab: { power: 4, maxFocus: 10 },
    bristle: { power: 9, maxFocus: 16 },
    fresh_ink: { maxFocus: 6 },
    quill_volley: { power: 12, maxFocus: 12 },
    // waxwick
    wax_dab: { power: 16, maxFocus: 9 },
    hot_drip: { power: 9, maxFocus: 16 },
    harden: { maxFocus: 5 },
    seal_stamp: { power: 18, maxFocus: 8 },
    // tatterkite
    tail_snap: { power: 12, maxFocus: 12 },
    gust: { power: 8, maxFocus: 18 },
    catch_wind: { maxFocus: 6 },
    nosedive: { power: 24, maxFocus: 6 },
    // stubbin
    ticket_flurry: { power: 3, maxFocus: 14 },
    paper_cut: { power: 9, maxFocus: 16 },
    encore: { maxFocus: 4 },
    confetti_burst: { power: 12, maxFocus: 12 },
    // siltwhelk
    sludge_spit: { power: 12, maxFocus: 12 },
    shell_spin: { power: 9, maxFocus: 16 },
    mud_coat: { maxFocus: 5 },
    undertow: { power: 9, maxFocus: 16 },
    // grateling
    bar_bite: { power: 16, maxFocus: 9 },
    rattle: { power: 4, maxFocus: 10 },
    scrape_up: { maxFocus: 6 },
    clang: { power: 12, maxFocus: 12 },
    // bindmoth
    wing_dust: { power: 8, maxFocus: 18 },
    paper_flutter: { power: 12, maxFocus: 12 },
    quiet_wings: { maxFocus: 4 },
    spine_snap: { power: 18, maxFocus: 8 },
    // inkwisp
    ink_flare: { power: 16, maxFocus: 9 },
    spatter: { power: 3, maxFocus: 14 },
    flicker: { maxFocus: 6 },
    blot_wave: { power: 12, maxFocus: 12 },
    // cottonmaw
    seam_bite: { power: 12, maxFocus: 12 },
    stuffing_burst: { power: 8, maxFocus: 18 },
    plump_up: { maxFocus: 5 },
    big_hug: { power: 24, maxFocus: 6 },
    // calliopede
    pipe_blast: { power: 12, maxFocus: 12 },
    march: { power: 3, maxFocus: 14 },
    tune_up: { maxFocus: 6 },
    crescendo: { power: 18, maxFocus: 8 },
  },

  // What the status moves of your starters do
  statusMoves: {
    brace: { guard: 3, turns: 5 },
    sharpen_folds: { power: 3, turns: 5 },
    lullaby_hum: { sanitySelf: 15, sanityBench: 8 },
    spot_shine: { turns: 15 },                // calm in dark rooms for this many turns
    rinse: { sanitySelf: 20 },
    hush: { turns: 10 },                      // whispers do nothing
    wind_up: { multiplier: 2 },               // the next damaging move
    echo_croak: { sanitySelf: 10, sanityBench: 5 },
    seal_tight: { guard: 4, turns: 4 },
    fresh_ink: { power: 3, turns: 5 },
    harden: { guard: 3, turns: 5 },
    catch_wind: { power: 4, turns: 3 },
    encore: { sanitySelf: 10, sanityBench: 6 },
    mud_coat: { guard: 3, turns: 5 },
    scrape_up: { power: 3, turns: 5 },
    quiet_wings: { sanitySelf: 10, sanityBench: 5 },
    flicker: { power: 4, turns: 3 },
    plump_up: { guard: 4, turns: 4 },
    tune_up: { power: 3, turns: 5 }
  },

  // Sanity: the one on the field slowly loses it; low Sanity makes the dungeon lie to you.
  sanity: {
    drainEvery: 6,            // the companion on the field loses drainAmount every this many turns (was 4, D-133)
    drainAmount: 1,           // (Nerve makes every loss that much % smaller)
    faintLoss: 25,            // the others lose this when a teammate faints
    zeroHpLoss: 2,            // HP lost each turn at 0 Sanity
    // at or below each value another hallucination is added (they stack)
    thresholds: { items: 70, enemies: 55, minimap: 40, fog: 25 },
    phantomItems: { every: 12, max: 3, trapChance: 0.5, trapDamage: 5 },   // fake items: vanish, or a trap
    phantomEnemies: { every: 10, max: 3, minDistance: 3 },                 // fake monsters: pop when hit
    // minimap distortion: rows slide up to rowShift minimap tiles. It lies for a while, then shows the truth for
    // clearTurns; each lie lasts lieTurns.min turns at the minimap threshold, up to lieTurns.max at 0 Sanity.
    warp: { rowShift: 3, clearTurns: 5, lieTurns: { min: 6, max: 30 } }
  },

  // The Plea Post: always one job per dungeon; a finished or failed one is replaced.
  jobs: {
    typeWeights: { rescue: 3, retrieval: 2, bounty: 2, delivery: 2, survey: 2 },   // how often each kind of job is posted
    bountyHp: 2.5,            // a bounty's marked monster has this many times its usual HP
    surveyShare: 0.7,         // share of the last floor to explore for a survey
    reward: {                 // money by dungeon (the valuable is set in data/jobs.js)
      blackwater_undercroft: 200,
      mutterstacks: 300,
      gloaming_carnival: 450
    }
  },

  rank: { success: 10, failure: 5 },          // rank points gained and lost (never below 0)

  recruit: {
    recruitChanceDefeat: 0.05,                // a wild monster you beat asks to join
    recruitChanceRescue: 0.15,                // a rescued requester joins instead of the normal reward
    rememberDeparted: 36                      // released companions remembered (they may visit later)
  },

  // Growth (levels, skill trees, team passives). No new currency: passives come from rank milestones.
  growth: {
    maxLevel: 10,
    // total XP needed for levels 2..10
    xpForLevel: [30, 70, 120, 180, 250, 330, 420, 520, 630],
    xpPerEnemy: 10,           // a defeated wild monster: full to the one on the field...
    xpPerForgotten: 20,
    benchShare: 0.5,          // ...and this share to each companion on the bench
    hpPerLevel: 4,
    powerLevels: [3, 6, 9],   // +1 Power on reaching each of these
    guardLevels: [5, 10],     // +1 Guard
    skillPoints: 1,           // to each team member after a successful run
    skillPointsLong: 2,       // ...in a dungeon with at least this many floors:
    longFloors: 5,
    nodeCosts: [1, 1, 2],     // skill points for the 1st, 2nd and 3rd node of a branch
    tree: {
      firstMovePower: 2, secondMoveFocus: 3,
      hp: 8, power: 1, guard: 1,
      nerve: 10, thresholdShift: 5, zeroLossMult: 0.5
    },
    passiveEvery: 20,         // one free passive the first time you reach each multiple of this rank
    passives: {
      steady_lantern: { drainEvery: 9 },
      warm_bench: { recoveryMult: 1.5 },
      shared_courage: { faintLossMult: 0.5 },
      cartographer: {},
      kind_words: { recruitBonus: 0.05 },
      light_sleeper: { fearTrapMult: 0.5 }
    }
  },

  // What the 4th moves do besides damage
  moveRiders: {
    blanket_roll: { stun: 1 },
    binding_coil: { stun: 1 },
    tangle: { stun: 1 },
    blot_out: { weaken: 2, turns: 5 },
    seal_stamp: { stun: 1 }
  },

  // Signature upgrades (the third node of the Moves branch) that need a number
  signatures: { sleeperBonus: 4, spotShineTurns: 30, longerMult: 2 },

  // Showing amounts without numbers
  visual: {
    lowShare: 0.3,            // bars and Focus marks change colour at or below this share
    strengthSteps: [1, 11, 15],   // power needed for 1, 2 and 3 strength marks
    statMax: { hp: 120, power: 12, guard: 8 },   // a full bar in the companion strength display
    endingTurns: 2,           // a timer ring pulses when this few turns are left
    maxSigns: 12,             // most repeated signs shown in a row
    sanityShown: 3,           // Sanity changes at least this big get an effect on the map
    effectMs: 560,            // how long an effect on the map lasts
    fireflies: 90,            // fireflies drifting about each dungeon floor
    mist: 0.04,               // strength of the drifting mist
    // space the dungeon camera keeps clear for the panels around the edges (px)
    hud: { left: 240, right: 190, top: 48, bottom: 120 },
    satchelWidth: 296,        // the side panel (px): the camera keeps you out from under it
    townPanelWidth: 640
  },

  // Pixel art animation and the 2.5D square
  pixelArt: {
    idleFrameMs: 560,         // breathing
    walkFrameMs: 90,          // each step frame
    stepMs: 130,              // the Keeper glides this long to the next tile in the square
    stepShownMs: 320          // others show their walk frames this long after moving a tile
  },

  // Released companions visiting from Farlamp when you come home
  visitors: {
    rolls: 3,                 // separate rolls on each return
    chance: 0.2,              // each roll
    max: 3,
    wanderMs: 1400            // how often one strolls to a neighbouring tile in the square
  },

  // Dialogue: milliseconds per character for each text speed setting
  dialogue: { slow: 55, normal: 28, fast: 10 },
  // Rules shared by every dungeon.
  dungeon: {
    gridW: 40, gridH: 28,
    minRooms: 4, maxRooms: 6,
    roomMinW: 5, roomMaxW: 9, roomMinH: 4, roomMaxH: 6,
    roomGap: 2,               // minimum empty tiles between rooms
    enemiesMin: 3, enemiesMax: 6,
    itemsMin: 3, itemsMax: 6,
    enemySight: 8,            // enemies chase when the walking distance to the player is at most this
    throwRange: 5,            // range for thrown items that are not Sling Pebbles

    // Wild monsters use their species' own starting attack moves.
    wild: {
      hpMult: 0.4,            // wild HP = species HP x this
      damageMult: 0.4,        // wild final damage x this (rounded down, at least 1)
      focusMult: 1            // wild Focus per move = move's max Focus x this
    }
  },

  // The three dungeons. The job target lies on the last floor. Weights are relative.
  dungeons: {
    blackwater_undercroft: {
      floors: 3,
      enemyWeights: { 1: { murkglim: 5, sobwing: 5, pipetoad: 5, valvesnail: 5, siltwhelk: 5, grateling: 5 } },
      lootWeights: {
        firefly_jar: 10, mending_paste: 14, sling_pebble: 12, hearth_brew: 7, keen_drop: 6, keen_flask: 2,
        ember_knot: 2, home_thread: 4, flashpowder_twist: 4, nodding_powder: 3, faded_crownpiece: 5, starglass_shard: 1
      },
      traps: { slick_tile: { min: 2, max: 4 } },
      events: {
        dark_rooms: { share: 0.5, lossEvery: 3, loss: 1 },   // share of rooms that are dark
        fear_traps: { min: 1, max: 2 }
      }
    },
    mutterstacks: {
      floors: 4,
      wild: { hpMult: 0.35, damageMult: 0.35 },   // gentler here: you usually arrive with two companions
      enemyWeights: { 1: { folioworm: 5, smearling: 5, quillbur: 5, waxwick: 5, bindmoth: 5, inkwisp: 5 } },
      lootWeights: {
        keen_drop: 14, keen_flask: 6, wax_stopples: 10, hearth_brew: 7, mending_paste: 8, ember_knot: 2,
        home_thread: 4, flashpowder_twist: 4, nodding_powder: 5, sling_pebble: 6, faded_crownpiece: 5, starglass_shard: 2
      },
      traps: { paper_snare: { min: 1, max: 3 }, ink_puddle: { min: 1, max: 3 } },
      events: { whispers: { minGap: 15, maxGap: 30, loss: 6 } }
    },
    gloaming_carnival: {
      floors: 5,
      enemyWeights: { 1: { clatterkey: 5, fraycoil: 5, tatterkite: 5, stubbin: 5, cottonmaw: 5, calliopede: 5 } },
      lootWeights: {
        mending_paste: 14, ember_knot: 7, steadfast_pin: 9, flashpowder_twist: 11, hearth_brew: 7, keepsake_locket: 3,
        keen_drop: 6, keen_flask: 3, home_thread: 4, nodding_powder: 4, sling_pebble: 5, faded_crownpiece: 5, starglass_shard: 3
      },
      traps: { snap_rope: { min: 1, max: 3 } },
      events: { horror_enemies: { min: 1, max: 3 }, fear_traps: { min: 1, max: 3 } }
    }
  },

  // What the traps do. A fear trap is a big Sanity loss plus one phantom. Each trap works once.
  traps: {
    fear_trap: { sanity: 20 },
    slick_tile: { slide: 2 },
    paper_snare: { hold: 2 },
    ink_puddle: { focus: 5 },
    snap_rope: { damage: 8 }
  },

  // The Forgotten: horror enemies that cannot be recruited. They attack only when next to you.
  forgotten: {
    smiling_steward: { hp: 40, damage: 6, sightLoss: 10, hitLoss: 6 },
    unstrung: { hp: 28, damage: 4, sightLoss: 8, hitLoss: 4 }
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
    fogEveryMs: 3200,         // at very low Sanity the numbers lie briefly this often
    fogGlitchMs: 450,         // ...for this long, then show the truth again
    shakePx: 5,               // screen shake size when you take damage
    shakeMs: 240,             // screen shake duration
    minimapScale: 4,          // minimap pixels per dungeon tile
    fullFlashMs: 1400,        // how long "Satchel full" flashes on the map
    tipMs: 12000              // a first-time tip fades after this long (or on the next key press after 3 s)
  },

  // Animated title background (low-resolution canvas scaled up)
  titleArt: {
    width: 320, height: 214,  // art pixels; drawn at x3 on the 960x640 stage (the world's chunky pixel)
    motes: 40,                // motes of memory rising from the Oblivion
    sinking: 6                // forgotten things slowly sinking into it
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
    parcel:            { buy: null, sell: 0 },      // a delivery job's parcel: never kept after the run
    starglass_shard:   { buy: null, sell: 800 },
    // Sanity and counter items
    hearth_brew:       { buy: 60,   sell: 30,  sanity: 25 },
    keepsake_locket:   { buy: 220,  sell: 110, sanity: 60 },
    firefly_jar:       { buy: 70,   sell: 35,  wardTurns: 30 },         // against dark rooms
    wax_stopples:      { buy: 70,   sell: 35,  wardTurns: 40 },         // against whispers
    steadfast_pin:     { buy: 90,   sell: 45 }                          // this floor, against the Forgotten
  }
};