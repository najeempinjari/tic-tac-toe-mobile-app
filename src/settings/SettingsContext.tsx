// src/settings/SettingsContext.tsx
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";
import { DEFAULT_SETTINGS, Settings, sanitizeSettings } from "./settings";
import { readStored, writeStored } from "./storage";

export const SETTINGS_KEY = "settings:v1";

type SettingsContextValue = Settings & {
  loaded: boolean;
  update: (patch: Partial<Settings>) => void;
  volumeUp: () => void;
  volumeDown: () => void;
};

const noop = () => {};

// With no provider (as in most tests) screens work with the defaults and nothing is saved.
const SettingsContext = createContext<SettingsContextValue>({
  ...DEFAULT_SETTINGS,
  loaded: true,
  update: noop,
  volumeUp: noop,
  volumeDown: noop,
});

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    readStored(SETTINGS_KEY).then((raw) => {
      if (cancelled) return;
      if (raw) {
        try {
          setSettings(sanitizeSettings(JSON.parse(raw)));
        } catch {
          // Corrupt data: keep the defaults.
        }
      }
      setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (loaded) writeStored(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings, loaded]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => sanitizeSettings({ ...prev, ...patch }));
  }, []);
  const volumeUp = useCallback(() => {
    setSettings((prev) =>
      sanitizeSettings({ ...prev, volume: prev.volume + 1, soundOn: true }),
    );
  }, []);
  const volumeDown = useCallback(() => {
    setSettings((prev) =>
      sanitizeSettings({ ...prev, volume: prev.volume - 1 }),
    );
  }, []);

  const value = useMemo(
    () => ({ ...settings, loaded, update, volumeUp, volumeDown }),
    [settings, loaded, update, volumeUp, volumeDown],
  );

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);
