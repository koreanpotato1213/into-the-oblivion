// Every monster's moves (DESIGN.md sections 3 and 4). Numbers come from balance.js. Names (ko/en)
// live here and are exposed to the UI as strings.js keys 'move.<id>'.
// category: single | multi | surround | line | room | status. level: 1 = known from the start.
// types stays empty: monster types are not part of this build.

import { BALANCE } from './balance.js';

function def(id, category, level, species, en, ko) {
  const n = BALANCE.moves[id];
  return Object.freeze({
    id, category, level, species, name: Object.freeze({ en, ko }),
    power: n.power || 0, maxFocus: n.maxFocus, types: Object.freeze([])
  });
}

export const MOVE_LIST = Object.freeze([
  def('pebble_jab', 'single', 1, 'dolmoss', 'Pebble Jab', '조약돌 치기'),
  def('tumbledown', 'surround', 1, 'dolmoss', 'Tumbledown', '와르르'),
  def('brace', 'status', 1, 'dolmoss', 'Brace', '버티기'),
  def('topple', 'single', 6, 'dolmoss', 'Topple', '무너뜨리기'),
  def('paper_dart', 'line', 1, 'origale', 'Paper Dart', '종이 화살'),
  def('crease_peck', 'multi', 1, 'origale', 'Crease Peck', '접선 쪼기'),
  def('sharpen_folds', 'status', 1, 'origale', 'Sharpen Folds', '주름 세우기'),
  def('scrap_flurry', 'surround', 6, 'origale', 'Scrap Flurry', '종이 눈보라'),
  def('patch_bump', 'single', 1, 'patchmere', 'Patch Bump', '천 박치기'),
  def('heavy_quiet', 'room', 1, 'patchmere', 'Heavy Quiet', '묵직한 고요'),
  def('lullaby_hum', 'status', 1, 'patchmere', 'Lullaby Hum', '자장가'),
  def('blanket_roll', 'surround', 6, 'patchmere', 'Blanket Roll', '이불 구르기'),
  def('frill_swat', 'single', 1, 'murkglim', 'Frill Swat', '아가미 후려치기'),
  def('cold_slide', 'line', 1, 'murkglim', 'Cold Slide', '차가운 미끄럼'),
  def('spot_shine', 'status', 1, 'murkglim', 'Spot Shine', '빛점'),
  def('cave_glimmer', 'room', 6, 'murkglim', 'Cave Glimmer', '동굴 반짝임'),
  def('wet_flutter', 'surround', 1, 'sobwing', 'Wet Flutter', '젖은 날갯짓'),
  def('droplet_spatter', 'multi', 1, 'sobwing', 'Droplet Spatter', '물방울 흩뿌리기'),
  def('rinse', 'status', 1, 'sobwing', 'Rinse', '헹구기'),
  def('droplet_shot', 'line', 6, 'sobwing', 'Droplet Shot', '물방울 쏘기'),
  def('page_lash', 'line', 1, 'folioworm', 'Page Lash', '책장 채찍'),
  def('loose_pages', 'room', 1, 'folioworm', 'Loose Pages', '흩날리는 낱장'),
  def('hush', 'status', 1, 'folioworm', 'Hush', '정숙'),
  def('binding_coil', 'single', 6, 'folioworm', 'Binding Coil', '제본 감기'),
  def('ink_spit', 'line', 1, 'smearling', 'Ink Spit', '먹물 뱉기'),
  def('smudge', 'single', 1, 'smearling', 'Smudge', '번지기'),
  def('spatter_fit', 'multi', 1, 'smearling', 'Spatter Fit', '먹물 발작'),
  def('blot_out', 'room', 6, 'smearling', 'Blot Out', '덮어칠하기'),
  def('drum_rap', 'single', 1, 'clatterkey', 'Drum Rap', '북채 치기'),
  def('marching_beat', 'surround', 1, 'clatterkey', 'Marching Beat', '행진 박자'),
  def('wind_up', 'status', 1, 'clatterkey', 'Wind Up', '태엽 감기'),
  def('drumroll', 'multi', 6, 'clatterkey', 'Drumroll', '북 두드리기'),
  def('fabric_snap', 'single', 1, 'fraycoil', 'Fabric Snap', '천 물기'),
  def('streamer_whip', 'line', 1, 'fraycoil', 'Streamer Whip', '장식끈 휘두르기'),
  def('carousel_spin', 'surround', 1, 'fraycoil', 'Carousel Spin', '회전목마 돌기'),
  def('tangle', 'single', 6, 'fraycoil', 'Tangle', '휘감기'),
  def('pipe_spout', 'line', 1, 'pipetoad', 'Pipe Spout', '배관 물줄기'),
  def('heavy_flop', 'surround', 1, 'pipetoad', 'Heavy Flop', '배치기'),
  def('echo_croak', 'status', 1, 'pipetoad', 'Echo Croak', '메아리 울음'),
  def('flood_burst', 'room', 6, 'pipetoad', 'Flood Burst', '물벼락'),
  def('shell_knock', 'single', 1, 'valvesnail', 'Shell Knock', '껍데기 들이받기'),
  def('rust_spray', 'surround', 1, 'valvesnail', 'Rust Spray', '녹물 뿌리기'),
  def('seal_tight', 'status', 1, 'valvesnail', 'Seal Tight', '꽉 잠그기'),
  def('pressure_release', 'line', 6, 'valvesnail', 'Pressure Release', '압력 분출'),
  def('quill_jab', 'multi', 1, 'quillbur', 'Quill Jab', '깃촉 찌르기'),
  def('bristle', 'surround', 1, 'quillbur', 'Bristle', '가시 세우기'),
  def('fresh_ink', 'status', 1, 'quillbur', 'Fresh Ink', '새 먹물'),
  def('quill_volley', 'line', 6, 'quillbur', 'Quill Volley', '깃촉 쏘기'),
  def('wax_dab', 'single', 1, 'waxwick', 'Wax Dab', '밀랍 찍기'),
  def('hot_drip', 'line', 1, 'waxwick', 'Hot Drip', '뜨거운 방울'),
  def('harden', 'status', 1, 'waxwick', 'Harden', '굳히기'),
  def('seal_stamp', 'single', 6, 'waxwick', 'Seal Stamp', '봉인 도장'),
  def('tail_snap', 'line', 1, 'tatterkite', 'Tail Snap', '꼬리 후리기'),
  def('gust', 'room', 1, 'tatterkite', 'Gust', '돌풍'),
  def('catch_wind', 'status', 1, 'tatterkite', 'Catch Wind', '바람 타기'),
  def('nosedive', 'single', 6, 'tatterkite', 'Nosedive', '곤두박질'),
  def('ticket_flurry', 'multi', 1, 'stubbin', 'Ticket Flurry', '표 흩뿌리기'),
  def('paper_cut', 'single', 1, 'stubbin', 'Paper Cut', '종이 베기'),
  def('encore', 'status', 1, 'stubbin', 'Encore', '앙코르'),
  def('confetti_burst', 'surround', 6, 'stubbin', 'Confetti Burst', '색종이 폭죽'),
  def('sludge_spit', 'line', 1, 'siltwhelk', 'Sludge Spit', '진흙 뱉기'),
  def('shell_spin', 'surround', 1, 'siltwhelk', 'Shell Spin', '껍데기 돌기'),
  def('mud_coat', 'status', 1, 'siltwhelk', 'Mud Coat', '진흙 두르기'),
  def('undertow', 'room', 6, 'siltwhelk', 'Undertow', '역류'),
  def('bar_bite', 'single', 1, 'grateling', 'Bar Bite', '창살 물기'),
  def('rattle', 'multi', 1, 'grateling', 'Rattle', '덜컹덜컹'),
  def('scrape_up', 'status', 1, 'grateling', 'Scrape Up', '녹 긁기'),
  def('clang', 'surround', 6, 'grateling', 'Clang', '쾅쾅'),
  def('wing_dust', 'room', 1, 'bindmoth', 'Wing Dust', '날개 가루'),
  def('paper_flutter', 'line', 1, 'bindmoth', 'Paper Flutter', '종이 날갯짓'),
  def('quiet_wings', 'status', 1, 'bindmoth', 'Quiet Wings', '고요한 날개'),
  def('spine_snap', 'single', 6, 'bindmoth', 'Spine Snap', '책등 꺾기'),
  def('ink_flare', 'single', 1, 'inkwisp', 'Ink Flare', '먹불 튀기기'),
  def('spatter', 'multi', 1, 'inkwisp', 'Spatter', '먹 흩뿌리기'),
  def('flicker', 'status', 1, 'inkwisp', 'Flicker', '일렁이기'),
  def('blot_wave', 'surround', 6, 'inkwisp', 'Blot Wave', '번짐 물결'),
  def('seam_bite', 'single', 1, 'cottonmaw', 'Seam Bite', '솔기 물기'),
  def('stuffing_burst', 'surround', 1, 'cottonmaw', 'Stuffing Burst', '솜 터뜨리기'),
  def('plump_up', 'status', 1, 'cottonmaw', 'Plump Up', '빵빵해지기'),
  def('big_hug', 'single', 6, 'cottonmaw', 'Big Hug', '꽉 껴안기'),
  def('pipe_blast', 'line', 1, 'calliopede', 'Pipe Blast', '파이프 울림'),
  def('march', 'multi', 1, 'calliopede', 'March', '행진'),
  def('tune_up', 'status', 1, 'calliopede', 'Tune Up', '조율'),
  def('crescendo', 'line', 6, 'calliopede', 'Crescendo', '크레셴도')
]);

export const MOVES = Object.freeze(Object.fromEntries(MOVE_LIST.map((m) => [m.id, m])));

export const CATEGORIES = Object.freeze(['single', 'multi', 'surround', 'line', 'room', 'status']);

// The moves a monster knows at a level (the 4th arrives at level 6), in slot order 1-4.
export const knownMoves = (species, level = 1) => MOVE_LIST.filter((m) => m.species === species && m.level <= level).map((m) => m.id);
// wild monsters only use the attacks they start with
export const attackMoves = (species) => knownMoves(species).filter((id) => MOVES[id].category !== 'status');
