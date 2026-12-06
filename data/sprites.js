// All pixel art, written as rows of characters ('.' = see-through) with a small palette each, and
// drawn without smoothing (ui/sprite.js). Designs and colours follow DESIGN.md.
//
// Each sprite has one hand-drawn base picture. Its animation frames are built from that picture by
// moving parts of it:  idle: [base, breathing]   walk: [one foot up, base, other foot up, base]
// Symmetric figures are written as their left half and mirrored.

const mirror = (half) => half.map((row) => row + [...row].reverse().join(''));
const blank = (width) => '.'.repeat(width);

// Replaces some rows of a picture (for variations on a shared body).
const edit = (rows, changes) => rows.map((row, y) => (changes[y] !== undefined ? changes[y] : row));

// Breathing: everything above `split` settles down by one pixel.
function breathe(rows, split) {
  const w = rows[0].length;
  return [blank(w), ...rows.slice(0, split - 1), ...rows.slice(split)];
}

// A step: the lower part of one side (from row `legs` down) lifts by one pixel.
function step(rows, legs, left) {
  const w = rows[0].length, half = w >> 1;
  return rows.map((row, y) => {
    if (y < legs) return row;
    const below = y + 1 < rows.length ? rows[y + 1] : blank(w);
    return left ? below.slice(0, half) + row.slice(half) : row.slice(0, half) + below.slice(half);
  });
}

function animate(base, { split, legs }) {
  return Object.freeze({
    idle: Object.freeze([base, breathe(base, split)]),
    walk: Object.freeze([step(base, legs, true), base, step(base, legs, false), base])
  });
}

function sprite(palette, base, motion) {
  return Object.freeze({ palette: Object.freeze(palette), rows: base, frames: animate(base, motion) });
}
// ---------------------------------------------------------------- the townsfolk (24x24)
// One shared body; hair or hood, face and clothes details differ.
const PERSON = mirror([
  '............', '............', '.......ooooo', '......ohhhhh', '.....ohhhhhh', '.....ohhssss', '.....ohsssss', '.....ohssess',
  '.....ohsssss', '......oshsss', '.......ossss', '......oootoo', '....oocccttc', '...occcccctc', '..occocccctc', '..occocccctc',
  '..osooccccct', '...o.occcccc', '.....occcccc', '.....occcccc', '.....oddddoo', '.....oddo...', '.....obbo...', '....oooo....'
].map((row) => row.slice(0, 12)));

function person(palette, changes = {}) {
  return sprite({ o: '#14111f', s: '#e8c9a8', e: '#2a1c28', b: '#241a22', ...palette }, edit(PERSON, changes), { split: 12, legs: 20 });
}

