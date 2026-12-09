import { useCallback, useEffect, useRef } from "react";
import { useSettings } from "../settings/SettingsContext";
import { HapticKind, haptic } from "./haptics";

// Stable callbacks that respect the Settings switch. They never change identity, for the same reason
// as the sound functions: a screen effect that lists them must not run again when settings change.
export function useHaptics() {
  const { hapticsOn } = useSettings();
  const enabled = useRef(hapticsOn);
  useEffect(() => {
    enabled.current = hapticsOn;
  }, [hapticsOn]);

  const fire = useCallback((kind: HapticKind) => {
    if (enabled.current) haptic(kind);
  }, []);

  const tap = useCallback(() => fire("tap"), [fire]);
  const step = useCallback(() => fire("step"), [fire]);
  const win = useCallback(() => fire("win"), [fire]);
  const lose = useCallback(() => fire("lose"), [fire]);
  const draw = useCallback(() => fire("draw"), [fire]);

  return { tap, step, win, lose, draw };
}
