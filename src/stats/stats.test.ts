import { EMPTY_STATS, recordResult, sanitizeStats } from "./stats";

describe("recordResult", () => {
  test("counts a two-player X win, O win and draw", () => {
    let s = recordResult(EMPTY_STATS, "twoPlayer", "xWin");
    s = recordResult(s, "twoPlayer", "oWin");
    s = recordResult(s, "twoPlayer", "oWin");
    s = recordResult(s, "twoPlayer", "draw");
    expect(s.twoPlayer).toEqual({ x: 1, o: 2, draws: 1 });
    expect(s.vsComputer).toEqual({ wins: 0, losses: 0, draws: 0 });
  });

  test("in vs Computer mode the human is X", () => {
    let s = recordResult(EMPTY_STATS, "vsComputer", "xWin");
    s = recordResult(s, "vsComputer", "oWin");
    s = recordResult(s, "vsComputer", "draw");
    expect(s.vsComputer).toEqual({ wins: 1, losses: 1, draws: 1 });
    expect(s.twoPlayer).toEqual({ x: 0, o: 0, draws: 0 });
  });

  test("does not change the stats it was given", () => {
    recordResult(EMPTY_STATS, "twoPlayer", "xWin");
    expect(EMPTY_STATS.twoPlayer.x).toBe(0);
  });
});

describe("sanitizeStats", () => {
  test("returns zeros for garbage input", () => {
    expect(sanitizeStats(null)).toEqual(EMPTY_STATS);
    expect(
      sanitizeStats({ twoPlayer: { x: "many", o: -4, draws: NaN } }),
    ).toEqual(EMPTY_STATS);
  });

  test("keeps valid counts and rounds down", () => {
    const s = sanitizeStats({
      twoPlayer: { x: 3, o: 2.9, draws: 1 },
      vsComputer: { wins: 0, losses: 5, draws: 2 },
    });
    expect(s.twoPlayer).toEqual({ x: 3, o: 2, draws: 1 });
    expect(s.vsComputer).toEqual({ wins: 0, losses: 5, draws: 2 });
  });
});