export const SPRITES = Object.freeze({
  // ---------------------------------------------------------------- starters (24x24)
  dolmoss: sprite({ o: '#1c1b22', s: '#8d8a94', m: '#6f9a4a', g: '#ffb347' }, [
      '........................',
      '.........oooooo.........',
      '.......oossssssoo.......',
      '......osssssssssso......',
      '......ossggssggsso......',
      '......ossggssggsso......',
      '.......osssssssso.......',
      '........oooooooo........',
      '.....oommmmmmmmmmoo.....',
      '....ommmmmmmmmmmmmmo....',
      '.....oommmmmmmmmmoo.....',
      '.....ossssmmmmsssso.....',
      '....ossssssmmsssssso....',
      '....ossssssmmsssssso....',
      '.....oooooooooooooo.....',
      '...oossssssssssssssoo...',
      '..osssssssssssssssssso..',
      '..osssssssssssssssssso..',
      '..osssssssssssssssssso..',
      '...osssssssssssssssso...',
      '....oooooooooooooooo....',
      '.....osso......osso.....',
      '.....oooo......oooo.....',
      '........................'
    ], { split: 8, legs: 21 }),
  origale: sprite({ o: '#24202e', p: '#efe6d0', c: '#c4b697', i: '#3d6fb6' }, [
      '........................',
      '..........oooo..........',
      '.........oppppo.........',
      '.........opppipoo.......',
      '.........opppppiiiio....',
      '..........oppoooiiio....',
      '..........oppo..........',
      '..........oppo..........',
      '.........oppppo.........',
      '....ooooopppppoo........',
      '...oppppppppppppo.......',
      '..opppcccppppppppo......',
      '.ooopppccccppppppo......',
      'ooooopppppccccpppo......',
      'ppooooopppppppppo.......',
      'oo..oooooppppppo........',
      'pp.....ooooooooo........',
      'pp.......cc..cc.........',
      '.........cc..cc.........',
      '.........cc..cc.........',
      '.........cc..cc.........',
      '........iii.iii.........',
      '........................',
      '........................'
    ], { split: 9, legs: 17 }),
  patchmere: sprite({ o: '#2a1f2d', r: '#d97b8f', t: '#5fa8a0', c: '#f3dcc0' }, [
      '........................',
      '........................',
      '........................',
      '........................',
      '.........oooooo.........',
      '.......oorrrrrroo.......',
      '.....oorrrrttrrrroo.....',
      '....orrrorttttrorrro....',
      '...orrrrorttttrorrrro...',
      '..ottttorrrrrrrrotttto..',
      '..ottttorrrrrrrrotttto..',
      '.ottttoorrrrrrrrootttto.',
      '.ooooooottttttttooooooo.',
      '.orrrrottttttttttorrrro.',
      '.orrrrottttttttttorrrro.',
      '.oooooooooooooooooooooo.',
      '.occcccccccccccccccccco.',
      '..occoooccccccccooocco..',
      '..occcccccccccccccccco..',
      '...occccccoooocccccco...',
      '....oooooooooooooooo....',
      '....occo.oooooo.occo....',
      '....oooo........oooo....',
      '........................'
    ], { split: 16, legs: 20 }),
  // ---------------------------------------------------------------- Blackwater Undercroft (16x16)
  // an eyeless cave newt: broad flat head, frilled gills, glowing spots
  murkglim: sprite({ o: '#101a24', s: '#b9c9c4', g: '#c97f8e', p: '#7df2d0' }, mirror([
    '........', '........', '....oooo', '..oossss', '.gosssss', 'ggosssss', '.gosspss', 'ggoooooo',
    '..osssss', '..osssps', '...ossss', '...osssp', '..oossss', '.osoosss', '.oo..ooo', '........'
  ]), { split: 8, legs: 13 }),
  // a moth with two heavy water-drop wings
  sobwing: sprite({ o: '#12202e', b: '#6d7f99', w: '#8fd3ff', h: '#e8fbff' }, mirror([
    '..o.....', '...o....', '....o.oo', '..oo.obb', '.owwoobb', '.owhwobo', 'owwhwobo', 'owwwwobb',
    'owwwwwob', '.owwwwob', '.owwwobb', '..owwobb', '...oo.ob', '.......o', '........', '........'
  ]), { split: 10, legs: 11 }),

  // ---------------------------------------------------------------- The Mutterstacks
  // a bookworm of curled pages bound with red thread, spectacle rings, a ribbon bookmark (24x24)
  folioworm: sprite({ o: '#2b1d14', p: '#e5cf9a', b: '#a4432f', r: '#4a3b2a' }, [
    '........................', '........................', '........................', '........................',
    '........................', '........................', '..............oooooo....', '.............oppppppo...',
    '......oooo..oprrpprrpo..', '.....oppppooprpprrpprpo.', '..oooobbbbpoprpprrpprpo.', '.opppoppppbopprrpprrppo.',
    '.obbbobbbbpopppppppppo..', '.opppoppppbopppooopppo..', '.obbbobbbbpoopppppppo...', '.opppoppppboooooooooo...',
    'booooooooooo............', 'bb.oo..oo..oo...........', '.bb.....................', '..b.....................',
    '........................', '........................', '........................', '........................'
  ], { split: 11, legs: 15 }),
  // a wobbly ink blot with drip arms, white eyes and a folded paper crown (16x16)
  smearling: sprite({ o: '#0c0a14', i: '#2e2750', s: '#6a5acd', p: '#f2ead8' }, mirror([
    '......o.', '......po', '.....opp', '.....opp', '....oooo', '...oiiii', '..oisiii', '..osiipp',
    '.oiiiipp', 'ooiiiiii', 'oioiiiii', 'o.oiiiio', '...oiiii', '..oiiioi', '..ooo.oo', '........'
  ]), { split: 9, legs: 13 }),

  // ---------------------------------------------------------------- Gloaming Carnival
  // a wind-up tin beetle: toy drum shell, key on its back, drumstick legs, painted cheeks (24x24)
  clatterkey: sprite({ o: '#1d1418', t: '#a8b0b8', r: '#c7463c', g: '#e6b84f' }, mirror([
    '............', '.........ooo', '........oggg', '........og..', '........oggg', '.........ooo', '..........og', '......oooooo',
    '....oorrrrrr', '...orrgrrgrr', '...orgrggrgr', '...orrgrrgrr', '...ogggggggg', '..oooooooooo', '..ottttttttt', '..ottoottttt',
    '..orrtttttoo', '..oottttttto', '...ooooooooo', '..gg.ot..ot.', '.gg..ot..ot.', 'gg...oo..oo.', '............', '............'
  ]), { split: 13, legs: 19 }),
  // a snake of faded carousel ribbon: candy stripes, button eyes, zigzag mouth, brass bead tail (16x16)
  fraycoil: sprite({ o: '#211522', p: '#8e4a7e', c: '#f0d9b5', b: '#d4a24c' }, [
    '.....oooooo.....', '....oppppppo....', '...ocbbccoocco..', '...ocbbccoocco..', '...opopopopopo..', '....oppppppo....',
    '.....occcco.....', '......oppo......', '...ooooccoooo...', '..oppppppppppo..', '.occcooooooccco.', '.opppoooooopppo.',
    '..occccccccccco.', '...oppppppppppbb', '....oooooooooobb', '................'
  ], { split: 8, legs: 13 }),

  // ---------------------------------------------------------------- more dungeon natives
  // a squat toad wearing a length of rusty drainpipe across its back (24x24)
  pipetoad: sprite({ o: '#14201a', g: '#5f8a62', b: '#c9d39a', r: '#a0623a', e: '#ffd27a' }, mirror([
    '............', '............', '............', '...ooooooooo', '..orrorrrrrr', '..orrorrrrrr', '...ooooooooo', '....oooo.ooo',
    '...ogeegoggg', '...ogeoggggg', '..oggggggggg', '.ogggggggggg', '.oggoooooooo', 'oggggbbbbbbb', 'oggggbbbbbbb', 'ogggobbbbbbb',
    'oggggobbbbbb', '.oggogoobbbb', '.ogoogggoooo', 'oggogoggo...', 'oooooooooo..', '............', '............', '............'
  ]), { split: 13, legs: 18 }),
  // a snail whose shell is an old brass valve wheel (16x16)
  valvesnail: sprite({ o: '#1a1614', s: '#b7c4a8', r: '#c89a45', d: '#8a4b30', e: '#14111f' }, [
    '................', '................', '.....oooooo.....', '....orrrrrro....', '...orrorrorro...', '...orrroorrro...', '...orooddooro...', '...orrroorrro...',
    '...orrorrorro.o.', '....orrrrrro.oeo', '.....oooooo..oso', '....oddddddoosso', '..oosssssssssso.', '.osssssssssssoo.', '.ooooooooooooo..', '................'
  ], { split: 11, legs: 13 }),
  // a prickly ball of old quill pens with inky eyes (16x16)
  quillbur: sprite({ o: '#17131c', k: '#4a3d5c', q: '#e8e2d0', i: '#3d6fb6' }, mirror([
    '..q.....', '..oq..q.', 'q..oq.oq', 'oq..oqko', '.oqqkkkk', '..okkqkk', 'qqokqkkk', '..okkiqk',
    'qqokkiik', '.ookkkkk', '..qokkoo', '.q.ookkk', '....oooo', '...oii.o', '...ooo..', '........'
  ]), { split: 9, legs: 13 }),
  // a drip of red sealing wax with a brass seal stuck on its head (16x16)
  waxwick: sprite({ o: '#240d10', r: '#b8323a', h: '#e86a62', g: '#e6b84f', e: '#fff4e0' }, mirror([
    '........', '......oo', '.....ogg', '.....ogg', '......oo', '.....orr', '....orhr', '...orhrr',
    '...orrrr', '..orerrr', '..orerrr', '.orrrrrr', '.orrrroo', 'orrorrrr', 'ooo.oooo', '........'
  ]), { split: 10, legs: 13 }),
  // a torn kite with a face and a trailing string of bows (24x24)
  tatterkite: sprite({ o: '#1b1420', y: '#d9a441', p: '#7a4a8a', c: '#e9e2d0', s: '#bfb6a6' }, [
    '..........oo............', '.........oyyo...........', '........oycyyo..........', '.......oppccyyo.........',
    '......opppccyyyo........', '.....oypoyccyoyyo.......', '....oyyyoyccyoyyyo......', '...occcccccccccccco.....',
    '....oyyyoooooopppo......', '.....oyyocccopppo.......', '......oyyoooopp.o.......', '.......oyyccypo.........',
    '........oyccyo..........', '.........occo...........', '..........oo............', '...........s............',
    '..........pps...........', '.............s..........', '............spp.........', '...........s............',
    '.........pps............', '............s...........', '.............s..........', '........................'
  ], { split: 11, legs: 16 }),
  // a walking stack of torn admission tickets (16x16)
  stubbin: sprite({ o: '#1d1510', t: '#e3c9a0', r: '#c0483c', d: '#b89a70' }, mirror([
    '........', '...ooooo', '..ottttt', '..orrrrr', '...ooooo', '..ottttt', '..ottott', '..otttto',
    '...ooooo', '.ottttdd', '.otrrrrr', '..oooooo', '....od..', '....od..', '...ooo..', '........'
  ]), { split: 8, legs: 12 }),

  // ---------------------------------------------------------------- natives added with the bestiary (16x16)
  // a mud-covered spiral sea snail on a slug foot
  siltwhelk: sprite({ o: '#17140f', s: '#6e5a3e', h: '#b59a68', m: '#4a5530', b: '#8d9a6a', e: '#f2e6a0' }, [
    '................', '.........o......', '......ooosooo...', '.....omsssssso..', '....omsshhhssso.', '....osshhhhhsso.', '..o.oshhhsshhso.', '.oeoeshhshmshsso',
    '.obobshhhsshhso.', '.obobsshhhhhsmo.', '.obobssshhhsmso.', 'obbbbbsmsssssbbo', 'obbbbbbbbsbbbbbo', 'obbbbbbbbbbbbbbo', 'omooooooooooommo', '.o...........oo.'
  ], { split: 10, legs: 13 }),
  // a square sewer grate on little legs, eyes glowing between the bars
  grateling: sprite({ o: '#121417', i: '#7b828f', d: '#262a33', e: '#ffd257', r: '#a35a2e' }, [
    '................', '..oooooooooooo..', '.oiiiiiiiiiiiio.', '.oiiddiddrddiio.', '.oiiddrddiddiio.', '.oiiddiddiddiio.', '.oiieeiddieeiio.', '.oriddiddiddiio.',
    '.oiiddiddiddiio.', '.oirddiddiddiio.', '.oiiddiddiddiio.', '.oiiddiddiddrio.', '.oiiiiiiiiiiiio.', '..oiiooiiooiio..', '..oiio.oo.oiio..', '...oo......oo...'
  ], { split: 9, legs: 13 }),
  // a moth whose wings are two leather book covers with page edges
  bindmoth: sprite({ o: '#1a1216', c: '#8c3a3a', p: '#efe4c8', g: '#d8b04a', b: '#5b4a3e', e: '#ffffff' }, [
    '....obo..obo....', '.....oboobo.....', '.oooooobboooooo.', 'occccccbbcccccco', 'occcccceecccccco', 'occgcccbbcccgcco', 'occgcccbbcccgcco', 'occgcccbbcccgcco',
    'occgcccbbcccgcco', 'occccccbbcccccco', 'occccccbbcccccco', 'oppppppbbppppppo', '.oooooobboooooo.', '......obbo......', '.......oo.......', '................'
  ], { split: 9, legs: 12 }),
  // a flickering flame of ink with a blue heart
  inkwisp: sprite({ o: '#07070f', k: '#26244a', i: '#4f7fd6', w: '#ffffff', e: '#0d0c1c' }, [
    '.......ooko.....', '......okko......', '.....okkkko.....', '....okkkkkko....', '....okkkkkko....', '...okkkkkkkko...', '..okkkkkkkkkko..', '...okkkkkkkko...',
    '..okkwwiiwwkko..', '..okkkeiiekkko..', '..okkiiiiiikko..', '..okkkiiiikkko..', '...okkkiikkko...', '....okkkkkko....', '....oooooooo....', '...oko....oko...'
  ], { split: 7, legs: 13 }),
  // a stuffed prize doll whose seam has split into a cotton-filled mouth
  cottonmaw: sprite({ o: '#1e1418', f: '#d88aa0', x: '#1b1a24', w: '#f5f1e6', d: '#7a3b52', r: '#e8c04a' }, [
    '.......oo.......', '.....ooffoo.....', '....offffffo....', '...offffffffo...', '...ofxffffxfo...', '..offffffffffo..', '...offffffffo...', '...owdwwwdwwo...',
    '...owwwdwwwdo...', '.oo.offffffo.oo.', 'offoffffffffoffo', '.oooffffffffooo.', '...offdfdfdfo...', '...offffffffo...', '...offffffffo...', '...offooooffo...'
  ], { split: 9, legs: 13 }),
  // a centipede whose back is a row of brass organ pipes
  calliopede: sprite({ o: '#140f0c', h: '#6c3d2a', b: '#8a4a32', p: '#e0b04c', d: '#2a1a10', e: '#ffe9a0' }, [
    '................', '........o.......', '.......odo......', '.....o.opo......', '....odoopo.o....', '....opoopoodo...', '....opoopoopo...', '..ooopoopoopo...',
    '.ohhopoopoopo...', 'ohehbbbbbbbbbo..', 'ohhhbbbbbbbbbbo.', 'ohhhbbbbbbbbbbo.', '.ohhbbbbbbbbbbo.', '..oobobbobbobo..', '....o.oo.oo.o...', '................'
  ], { split: 9, legs: 12 }),

  // ---------------------------------------------------------------- the Forgotten
  // too tall and thin, a faded uniform, a painted smile that never faces quite the right way (24x24)
  smiling_steward: sprite({ o: '#0b0a10', u: '#3a3346', m: '#e9e2d0', r: '#b3374a' }, [
    '.........oooooo.........', '........ommmmmmo........', '........ommommomo.......', '........ommmmmmmo.......',
    '........ommrmmmro.......', '........ommmrrrmo.......', '.........ommmmmo........', '..........ooooo.........',
    '........oouuruuoo.......', '.......ouuuuruuuuo......', '......ouoouuruuouo......', '......ouo.ouruo.ouo.....',
    '......ouo.ouruo.ouo.....', '......ouo.ouuuo.ouo.....', '......omo.ouuuo.omo.....', '......oo..ouuuo..oo.....',
    '..........ouuuo.........', '.........ouuouuo........', '.........ouo.ouo........', '.........ouo.ouo........',
    '.........ouo.ouo........', '.........ouo.ouo........', '........oooo.oooo.......', '........................'
  ], { split: 8, legs: 18 }),
  // a marionette with cut strings, head tilted, a button mouth (16x16)
  unstrung: sprite({ o: '#150f12', c: '#c9b59a', r: '#6b4a56', l: '#d8d2c4' }, [
    '....l......l....', '.....l....l.....', '.....loooo......', '....occcccco....', '....ococccco....', '....occcocco....',
    '.....occooco....', '......oooo......', '....oorrrroo....', '..loorrrrrrool..', '..l.orrrrrro.l..', '.occorrrrrro.co.',
    '.oo..orrrro..oo.', '......oro.occo..', '.....occo..oo...', '.....oooo.......'
  ], { split: 8, legs: 13 }),

  // ---------------------------------------------------------------- the townsfolk
  maud: person({ h: '#5b4a3a', c: '#6b5844', t: '#e6b84f', d: '#3d3228' }, {
    2: '.......oooooooooo.......', 3: '......ohhhhhhhhhho......', 11: '......oootttttooo.......'.slice(0, 24)
  }),
  odile: person({ h: '#7a7480', c: '#4a3b2a', t: '#e5cf9a', d: '#2f251b', g: '#d4a24c' }, {
    0: '..........oooo..........', 1: '.........ohhhho.........', 7: '.....ohsggeggeggsho.....'.slice(0, 24)
  }),
  bram: person({ h: '#8a5a34', c: '#2f4f6f', t: '#f2ead8', d: '#22344a' }, {
    3: '......osssssssssso......', 4: '.....ohssssssssssho.....', 9: '......oshhhhhhhhso......', 15: '..occocttttttttcocco....'.slice(0, 24)
  }),
  isolde: person({ h: '#2c2a3a', c: '#3f5c46', t: '#d9e8c8', d: '#2a3d2f' }, {
    9: '.....ohhsssssssshho.....', 10: '.....ohhossssssohho.....', 11: '.....ohhootooto ohho....'.replace(' ', 'o').slice(0, 24), 12: '....ohhcccttttccchho....'
  }),
  corwen: person({ h: '#7a3a22', c: '#6b3a2e', t: '#ffb454', d: '#40231c' }, {
    8: '.....ohshhhhhhhhsho.....', 9: '......ohhhhhhhhhho......', 10: '.......ohhhhhhhho.......'
  }),
  vesper: person({ h: '#2a2238', c: '#352b45', t: '#8d86a8', d: '#1d1828', s: '#cbb3a6' }, {
    5: '.....ohhhssssssshhho....'.slice(0, 24), 6: '.....ohhsssssssshho.....', 16: '..osooccccctttcccccooo..'.slice(0, 24)
  })
});

