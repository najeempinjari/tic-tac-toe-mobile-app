import { blendHex, contrastRatio } from "./color";
import { THEMES } from "./themes";

type Pair = [
  label: string,
  foreground: string,
  background: string,
  minimum: number,
];

// Text needs 4.5 to 1; marks and controls need 3 to 1. Each pair mirrors how a screen draws it.
const pairsFor = (t: (typeof THEMES)[number]): Pair[] => [
  ["title text", t.titleColor, t.background, 4.5],
  ["status and statistics text", t.statusColor, t.background, 4.5],
  [
    "the links at 90% opacity",
    blendHex(t.statusColor, t.background, 0.9),
    t.background,
    4.5,
  ],
  ["text on buttons and segments", t.titleColor, t.boardBg, 4.5],
  ["text on the accent colour", t.buttonText, t.buttonBg, 4.5],
  ["X on an empty square", t.xColor, t.squareEmpty, 3],
  ["O on an empty square", t.oColor, t.squareEmpty, 3],
  ["X on a winning square", t.xColor, t.winBg, 3],
  ["O on a winning square", t.oColor, t.winBg, 3],
  ["the accent colour against its card", t.buttonBg, t.boardBg, 3],
];

THEMES.forEach((theme) => {
  test(`${theme.id}: every text and control pair is readable`, () => {
    const failures = pairsFor(theme)
      .map(([label, fg, bg, minimum]) => ({
        label,
        ratio: contrastRatio(fg, bg),
        minimum,
      }))
      .filter((p) => p.ratio < p.minimum)
      .map((p) => `${p.label}: ${p.ratio.toFixed(2)} (needs ${p.minimum})`);
    expect(failures).toEqual([]);
  });
});
