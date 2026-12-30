"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { StoreSettings } from "@/lib/types";

type StoreSettingsContextValue = StoreSettings & {
  setName: (name: string) => void;
  setSettings: (settings: StoreSettings) => void;
};

const DEFAULT_SETTINGS: StoreSettings = {
  name: "Rida",
  address: "Karachi · Lahore · Islamabad",
  codText: "Cash on delivery",
  deliveryCharges: 0,
};

const StoreSettingsContext = createContext<StoreSettingsContextValue>({
  ...DEFAULT_SETTINGS,
  setName: () => undefined,
  setSettings: () => undefined,
});

export function StoreSettingsProvider({
  children,
  initial,
}: {
  children: ReactNode;
  initial?: StoreSettings;
}) {
  const [override, setOverride] = useState<StoreSettings | null>(null);
  const settings = override ?? initial ?? DEFAULT_SETTINGS;

  const value = useMemo(
    () => ({
      ...settings,
      setName: (name: string) =>
        setOverride((current) => ({
          ...(current ?? initial ?? DEFAULT_SETTINGS),
          name,
        })),
      setSettings: setOverride,
    }),
    [initial, settings],
  );

  return (
    <StoreSettingsContext.Provider value={value}>
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext);
}
