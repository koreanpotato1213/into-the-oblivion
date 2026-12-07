// The world is drawn small (16px per tile) into its own canvas and shown at x3, so tiles, props, items
// and characters all share one chunky pixel (D-132). Text, bars and lights are drawn at full size on top.

export const PX = 3;

// The canvas is made on first use, so modules that only import this still load outside a browser.
export function createPixelLayer(width, height) {
  let canvas, g;
  return {
    // Clears it and moves it to the camera (in full-size screen pixels, a multiple of PX).
    begin(camX, camY, background = '#000') {
      if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.width = Math.ceil(width / PX) + 1;
        canvas.height = Math.ceil(height / PX) + 1;
        g = canvas.getContext('2d');
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.imageSmoothingEnabled = false;
      g.fillStyle = background;
      g.fillRect(0, 0, canvas.width, canvas.height);
      g.setTransform(1, 0, 0, 1, -camX / PX, -camY / PX);
      return g;
    },
    present(screen, ox = 0, oy = 0) {
      screen.imageSmoothingEnabled = false;
      screen.drawImage(canvas, Math.round(ox), Math.round(oy), canvas.width * PX, canvas.height * PX);
    }
  };
}

// Camera positions snap to whole chunky pixels, so the picture never shimmers while it scrolls.
export const snap = (v) => Math.round(v / PX) * PX;