// ---------------------------------------------------------------- you, the Lantern Keeper (24x24)
// A small hooded figure in a long patched coat, face in shadow with two calm eyes, a brass lantern
// in one hand and a satchel across the body. Seen from the front, the back and the side.
const KEEPER_PALETTE = Object.freeze({ o: '#14111f', c: '#3b4a6b', d: '#27324d', l: '#ffc65c', b: '#8a5a3c', f: '#1b1830', e: '#f2ead8', s: '#c9a27a' });
const keeper = (rows) => sprite(KEEPER_PALETTE, rows, { split: 11, legs: 20 });

export const KEEPER = Object.freeze({
  down: keeper([
    '........................', '.........oooooo.........', '........occccccooo......', '.......occccccccco......',
    '.......occffffffco......', '.......ocffffffffco.....', '.......ocffeffeffco.....', '.......ocffffffffco.....',
    '.......occffffffco......', '........occccccco.......', '.......ooddddddoo.......', '......ocbbcccccccoo.....',
    '.....occcbbccccccco.....', '.....occccbbcccccco.....', '.....ocoocccbbccoclo....', '.....osoocdccbbbolllo...',
    '......ooccccccbbolllo...', '.......occcccdcbbolo....', '.......ocddccccccoo.....', '......occddcccccccoo....',
    '......occccccccccco.....', '......oooddoooddooo.....', '........oddo.oddo.......', '........oooo.oooo.......'
  ]),
  up: keeper([
    '........................', '.........oooooo.........', '........occccccooo......', '.......occccccccco......',
    '.......occccccccco......', '.......occcccccccco.....', '.......occcccccccco.....', '.......occcccccccco.....',
    '.......occddccccco......', '........occccccco.......', '.......ooddddddoo.......', '......occcccccbbcoo.....',
    '.....occccccbbcccco.....', '.....occccbbcccccco.....', '....olocbbccccccoco.....', '...olllbbbcccdccooo.....',
    '...olllbbccccccco.......', '....olobbcdccccco.......', '.......ccccccddco.......', '......occccccddcoo......',
    '......occccccccccco.....', '......oooddoooddooo.....', '........oddo.oddo.......', '........oooo.oooo.......'
  ]),
  right: keeper([
    '........................', '.........ooooo..........', '........occcccoo........', '.......occcccccco.......',
    '.......occcccfffo.......', '.......occccffffo.......', '.......occccffefo.......', '.......occccffffo.......',
    '.......occcccfffo.......', '........occcccco........', '.......oodddddo.........', '.......ocbbcccco........',
    '......occcbbcccco.......', '......occccbbcccco......', '.....obbcccccocccoo.....', '.....obbbcccccsollloo...',
    '.....obbbccdccoolllo....', '......obbccccccoolo.....', '.......occddcccco.......', '.......occddccccco......',
    '......occcccccccco......', '......ooodddodddoo......', '........oddoodddo.......', '........ooo..oooo.......'
  ])
});
