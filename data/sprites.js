// Pixel art written as rows of characters ('.' = see-through) with a small palette each.
// Drawn without smoothing by ui/sprite.js. First versions; the art pass comes later.

export const SPRITES = Object.freeze({
  dolmoss: {
    palette: { o: '#1c1b22', s: '#8d8a94', m: '#6f9a4a', g: '#ffb347' },
    rows: [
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
    ]
  },
  origale: {
    palette: { o: '#24202e', p: '#efe6d0', c: '#c4b697', i: '#3d6fb6' },
    rows: [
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
    ]
  },
  patchmere: {
    palette: { o: '#2a1f2d', r: '#d97b8f', t: '#5fa8a0', c: '#f3dcc0' },
    rows: [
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
    ]
  }
});
