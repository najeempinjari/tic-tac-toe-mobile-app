import { useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { levelFromPosition, ratioFromLevel } from "../utils/slider";

type SliderTheme = {
  boardBg: string;
  squareBorder: string;
  titleColor: string;
  buttonBg: string;
  buttonText: string;
};

type Props = {
  value: number; // whole steps from 0 to max
  max: number;
  onChange: (level: number) => void;
  theme: SliderTheme;
  label: string; // the name a screen reader announces, for example "Volume"
  valueText: string; // the spoken value, for example "Volume 7 of 10"
  dimmed?: boolean;
  onStep?: () => void; // called each time the level changes, for haptic feedback
};

const THUMB = 28;
const INSET = THUMB / 2; // the thumb's centre travels between INSET and width - INSET
const HEIGHT = 44;
const TRACK = 12;
const DOT = 4;

export default function VolumeSlider({
  value,
  max,
  onChange,
  theme,
  label,
  valueText,
  dimmed = false,
  onStep,
}: Props) {
  const [width, setWidth] = useState(0);
  const [dragging, setDragging] = useState(false);

  const usable = Math.max(0, width - 2 * INSET);
  const thumbLeft = ratioFromLevel(value, max) * usable;

  // Turns a touch position along the track into a level. This only runs from touch handlers,
  // never while rendering, so it can read the current props and state directly.
  const emitFromX = (x: number) => {
    const level = levelFromPosition(x - INSET, usable, max);
    if (level !== value) {
      onChange(level);
      onStep?.();
    }
  };

  const adjust = (delta: number) => {
    const next = Math.min(max, Math.max(0, value + delta));
    if (next !== value) {
      onChange(next);
      onStep?.();
    }
  };

  return (
    <View style={[styles.container, dimmed && styles.dimmed]}>
      <View style={[styles.track, { backgroundColor: theme.squareBorder }]} />
      <View
        style={[
          styles.fill,
          { width: INSET + thumbLeft, backgroundColor: theme.buttonBg },
        ]}
      />
      {width > 0 &&
        Array.from({ length: max + 1 }, (_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              {
                left: INSET + (usable * i) / max - DOT / 2,
                backgroundColor:
                  i <= value ? theme.buttonText : theme.titleColor,
              },
            ]}
          />
        ))}
      <View
        style={[
          styles.thumb,
          {
            left: thumbLeft,
            backgroundColor: theme.buttonBg,
            borderColor: theme.boardBg,
          },
          dragging && styles.thumbActive,
        ]}
      />
      {/* This transparent layer is the only touch target, so the touch position is always measured along the track. */}
      <View
        style={styles.touchLayer}
        onLayout={(e: LayoutChangeEvent) =>
          setWidth(e.nativeEvent.layout.width)
        }
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false} // a surrounding ScrollView must not steal the drag
        onResponderGrant={(e) => {
          setDragging(true);
          emitFromX(e.nativeEvent.locationX);
        }}
        onResponderMove={(e) => emitFromX(e.nativeEvent.locationX)}
        onResponderRelease={() => setDragging(false)}
        onResponderTerminate={() => setDragging(false)}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max, now: value, text: valueText }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(e) => {
          if (e.nativeEvent.actionName === "increment") adjust(1);
          else if (e.nativeEvent.actionName === "decrement") adjust(-1);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { height: HEIGHT, justifyContent: "center" },
  dimmed: { opacity: 0.5 },
  track: {
    position: "absolute",
    left: 0,
    right: 0,
    top: (HEIGHT - TRACK) / 2,
    height: TRACK,
    borderRadius: TRACK / 2,
  },
  fill: {
    position: "absolute",
    left: 0,
    top: (HEIGHT - TRACK) / 2,
    height: TRACK,
    borderRadius: TRACK / 2,
  },
  dot: {
    position: "absolute",
    top: (HEIGHT - DOT) / 2,
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    opacity: 0.5,
  },
  thumb: {
    position: "absolute",
    top: (HEIGHT - THUMB) / 2,
    width: THUMB,
    height: THUMB,
    borderRadius: THUMB / 2,
    borderWidth: 4, // in the card's colour, so the thumb looks cut out of the track
  },
  thumbActive: { transform: [{ scale: 1.15 }] },
  touchLayer: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
});
