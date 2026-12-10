export type Mode = "twoPlayer" | "vsComputer";
export type Outcome = "xWin" | "oWin" | "draw";

export type Stats = {
  twoPlayer: { x: number; o: number; draws: number };
  vsComputer: { wins: number; losses: number; draws: number };
};

export const EMPTY_STATS: Stats = {
  twoPlayer: { x: 0, o: 0, draws: 0 },
  vsComputer: { wins: 0, losses: 0, draws: 0 },
};

const obj = (v: unknown): Record<string, unknown> =>
  typeof v === "object" && v !== null ? (v as Record<string, unknown>) : {};

const count = (v: unknown): number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : 0;

export function sanitizeStats(input: unknown): Stats {
  const root = obj(input);
  const tp = obj(root.twoPlayer);
  const vc = obj(root.vsComputer);
  return {
    twoPlayer: { x: count(tp.x), o: count(tp.o), draws: count(tp.draws) },
    vsComputer: {
      wins: count(vc.wins),
      losses: count(vc.losses),
      draws: count(vc.draws),
    },
  };
}

export function recordResult(
  stats: Stats,
  mode: Mode,
  outcome: Outcome,
): Stats {
  if (mode === "twoPlayer") {
    const t = stats.twoPlayer;
    return {
      ...stats,
      twoPlayer: {
        x: t.x + (outcome === "xWin" ? 1 : 0),
        o: t.o + (outcome === "oWin" ? 1 : 0),
        draws: t.draws + (outcome === "draw" ? 1 : 0),
      },
    };
  }
  const v = stats.vsComputer; // the human always plays X
  return {
    ...stats,
    vsComputer: {
      wins: v.wins + (outcome === "xWin" ? 1 : 0),
      losses: v.losses + (outcome === "oWin" ? 1 : 0),
      draws: v.draws + (outcome === "draw" ? 1 : 0),
    },
  };
}
