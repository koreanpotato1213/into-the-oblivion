// Turns a generated picture ({ palette, rows }: data/tile-art.js, data/town-art.js) into a canvas, once.

const cache = new WeakMap();

export function pictureCanvas(pic) {
  let c = cache.get(pic);
  if (c) return c;
  const { palette, rows } = pic;
  c = document.createElement('canvas');
  c.width = rows[0].length;
  c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!palette[row[x]]) continue;
      g.fillStyle = palette[row[x]];
      g.fillRect(x, y, 1, 1);
    }
  });
  cache.set(pic, c);
  return c;
}
