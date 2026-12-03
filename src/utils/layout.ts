export type Layout = { landscape: boolean; boardSize: number };

// width and height are the space available to the screen's content, in layout units.
export function computeLayout(width: number, height: number): Layout {
  const landscape = width > height;
  const raw = landscape
    ? Math.min(height - 24, width * 0.5, 420) // beside the controls, and inside the height
    : Math.min(width * 0.9, 420);
  return { landscape, boardSize: Math.max(60, Math.floor(raw)) };
}
