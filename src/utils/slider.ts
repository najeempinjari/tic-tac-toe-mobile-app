// Turns a touch position along a track into a whole-number level, and a level back into a 0 to 1 position.
export function levelFromPosition(
  x: number,
  width: number,
  max: number,
): number {
  if (width <= 0 || max <= 0) return 0;
  const ratio = Math.min(1, Math.max(0, x / width));
  return Math.round(ratio * max);
}

export function ratioFromLevel(level: number, max: number): number {
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, level / max));
}
