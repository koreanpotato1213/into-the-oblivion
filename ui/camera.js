// The dungeon camera: follows the companion on the field and never shows past the edge of the map.

export function cameraFor(map, player, tile, viewW, viewH) {
  const clamp = (v, max) => Math.max(0, Math.min(v, Math.max(0, max)));
  return {
    x: Math.round(clamp(player.x * tile + tile / 2 - viewW / 2, map.w * tile - viewW)),
    y: Math.round(clamp(player.y * tile + tile / 2 - viewH / 2, map.h * tile - viewH))
  };
}