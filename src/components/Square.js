import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Animated, Pressable, StyleSheet } from "react-native";
import { useReduceMotion } from "../utils/useReduceMotion";

export default function Square({
  value,
  onPress,
  isWinning,
  winOrder = 0,
  size,
  theme,
}) {
  const { t } = useTranslation();
  const reduceMotion = useReduceMotion();

  // Every value starts in its final state, so a square that is simply drawn again
  // (for example after rotating the phone) does not animate.
  const [markScale] = useState(() => new Animated.Value(value ? 1 : 0));
  const [pulse] = useState(() => new Animated.Value(1));
  const [glow] = useState(() => new Animated.Value(isWinning ? 1 : 0));
  const previousValue = useRef(value);
  const wasWinning = useRef(Boolean(isWinning));

  // A mark appears: pop it in.
  useEffect(() => {
    if (previousValue.current === value) return undefined;
    previousValue.current = value;
    if (!value) {
      markScale.setValue(0);
      return undefined;
    }
    if (reduceMotion) {
      markScale.setValue(1);
      return undefined;
    }
    markScale.setValue(0.4);
    const pop = Animated.spring(markScale, {
      toValue: 1,
      friction: 5,
      tension: 160,
      useNativeDriver: true,
    });
    pop.start();
    return () => pop.stop();
  }, [value, reduceMotion, markScale]);

  // The square becomes part of the winning line: light it up, one square after another.
  useEffect(() => {
    const winning = Boolean(isWinning);
    if (wasWinning.current === winning) return undefined;
    wasWinning.current = winning;
    if (!winning) {
      glow.setValue(0);
      pulse.setValue(1);
      return undefined;
    }
    if (reduceMotion) {
      glow.setValue(1);
      return undefined;
    }
    const celebrate = Animated.sequence([
      Animated.delay(winOrder * 140),
      Animated.parallel([
        Animated.timing(glow, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1.25,
            duration: 160,
            useNativeDriver: true,
          }),
          Animated.spring(pulse, {
            toValue: 1,
            friction: 4,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]);
    celebrate.start();
    return () => celebrate.stop();
  }, [isWinning, reduceMotion, winOrder, glow, pulse]);

  const markColor = value === "X" ? theme.xColor : theme.oColor;
  const markOpacity = markScale.interpolate({
    inputRange: [0, 0.4, 1],
    outputRange: [0, 0.4, 1],
    extrapolate: "clamp",
  });

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        value ? t("markedSquare", { mark: value }) : t("emptySquare")
      }
      style={[
        styles.square,
        {
          width: size,
          height: size,
          backgroundColor: theme.squareEmpty,
          borderColor: theme.squareBorder,
        },
      ]}
    >
      {/* The winning colour fades in over the square, so it can be animated with the native driver. */}
      <Animated.View
        pointerEvents="none"
        style={[styles.fill, { backgroundColor: theme.winBg, opacity: glow }]}
      />
      <Animated.Text
        style={[
          styles.mark,
          {
            fontSize: size * 0.5,
            color: markColor,
            opacity: markOpacity,
            transform: [{ scale: markScale }, { scale: pulse }],
          },
        ]}
      >
        {value}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  square: { alignItems: "center", justifyContent: "center", borderWidth: 1 },
  fill: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 },
  mark: { fontWeight: "800" },
});
