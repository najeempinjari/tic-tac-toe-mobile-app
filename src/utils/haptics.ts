import type * as ExpoHaptics from "expo-haptics";

export type HapticKind = "tap" | "step" | "win" | "lose" | "draw";

// expo-haptics is a native module. If a build does not contain it yet (for example an over-the-air
// update that arrives before the matching new build), importing it normally would crash the app
// at startup. So it is loaded defensively, and haptics quietly do nothing when it is missing.
let haptics: typeof ExpoHaptics | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  haptics = require("expo-haptics");
} catch {
  haptics = null;
}

export function haptic(kind: HapticKind): void {
  if (!haptics || typeof haptics.performAndroidHapticsAsync !== "function")
    return;
  const { AndroidHaptics } = haptics;
  const type = {
    tap: AndroidHaptics.Clock_Tick,
    step: AndroidHaptics.Clock_Tick,
    win: AndroidHaptics.Confirm,
    lose: AndroidHaptics.Reject,
    draw: AndroidHaptics.Long_Press,
  }[kind];
  haptics.performAndroidHapticsAsync(type).catch(() => {});
}
