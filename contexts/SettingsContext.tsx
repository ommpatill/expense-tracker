"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

export type CurrencyCode = "INR" | "USD" | "EUR";

type Settings = {
  currency: CurrencyCode;
};

type SettingsContextType = {
  currency: CurrencyCode;
  setCurrency: (code: CurrencyCode) => void;
  formatAmount: (amount: number) => string;
};

const STORAGE_KEY = "expense-tracker-settings-v1";
const defaultSettings: Settings = { currency: "INR" };

const SettingsContext = createContext<SettingsContextType | undefined>(
  undefined
);

function loadSettings(): Settings {
  if (typeof window === "undefined") return defaultSettings;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultSettings;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      currency: parsed.currency ?? "INR",
    };
  } catch {
    return defaultSettings;
  }
}

function persistSettings(settings: Settings) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    setSettings(loadSettings());
  }, []);

  useEffect(() => {
    persistSettings(settings);
  }, [settings]);

  function setCurrency(code: CurrencyCode) {
    setSettings((prev) => ({ ...prev, currency: code }));
  }

  function formatAmount(amount: number) {
    const { currency } = settings;
    const symbol = currency === "INR" ? "₹" : currency === "USD" ? "$" : "€";
    const locale = currency === "INR" ? "en-IN" : "en-US";

    return `${symbol}${amount.toLocaleString(locale, {
      maximumFractionDigits: 2,
    })}`;
  }

  const value: SettingsContextType = {
    currency: settings.currency,
    setCurrency,
    formatAmount,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error("useSettings must be used within SettingsProvider");
  }
  return ctx;
}
