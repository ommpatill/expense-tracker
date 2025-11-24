"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useExpenses, Expense } from "@/contexts/ExpensesContext";
import { useSettings } from "@/contexts/SettingsContext";

function getCurrentMonthYear() {
  const now = new Date();
  return { month: now.getMonth(), year: now.getFullYear() };
}

function isSameMonth(dateStr: string, targetMonth: number, targetYear: number) {
  const d = new Date(dateStr);
  return d.getMonth() === targetMonth && d.getFullYear() === targetYear;
}

type SummaryInfo = {
  monthTotal: number;
  txCount: number;
  topCategory: string | null;
};

function computeSummary(expenses: Expense[]): SummaryInfo {
  const { month, year } = getCurrentMonthYear();

  const inMonth = expenses.filter((e) => isSameMonth(e.date, month, year));
  const monthTotal = inMonth.reduce((sum, e) => sum + e.amount, 0);
  const txCount = inMonth.length;

  const categoryTotals: Record<string, number> = {};
  inMonth.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  let topCategory: string | null = null;
  let topValue = 0;
  Object.entries(categoryTotals).forEach(([cat, value]) => {
    if (value > topValue) {
      topCategory = cat;
      topValue = value;
    }
  });

  return { monthTotal, txCount, topCategory };
}

export default function DashboardPage() {
  const { expenses } = useExpenses();
  const { formatAmount } = useSettings();

  const summary = useMemo(() => computeSummary(expenses), [expenses]);

  const recentExpenses = useMemo(
    () =>
      [...expenses]
        .sort(
          (a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime() ||
            b.id.localeCompare(a.id)
        )
        .slice(0, 5),
    [expenses]
  );

  const hasData = expenses.length > 0;

  return (
    <section className="page page-dashboard">
      <header className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            High-level view of your recent spending and monthly summary.
          </p>
        </div>

        <div className="page-header-actions">
          <Link href="/expenses" className="btn-primary">
            + Add expense
          </Link>
        </div>
      </header>

      <div className="dashboard-grid">
        <section className="dashboard-summary">
          <div className="summary-card">
            <div className="summary-card-label">This month</div>
            <div className="summary-card-value">
              {formatAmount(summary.monthTotal)}
            </div>
            <div className="summary-card-meta">Total spent</div>
          </div>

          <div className="summary-card">
            <div className="summary-card-label">Transactions</div>
            <div className="summary-card-value">{summary.txCount}</div>
            <div className="summary-card-meta">Expenses recorded</div>
          </div>

          <div className="summary-card">
            <div className="summary-card-label">Top category</div>
            <div className="summary-card-value summary-card-value--small">
              {summary.topCategory ?? "—"}
            </div>
            <div className="summary-card-meta">
              {summary.topCategory
                ? "Based on this month's spend"
                : "Will update as you add data"}
            </div>
          </div>
        </section>

        <section className="dashboard-main">
          <div className="dashboard-column">
            <article className="card">
              <header className="card-header">
                <div>
                  <h2 className="card-title">Recent expenses</h2>
                  <p className="card-subtitle">
                    Your 5 most recent transactions.
                  </p>
                </div>
                <Link href="/expenses" className="chip-link">
                  View all
                </Link>
              </header>

              <div className="card-body">
                {!hasData && (
                  <div className="empty-state">
                    <div className="empty-state-pill">No expenses yet</div>
                    <p className="empty-state-text">
                      Click{" "}
                      <span className="empty-state-highlight">
                        &ldquo;+ Add expense&rdquo;
                      </span>{" "}
                      on the top right to create your first entry.
                    </p>
                  </div>
                )}

                {hasData && (
                  <ul className="recent-list">
                    {recentExpenses.map((expense) => (
                      <li key={expense.id} className="recent-item">
                        <div className="recent-item-main">
                          <div className="recent-item-title">
                            {expense.category}
                          </div>
                          {expense.note && (
                            <div className="recent-item-note">
                              {expense.note}
                            </div>
                          )}
                        </div>
                        <div className="recent-item-meta">
                          <div className="recent-item-amount">
                            {formatAmount(expense.amount)}
                          </div>
                          <div className="recent-item-date">
                            {new Date(expense.date).toLocaleDateString(
                              "en-IN",
                              { day: "2-digit", month: "short" }
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          </div>

          <div className="dashboard-column">
            <article className="card card--chart-placeholder">
              <header className="card-header">
                <div>
                  <h2 className="card-title">Spending overview</h2>
                  <p className="card-subtitle">
                    Category and monthly charts live on the Analytics page.
                  </p>
                </div>
                <Link href="/analytics" className="chip-link">
                  Go to analytics
                </Link>
              </header>

              <div className="card-body">
                <div className="chart-placeholder">
                  <div className="chart-placeholder-bar chart-placeholder-bar--1" />
                  <div className="chart-placeholder-bar chart-placeholder-bar--2" />
                  <div className="chart-placeholder-bar chart-placeholder-bar--3" />
                  <div className="chart-placeholder-bar chart-placeholder-bar--4" />
                </div>
                <p className="chart-placeholder-text">
                  Charts will appear on the Analytics page as you add expenses.
                </p>
              </div>
            </article>
          </div>
        </section>
      </div>
    </section>
  );
}
