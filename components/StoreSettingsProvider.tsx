"use client";

import {
  createContext,
  useContext,
  useEffect,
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
  const [settings, setSettings] = useState<StoreSettings>(
    initial ?? DEFAULT_SETTINGS,
  );

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => response.json())
      .then((data: Partial<StoreSettings>) => {
        setSettings((current) => ({
          name: data.name?.trim() || current.name,
          address: data.address?.trim() || current.address,
          codText: data.codText?.trim() || current.codText,
          deliveryCharges:
            typeof data.deliveryCharges === "number"
              ? data.deliveryCharges
              : current.deliveryCharges,
        }));
      })
      .catch(() => undefined);
  }, []);

  const value = useMemo(
    () => ({
      ...settings,
      setName: (name: string) =>
        setSettings((current) => ({ ...current, name })),
      setSettings,
    }),
    [settings],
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
