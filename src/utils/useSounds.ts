import { useAudioPlayer } from "expo-audio";
import { useCallback, useEffect, useRef } from "react";
import { useSettings } from "../settings/SettingsContext";
import { effectiveVolume } from "../settings/settings";

const tapSound = require("../../assets/sounds/tap.mp3");
const winSound = require("../../assets/sounds/win.mp3");
const drawSound = require("../../assets/sounds/draw.mp3");

type Player = ReturnType<typeof useAudioPlayer>;

export function useSounds() {
  const { soundOn, volume } = useSettings();

  // The play functions read the volume from a ref, so their identity never changes when
  // the volume does. A changing identity would make the screen's win-sound effect run
  // again whenever settings change (the DEF-02 bug).
  const level = useRef(effectiveVolume({ soundOn, volume }));
  useEffect(() => {
    level.current = effectiveVolume({ soundOn, volume });
  }, [soundOn, volume]);

  const tapPlayer = useAudioPlayer(tapSound);
  const winPlayer = useAudioPlayer(winSound);
  const drawPlayer = useAudioPlayer(drawSound);

  const play = useCallback((player: Player) => {
    const v = level.current;
    if (v <= 0) return; // muted or volume 0: no audio calls at all
    player.volume = v;
    player.seekTo(0); // expo-audio does not rewind by itself
    player.play();
  }, []);

  const playTap = useCallback(() => play(tapPlayer), [play, tapPlayer]);
  const playWin = useCallback(() => play(winPlayer), [play, winPlayer]);
  const playDraw = useCallback(() => play(drawPlayer), [play, drawPlayer]);

  return { playTap, playWin, playDraw };
}
