import { APP_CONFIG } from "@/utils/config";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Linking,
  Pressable,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Board from "../components/Board";
import { useSettings } from "../settings/SettingsContext";
import { useStats } from "../stats/StatsContext";
import { bestMove, calculateWinner, isBoardFull } from "../utils/gameLogic";
import { DEFAULT_THEME, THEMES } from "../utils/themes";
import { useSounds } from "../utils/useSounds";

const EMPTY_BOARD: (string | null)[] = Array(APP_CONFIG.game.boardSize).fill(
  null,
);

export default function App() {
  const { t } = useTranslation();
  const [squares, setSquares] = useState<(string | null)[]>(EMPTY_BOARD);
  const [xIsNext, setXIsNext] = useState(true);
  const [vsComputer, setVsComputer] = useState(false);
  //const [theme, setTheme] = useState(DEFAULT_THEME);

  const router = useRouter();
  const { themeId } = useSettings();
  const theme = THEMES.find((x) => x.id === themeId) ?? DEFAULT_THEME;

  const winnerInfo = useMemo(() => calculateWinner(squares), [squares]);
  const draw = !winnerInfo && isBoardFull(squares);
  const { playTap, playWin, playDraw } = useSounds();
  const { stats, record } = useStats();
  const recordedRef = useRef(false);

  const handlePress = useCallback(
    (i: number) => {
      // Ignore taps while the computer is choosing its move
      if (vsComputer && !xIsNext) return;
      if (winnerInfo || draw || squares[i]) return;
      const next = [...squares];
      next[i] = xIsNext ? "X" : "O";
      setSquares(next);
      setXIsNext((prev) => !prev);
      playTap();
    },
    [vsComputer, squares, xIsNext, winnerInfo, draw, playTap],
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
    if (winnerInfo) playWin();
    else if (draw) playDraw();
  }, [winnerInfo, draw, playWin, playDraw]);

  useEffect(() => {
    const over = Boolean(winnerInfo?.winner) || draw;
    if (!over) {
      recordedRef.current = false;
      return;
    }
    if (recordedRef.current) return; // count each finished game once, however often the screen re-renders
    recordedRef.current = true;
    record(
      vsComputer ? "vsComputer" : "twoPlayer",
      winnerInfo?.winner
        ? winnerInfo.winner === "X"
          ? "xWin"
          : "oWin"
        : "draw",
    );
  }, [winnerInfo?.winner, draw, vsComputer, record]);

  const resetGame = () => {
    setSquares(EMPTY_BOARD);
    setXIsNext(true);
  };

  // let status;
  // if (winnerInfo) status = `${winnerInfo.winner} wins!`;
  // else if (draw) status = "It's a draw!";
  // else status = `${xIsNext ? "X" : "O"}'s turn`;

  let status;
  if (winnerInfo?.winner) status = t("wins", { player: winnerInfo.winner });
  else if (draw) status = t("draw");
  else status = t("turn", { player: xIsNext ? "X" : "O" });

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <RNStatusBar barStyle="light-content" />
      <Text style={[styles.title, { color: theme.titleColor }]}>
        {t("title")}
      </Text>
      <Text style={[styles.status, { color: theme.statusColor }]}>
        {status}
      </Text>

      <Board
        squares={squares}
        onSquarePress={handlePress}
        winningLine={winnerInfo?.line}
        theme={theme}
      />

      <Pressable
        style={[styles.button, { backgroundColor: theme.buttonBg }]}
        onPress={resetGame}
      >
        <Text style={[styles.buttonText, { color: theme.buttonText }]}>
          {t("newGame")}
        </Text>
      </Pressable>

      <Pressable
        style={[styles.button, styles.secondaryButton]}
        onPress={() => {
          setVsComputer((v) => !v);
          resetGame();
        }}
      >
        <Text style={styles.buttonText}>
          {vsComputer ? t("modeVsComputer") : t("modeTwoPlayer")}
        </Text>
      </Pressable>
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
      <Pressable
        style={[styles.button, styles.secondaryButton]}
        onPress={() => router.push("/settings")}
      >
        <Text style={styles.buttonText}>{t("settings")}</Text>
      </Pressable>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 8 },
  status: { fontSize: 18, marginBottom: 20 },
  button: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  secondaryButton: { backgroundColor: "#3a3a3c", marginTop: 12 },
  buttonText: { color: "#ffffff", fontWeight: "600", fontSize: 16 },
  stats: { marginTop: 14, fontSize: 17, textAlign: "center" },

  credit: { marginTop: 18, fontSize: 15, opacity: 0.6 },
  legalRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  legalLink: {
    fontSize: 11,
    opacity: 0.6,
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
