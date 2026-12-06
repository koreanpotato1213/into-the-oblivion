// The dungeon camera: follows the companion on the field. `inset` is the space panels cover at each
// edge of the screen; the companion is always kept inside the part that is left clear.

const NONE = Object.freeze({ left: 0, right: 0, top: 0, bottom: 0 });

function along(pos, size, view, near, far) {
  const min = -near, max = size - (view - far);
  const centred = pos - (near + (view - near - far) / 2);
  return Math.round(max < min ? (min + max) / 2 : Math.max(min, Math.min(centred, max)));
}

export function cameraFor(map, player, tile, viewW, viewH, inset = NONE) {
  return {
    x: along(player.x * tile + tile / 2, map.w * tile, viewW, inset.left, inset.right),
    y: along(player.y * tile + tile / 2, map.h * tile, viewH, inset.top, inset.bottom)
  };
}