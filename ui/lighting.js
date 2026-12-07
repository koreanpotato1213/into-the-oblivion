// Darkness and light (D-132): the screen is multiplied by a light map (dim everywhere, bright in pools
// around lights), then the brightest lights get a soft bloom. Lights are { x, y, radius, colour: 'r, g, b',
// strength } in screen pixels.

const SCALE = 6;       // the light map is small and smoothed: soft light over chunky pixels

export function createLighting(width, height) {
  let canvas, l;      // made on first use

  return function light(g, ambient, lights, bloom = 0.22) {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.width = Math.ceil(width / SCALE);
      canvas.height = Math.ceil(height / SCALE);
      l = canvas.getContext('2d');
    }
    l.globalCompositeOperation = 'source-over';
    l.fillStyle = ambient;
    l.fillRect(0, 0, canvas.width, canvas.height);
    l.globalCompositeOperation = 'lighter';
    for (const s of lights) {
      const x = s.x / SCALE, y = s.y / SCALE, r = s.radius / SCALE;
      const pool = l.createRadialGradient(x, y, 0, x, y, r);
      pool.addColorStop(0, `rgba(${s.colour}, ${s.strength})`);
      pool.addColorStop(0.5, `rgba(${s.colour}, ${s.strength * 0.45})`);
      pool.addColorStop(1, `rgba(${s.colour}, 0)`);
      l.fillStyle = pool;
      l.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.imageSmoothingEnabled = true;
    g.drawImage(canvas, 0, 0, canvas.width * SCALE, canvas.height * SCALE);
    // bloom: a gentle glow added around each light
    g.globalCompositeOperation = 'lighter';
    for (const s of lights) {
      const r = s.radius * 0.35;
      const glow = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
      glow.addColorStop(0, `rgba(${s.colour}, ${bloom * s.strength})`);
      glow.addColorStop(1, `rgba(${s.colour}, 0)`);
      g.fillStyle = glow;
      g.fillRect(s.x - r, s.y - r, r * 2, r * 2);
    }
    g.restore();
  };
}
