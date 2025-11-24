import type { Metadata } from "next";
import { ReactNode } from "react";
import "./globals.css";
import "@/styles/layout.css";
import "@/styles/dashboard.css";
import "@/styles/expenses.css";
import "@/styles/analytics.css";
import "@/styles/settings.css";
import TopNav from "@/components/TopNav";
import { ExpensesProvider } from "@/contexts/ExpensesContext";
import { SettingsProvider } from "@/contexts/SettingsContext";

export const metadata: Metadata = {
  title: "Expense Tracker",
  description: "Expense Tracker web app.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SettingsProvider>
          <ExpensesProvider>
            <div className="app-shell">
              <TopNav />
              <main className="app-main">
                <div className="app-main-inner">{children}</div>
              </main>
              <footer className="app-footer">
                <div className="app-footer-inner">
                  <span className="app-footer-text">
                    Developed by <strong>Om Patil</strong> · Unified Mentor Web
                    Development Internship
                  </span>
                </div>
              </footer>
            </div>
          </ExpensesProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
