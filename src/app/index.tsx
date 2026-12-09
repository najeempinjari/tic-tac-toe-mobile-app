import { APP_CONFIG } from "@/utils/config";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LayoutChangeEvent,
  Linking,
  Pressable,
  StatusBar as RNStatusBar,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ActionButton from "../components/ActionButton";
import Board from "../components/Board";
import SegmentedControl from "../components/SegmentedControl";
import { useSettings } from "../settings/SettingsContext";
import { useStats } from "../stats/StatsContext";
import { isLightColor } from "../utils/color";
import { bestMove, calculateWinner, isBoardFull } from "../utils/gameLogic";
import { computeLayout } from "../utils/layout";
import { DEFAULT_THEME, THEMES } from "../utils/themes";
import { useHaptics } from "../utils/useHaptics";
import { useSounds } from "../utils/useSounds";

const EMPTY_BOARD: (string | null)[] = Array(APP_CONFIG.game.boardSize).fill(
  null,
);

export default function App() {
  const { t } = useTranslation();
  const router = useRouter();
  const { themeId } = useSettings();
  const { stats, record } = useStats();
  const theme = THEMES.find((x) => x.id === themeId) ?? DEFAULT_THEME;

  const [squares, setSquares] = useState<(string | null)[]>(EMPTY_BOARD);
  const [xIsNext, setXIsNext] = useState(true);
  const [vsComputer, setVsComputer] = useState(false);
  const { playTap, playWin, playDraw } = useSounds();
  const {
    tap: hapticTap,
    win: hapticWin,
    lose: hapticLose,
    draw: hapticDraw,
  } = useHaptics();
  const recordedRef = useRef(false);

  // The space the content really has, measured after the system bars are excluded.
  // Until the first measurement (and in tests) the window size is used instead.
  const dims = useWindowDimensions();
  const [area, setArea] = useState<{ w: number; h: number } | null>(null);
  const onAreaLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setArea({ w: Math.round(width), h: Math.round(height) });
  }, []);
  const { landscape, boardSize } = computeLayout(
    area?.w ?? dims.width,
    area?.h ?? dims.height,
  );

  const winnerInfo = useMemo(() => calculateWinner(squares), [squares]);
  const winner = winnerInfo?.winner ?? null;
  const draw = !winnerInfo && isBoardFull(squares);

  const handlePress = useCallback(
    (i: number) => {
      if (vsComputer && !xIsNext) return; // the computer is choosing its move
      if (winnerInfo || draw || squares[i]) return;
      const next = [...squares];
      next[i] = xIsNext ? "X" : "O";
      setSquares(next);
      setXIsNext((prev) => !prev);
      playTap();
      hapticTap();
    },
    [vsComputer, squares, xIsNext, winnerInfo, draw, playTap, hapticTap],
  );

  useEffect(() => {
    if (vsComputer && !xIsNext && !winnerInfo && !draw) {
      const timer = setTimeout(() => {
        const move = bestMove(squares, "O", "X");
        if (move !== undefined) {
          const next = [...squares];
          next[move] = "O";
          setSquares(next);
          setXIsNext(true);
        }
      }, APP_CONFIG.game.aiMoveDelayMs);
      return () => clearTimeout(timer);
    }
  }, [xIsNext, vsComputer, squares, winnerInfo, draw]);

  useEffect(() => {
    if (winner) {
      playWin();
      if (vsComputer && winner === "O") hapticLose();
      else hapticWin();
    } else if (draw) {
      playDraw();
      hapticDraw();
    }
  }, [
    winner,
    draw,
    vsComputer,
    playWin,
    playDraw,
    hapticWin,
    hapticLose,
    hapticDraw,
  ]);

  useEffect(() => {
    const over = Boolean(winner) || draw;
    if (!over) {
      recordedRef.current = false;
      return;
    }
    if (recordedRef.current) return; // count each finished game once
    recordedRef.current = true;
    record(
      vsComputer ? "vsComputer" : "twoPlayer",
      winner ? (winner === "X" ? "xWin" : "oWin") : "draw",
    );
  }, [winner, draw, vsComputer, record]);

  const resetGame = () => {
    setSquares(EMPTY_BOARD);
    setXIsNext(true);
  };

  let status;
  if (winner) status = t("wins", { player: winner });
  else if (draw) status = t("draw");
  else status = t("turn", { player: xIsNext ? "X" : "O" });

  const header = (
    <>
      <Text style={[styles.title, { color: theme.titleColor }]}>
        {t("title")}
      </Text>
      <Text
        style={[
          styles.status,
          landscape && styles.statusCompact,
          { color: theme.statusColor },
        ]}
      >
        {status}
      </Text>
    </>
  );

  const board = (
    <Board
      squares={squares}
      onSquarePress={handlePress}
      winningLine={winnerInfo?.line}
      theme={theme}
      size={boardSize}
    />
  );

  const buttons = (
    <View style={[styles.actionStrip, landscape && styles.actionStripCompact]}>
      <ActionButton
        icon="restart"
        label={t("newGame")}
        hint={t("hintNewGame")}
        onPress={resetGame}
        theme={theme}
        compact={landscape}
        primary
      />
      <ActionButton
        icon="cog-outline"
        label={t("settings")}
        hint={t("hintSettings")}
        onPress={() => router.push("/settings")}
        theme={theme}
        compact={landscape}
      />
    </View>
  );

  const modeSwitch = (
    <View style={[styles.modeRow, landscape && styles.modeRowCompact]}>
      <SegmentedControl
        accessibilityLabel={t("modeLabel")}
        segments={[
          {
            value: "twoPlayer",
            label: t("modeTwoPlayerShort"),
            icon: "account-multiple",
          },
          {
            value: "vsComputer",
            label: t("modeVsComputerShort"),
            icon: "robot-outline",
          },
        ]}
        value={vsComputer ? "vsComputer" : "twoPlayer"}
        onChange={(mode) => {
          setVsComputer(mode === "vsComputer");
          resetGame();
        }}
        theme={theme}
        compact={landscape}
      />
    </View>
  );

  const statsLine = (
    <Text style={[styles.stats, { color: theme.statusColor }]}>
      {vsComputer
        ? t("statsVsComputer", {
            wins: stats.vsComputer.wins,
            losses: stats.vsComputer.losses,
            draws: stats.vsComputer.draws,
          })
        : t("statsTwoPlayer", {
            x: stats.twoPlayer.x,
            o: stats.twoPlayer.o,
            draws: stats.twoPlayer.draws,
          })}
    </Text>
  );

  const footer = (
    <>
      <Text style={[styles.credit, { color: theme.statusColor }]}>
        {t("madeBy")}
      </Text>
      <View style={styles.legalRow}>
        <Pressable
          hitSlop={8}
          accessibilityRole="link"
          style={({ pressed }) => pressed && styles.linkPressed}
          onPress={() => Linking.openURL(APP_CONFIG.links.privacyPolicy)}
        >
          <Text style={[styles.legalLink, { color: theme.statusColor }]}>
            {t("privacy")}
          </Text>
        </Pressable>

        <Text style={[styles.separator, { color: theme.statusColor }]}>•</Text>

        <Pressable
          hitSlop={8}
          accessibilityRole="link"
          style={({ pressed }) => pressed && styles.linkPressed}
          onPress={() => Linking.openURL(APP_CONFIG.links.thirdPartyNotices)}
        >
          <Text style={[styles.legalLink, { color: theme.statusColor }]}>
            {t("thirdParty")}
          </Text>
        </Pressable>
      </View>
    </>
  );

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <RNStatusBar
        barStyle={
          isLightColor(theme.background) ? "dark-content" : "light-content"
        }
      />

      <View style={styles.fill} onLayout={onAreaLayout}>
        {landscape ? (
          <View style={styles.landscapeRow}>
            <View style={styles.landscapeBoard}>{board}</View>
            <ScrollView
              style={styles.landscapePanel}
              contentContainerStyle={styles.landscapePanelContent}
            >
              {header}
              {buttons}
              {modeSwitch}
              {statsLine}
              {footer}
            </ScrollView>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.portraitContent}>
            {header}
            {board}
            {buttons}
            {modeSwitch}
            {statsLine}
            {footer}
          </ScrollView>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  fill: { flex: 1 },
  portraitContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  landscapeRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  landscapeBoard: { flex: 1, alignItems: "center", justifyContent: "center" },
  landscapePanel: { flex: 1 },
  landscapePanelContent: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  status: { fontSize: 18, marginBottom: 20 },
  statusCompact: { marginBottom: 8 },
  actionStrip: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    marginTop: 20,
  },
  actionStripCompact: { marginTop: 8 },
  modeRow: {
    width: "100%",
    maxWidth: 420,
    alignSelf: "center",
    marginTop: 12,
  },
  modeRowCompact: { marginTop: 8 },
  stats: { marginTop: 14, fontSize: 15, textAlign: "center" },
  credit: { marginTop: 18, fontSize: 15, opacity: 0.9 },
  legalRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  legalLink: {
    fontSize: 12,
    opacity: 0.9,
    textDecorationLine: "underline",
  },
  separator: {
    fontSize: 11,
    opacity: 0.4,
    marginHorizontal: 8,
  },
  linkPressed: {
    opacity: 0.4,
  },
});
