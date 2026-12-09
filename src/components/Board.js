import { StyleSheet, useWindowDimensions, View } from "react-native";
import Square from "./Square";

export default function Board({
  squares,
  onSquarePress,
  winningLine,
  theme,
  size,
}) {
  const { width, height } = useWindowDimensions();
  const fallback = Math.min(Math.min(width, height) * 0.9, 420);
  // Whole-pixel squares, so three of them always fill the board exactly.
  const squareSize = Math.max(20, Math.floor((size ?? fallback) / 3));
  const boardSize = squareSize * 3;

  return (
    <View
      style={[
        styles.board,
        { width: boardSize, height: boardSize, backgroundColor: theme.boardBg },
      ]}
    >
      {squares.map((value, i) => (
        <Square
          key={i}
          value={value}
          size={squareSize}
          isWinning={winningLine?.includes(i)}
          winOrder={winningLine ? winningLine.indexOf(i) : 0}
          onPress={() => onSquarePress(i)}
          theme={theme}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  board: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignSelf: "center",
    borderRadius: 12,
    overflow: "hidden",
  },
});
