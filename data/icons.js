// Small pixel pictures, written like data/sprites.js ('.' = see-through): every item (12x12) and the
// signs the screens use instead of numbers (9x9). Each item has its own outline, so items can be
// told apart without relying on colour.

const art = (palette, rows) => Object.freeze({ palette: Object.freeze({ o: '#17131f', ...palette }), rows: Object.freeze(rows) });

export const ITEM_ART = Object.freeze({
  mending_paste: art({ b: '#9a6a44', w: '#f4ecd8', r: '#ff6f86' }, [
    '............', '...oooooo...', '...obbbbo...', '..oooooooo..', '..owwwwwwo..', '..owwrrwwo..',
    '..owrrrrwo..', '..owrrrrwo..', '..owwrrwwo..', '..owwwwwwo..', '...oooooo...', '............']),
  keen_drop: art({ b: '#6cc6ff', w: '#ffffff' }, [
    '............', '.....oo.....', '.....oo.....', '....obbo....', '....obbo....', '...obbbbo...',
    '..obwbbbbo..', '..obwbbbbo..', '..obbbbbbo..', '...obbbbo...', '....oooo....', '............']),
  keen_flask: art({ c: '#b98a5a', b: '#6cc6ff', w: '#dff3ff' }, [
    '....oooo....', '....occo....', '....owwo....', '....owwo....', '....owwo....', '...owwwwo...',
    '..obbbbbbo..', '.obbwbbbbbo.', '.obbbbbbwbo.', '.obbbbbbbbo.', '..oooooooo..', '............']),
  ember_knot: art({ y: '#ffc65c', r: '#ff6a3a' }, [
    '............', '..oo....oo..', '.oyyo..oyyo.', '.oy.yooy.yo.', '.oyyyrryyyo.', '..ooyrryoo..',
    '...oyyyyo...', '..oyyooyyo..', '.oyyo..oyyo.', '.oyo....oyo.', '.oo......oo.', '............']),
  hearth_brew: art({ w: '#e8e0ff', b: '#8a5a3c', c: '#c4a8ff', d: '#f2ead8' }, [
    '...w..w.....', '....w..w....', '...w..w.....', '............', '.oooooooo...', '.obbbbbbooo.',
    '.occccccoco.', '.occccccoco.', '.ocdccccooo.', '..occcco....', '..oooooo....', '............']),
  keepsake_locket: art({ s: '#d8d2c4', g: '#c4a8ff', w: '#ffffff' }, [
    '..s......s..', '...s....s...', '....s..s....', '.....ss.....', '..ooo..ooo..', '.ogggoogggo.',
    '.ogwggggggo.', '.oggggggggo.', '..oggggggo..', '...oggggo...', '....oggo....', '.....oo.....']),
  firefly_jar: art({ c: '#b98a5a', w: '#dff3ff', y: '#b8f27a', h: '#ffffff' }, [
    '...oooooo...', '...occcco...', '..oooooooo..', '..ow....wo..', '..o..yy..o..', '..o.yhhy.o..',
    '..oy.yy..o..', '..o....y.o..', '..o.y....o..', '..o....w.o..', '..oooooooo..', '............']),
  wax_stopples: art({ w: '#f2e2b0', d: '#c9a86a' }, [
    '............', '..ooo..ooo..', '.owwwoowwwo.', '.owwwoowwwo.', '.odwwoodwwo.', '..owo..owo..',
    '..owo..owo..', '..odo..odo..', '..odo..odo..', '...o....o...', '............', '............']),
  steadfast_pin: art({ g: '#e6b84f', r: '#4aa37a', w: '#f4ecd8', s: '#c8ccd8' }, [
    '............', '....oooo....', '..ooggggoo..', '.oggrrrrggo.', '.ogrrwwrrgo.', '.ogrwwwwrgo.',
    '.ogrrwwrrgo.', '.oggrrrrggo.', '..ooggggoo..', '....osso....', '.....ss.....', '.....s......']),
  home_thread: art({ b: '#9a6a44', t: '#ff9f68', d: '#d0703c' }, [
    '............', '..oooooooo..', '..obbbbbbo..', '...oooooo...', '...otttto...', '...oddddo...',
    '...ottttott.', '...oddddo.t.', '...oooooo.t.', '..obbbbbbot.', '..oooooooo..', '............']),
  flashpowder_twist: art({ r: '#d8604a', y: '#ffe08a', w: '#ffffff' }, [
    '.......y.y..', '........w...', '.......y.y..', '......o.....', '.....oro....', '....oorro...',
    '...orrrrro..', '..orryyrrro.', '..orryyrrro.', '..orrrrrrro.', '...ooooooo..', '............']),
  nodding_powder: art({ p: '#5a6fc0', w: '#f4ecd8' }, [
    '............', '....oooo....', '...opoopo...', '....oooo....', '...oppppo...', '..oppwwppo..',
    '.oppwwppppo.', '.oppwwppppo.', '.opppwwpppo.', '..oppppppo..', '...oooooo...', '............']),
  sling_pebble: art({ s: '#9c9aa8', d: '#6c6a7a', w: '#e0deea' }, [
    '............', '............', '....oooo....', '..oossssoo..', '.osswsssso..', '.oswsssssdo.',
    '.ossssssddo.', '.osssssdddo.', '..oddddddo..', '...oooooo...', '............', '............']),
  faded_crownpiece: art({ g: '#e6c66a', d: '#9a7a30' }, [
    '............', '....oooo....', '..ooggggoo..', '.oggggggggo.', '.ogdggggdgo.', '.ogddddddgo.',
    '.ogddddddgo.', '.oggggggggo.', '..ooggggoo..', '....oooo....', '............', '............']),
  starglass_shard: art({ b: '#8fe8f2', w: '#ffffff', p: '#a884f0' }, [
    '......oo....', '.....obbo...', '....obwbo...', '....obwbbo..', '...obwbbbo..', '...obwbbpo..',
    '..obwbbppo..', '..obbbppo...', '...obppo....', '....opo.....', '.....o......', '............']),
  parcel: art({ b: '#c08a52', d: '#8a5a32', s: '#e8d8b0' }, [
    '............', '.....ss.....', '....s..s....', '.oooooooooo.', '.obbbsbbbbo.', '.obbbsbbbbo.',
    '.osssssssso.', '.obbbsbbbdo.', '.obbbsbbbdo.', '.oddddddddo.', '.oooooooooo.', '............'])
});

