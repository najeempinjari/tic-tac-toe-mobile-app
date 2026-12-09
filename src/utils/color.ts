const channels = (hex: string): [number, number, number] =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ];

const linear = (c: number): number => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
};

// Relative luminance as defined by WCAG, from 0 (black) to 1 (white).
export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// WCAG contrast ratio, from 1 (identical) to 21 (black on white).
export function contrastRatio(a: string, b: string): number {
  const x = luminance(a);
  const y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// The colour you see when fg is drawn at the given opacity over bg.
export function blendHex(fg: string, bg: string, opacity: number): string {
  const f = channels(fg);
  const g = channels(bg);
  return (
    "#" +
    f
      .map((c, i) =>
        Math.round(c * opacity + g[i] * (1 - opacity))
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

export function isLightColor(hex: string): boolean {
  return luminance(hex) > 0.5;
}
