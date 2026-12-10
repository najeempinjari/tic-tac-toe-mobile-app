import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { readStored, writeStored } from "../settings/storage";
import {
    EMPTY_STATS,
    Mode,
    Outcome,
    Stats,
    recordResult,
    sanitizeStats,
} from "./stats";

export const STATS_KEY = "stats:v1";

type StatsContextValue = {
  stats: Stats;
  record: (mode: Mode, outcome: Outcome) => void;
  reset: () => void;
};

const noop = () => {};

// With no provider (as in most tests) nothing is recorded.
const StatsContext = createContext<StatsContextValue>({
  stats: EMPTY_STATS,
  record: noop,
  reset: noop,
});

export function StatsProvider({ children }: { children: React.ReactNode }) {
  const [stats, setStats] = useState<Stats>(EMPTY_STATS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readStored(STATS_KEY).then((raw) => {
      if (cancelled) return;
      if (raw) {
        try {
          setStats(sanitizeStats(JSON.parse(raw)));
        } catch {
          // Corrupt data: start from zero.
        }
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loaded) writeStored(STATS_KEY, JSON.stringify(stats));
  }, [stats, loaded]);

  const record = useCallback((mode: Mode, outcome: Outcome) => {
    setStats((prev) => recordResult(prev, mode, outcome));
  }, []);
  const reset = useCallback(() => setStats(EMPTY_STATS), []);

  const value = useMemo(
    () => ({ stats, record, reset }),
    [stats, record, reset],
  );
  return (
    <StatsContext.Provider value={value}>{children}</StatsContext.Provider>
  );
}

export const useStats = () => useContext(StatsContext);
