"use client";

import { useSettings, CurrencyCode } from "@/contexts/SettingsContext";

export default function SettingsPage() {
  const { currency, setCurrency } = useSettings();

  function handleCurrencyChange(code: CurrencyCode) {
    setCurrency(code);
  }

  return (
    <section className="page page-settings">
      <header className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">
            Personalize how your expense tracker feels.
          </p>
        </div>
      </header>

      <section className="card settings-card">
        <header className="card-header">
          <div>
            <h2 className="card-title">Currency</h2>
            <p className="card-subtitle">
              Select the currency symbol you want to see across the app.
            </p>
          </div>
        </header>
        <div className="card-body">
          <div className="settings-row">
            <button
              type="button"
              className={
                "settings-pill" +
                (currency === "INR" ? " settings-pill--active" : "")
              }
              onClick={() => handleCurrencyChange("INR")}
            >
              ₹ Indian Rupee
            </button>
            <button
              type="button"
              className={
                "settings-pill" +
                (currency === "USD" ? " settings-pill--active" : "")
              }
              onClick={() => handleCurrencyChange("USD")}
            >
              $ US Dollar
            </button>
            <button
              type="button"
              className={
                "settings-pill" +
                (currency === "EUR" ? " settings-pill--active" : "")
              }
              onClick={() => handleCurrencyChange("EUR")}
            >
              € Euro
            </button>
          </div>
          <p className="settings-hint">
            This currency now applies to all formatted amounts across the app.
          </p>
        </div>
      </section>
    </section>
  );
}
