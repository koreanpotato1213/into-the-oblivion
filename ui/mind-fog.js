// "UI fog" at very low Sanity: dark edges, and now and then the numbers and move names on the team
// panel and move bar read wrong for a moment before showing the truth again. Only those two
// displays: menus, confirmations and anything that spends items or money always show the truth.
// With "Reduce distortion" nothing flickers: the edges stay still and a steady warning is shown.

import { BALANCE } from '../data/balance.js';
import { Rng } from '../core/rng.js';

const F = BALANCE.feedback;

// Is a false reading showing at this moment? Returns the episode number, or null.
export function glitchEpisode(elapsedMs) {
  if (elapsedMs % F.fogEveryMs >= F.fogGlitchMs || elapsedMs < F.fogEveryMs) return null;
  return Math.floor(elapsedMs / F.fogEveryMs);
}

function scramble(text, rng) {
  const chars = [...text];
  const letters = chars.map((c, i) => i).filter((i) => !/[\d\s/·×+\-()]/.test(chars[i]));
  for (let k = 0; k + 1 < letters.length; k += 2) {
    const a = letters[k], b = letters[k + 1];
    [chars[a], chars[b]] = [chars[b], chars[a]];
  }
  return chars.join('').replace(/\d/g, () => String(rng.int(0, 9)));
}

// Rewrites the visible text under the given elements. The next normal refresh restores the truth.
export function fogText(elements, seed, episode) {
  const rng = new Rng(`${seed}:fog:${episode}`);   // for looks only: never touches the game's dice
  for (const el of elements) {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) node.nodeValue = scramble(node.nodeValue, rng);
  }
}

export function drawFogEdges(g, w, h) {
  const edge = g.createRadialGradient(w / 2, h / 2, h * 0.28, w / 2, h / 2, h * 0.78);
  edge.addColorStop(0, 'rgba(10, 4, 20, 0)');
  edge.addColorStop(1, 'rgba(10, 4, 20, 0.88)');
  g.fillStyle = edge;
  g.fillRect(0, 0, w, h);
}