export const ICONS = Object.freeze({
  heart: art({ r: '#ff5f73', h: '#ffc4cc' }, ['.........', '.rr...rr.', 'rhrr.rrrr', 'rhrrrrrrr', 'rrrrrrrrr', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....']),
  mind: art({ y: '#a98bff', c: '#d9ccff', w: '#ffffff' }, ['....y....', '...yy....', '...yyy...', '..yycyy..', '.yyccyy..', '.yycccyy.', '.yccwccy.', '..ycccy..', '...yyy...']),
  spark: art({ b: '#6cc6ff', w: '#ffffff' }, ['....b....', '....b....', '...bbb...', '..bbwbb..', 'bbbwwwbbb', '..bbwbb..', '...bbb...', '....b....', '....b....']),
  sword: art({ w: '#f0f2fa', b: '#ffb454' }, ['.......ww', '......www', '.....www.', '....www..', '.b.www...', '.bbww....', '..bb.....', '.bbbb....', 'bb..b....']),
  shield: art({ g: '#d8dcea', w: '#8fb4e8', b: '#4f78b8' }, ['ggggggggg', 'gwwwgbbbg', 'gwwwgbbbg', 'ggggggggg', 'gbbbgwwwg', '.gbbgwwg.', '..gbgwg..', '...ggg...', '....g....']),
  bag: art({ b: '#b07a4c', y: '#ffc65c' }, ['...bbb...', '..b...b..', '.ooooooo.', '.obbbbbo.', '.obbybbo.', '.obbbbbo.', '.obbbbbo.', '.ooooooo.', '.........']),
  star: art({ y: '#ffd76a' }, ['....y....', '....y....', '...yyy...', 'yyyyyyyyy', '.yyyyyyy.', '..yyyyy..', '..yyyyy..', '.yy...yy.', '.y.....y.']),
  check: art({ g: '#7bd88f' }, ['.........', '........g', '.......gg', '......gg.', 'g....gg..', 'gg..gg...', '.gggg....', '..gg.....', '.........']),
  lock: art({ g: '#b8bccb', y: '#8a8fa3' }, ['...ggg...', '..g...g..', '..g...g..', '.yyyyyyy.', '.yyyoyyy.', '.yyyoyyy.', '.yyyyyyy.', '.yyyyyyy.', '.........']),
  moon: art({ m: '#c9d6ff' }, ['...mmm...', '..mmm....', '.mmm.....', '.mmm.....', '.mmm.....', '.mmmm...m', '..mmmmmm.', '...mmmm..', '.........']),
  coin: art({ y: '#f2c94c', w: '#fff2c0', d: '#a87f22' }, ['...yyy...', '..ywwyy..', '.ywyyyyy.', '.ywyddyy.', '.yyyddyy.', '.yyyyyyy.', '..yyyyy..', '...yyy...', '.........']),
  wound: art({ y: '#ffc65c' }, ['..yyy....', '.y...y...', '.y...y...', '..yyy....', '...y.....', '...y.....', '...yy....', '...y.....', '...yy....']),
  up: art({ g: '#7bd88f' }, ['....g....', '...ggg...', '..ggggg..', '.ggggggg.', '...ggg...', '...ggg...', '...ggg...', '...ggg...', '.........']),
  down: art({ r: '#ff8a7a' }, ['.........', '...rrr...', '...rrr...', '...rrr...', '...rrr...', '.rrrrrrr.', '..rrrrr..', '...rrr...', '....r....'])
});