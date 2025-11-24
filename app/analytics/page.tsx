"use client";

import { useMemo } from "react";
import { useExpenses, Expense } from "@/contexts/ExpensesContext";
import { useSettings } from "@/contexts/SettingsContext";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const CATEGORY_COLORS = [
  "#7b6cf6",
  "#ff9eb5",
  "#ffc971",
  "#4cd3c2",
  "#9b87ff",
  "#ffb3f1",
  "#8dd1e1",
];

type CategoryChartDatum = {
  name: string;
  value: number;
};

type MonthlyChartDatum = {
  label: string;
  total: number;
};

function getCategoryData(expenses: Expense[]): CategoryChartDatum[] {
  const totals: Record<string, number> = {};
  expenses.forEach((e) => {
    totals[e.category] = (totals[e.category] || 0) + e.amount;
  });
  return Object.entries(totals)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function getMonthlyData(expenses: Expense[]): MonthlyChartDatum[] {
  const buckets: Record<string, number> = {};
  expenses.forEach((e) => {
    const d = new Date(e.date);
    if (Number.isNaN(d.getTime())) return;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
    buckets[key] = (buckets[key] || 0) + e.amount;
  });

  const entries = Object.entries(buckets).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  return entries.map(([key, total]) => {
    const [year, monthStr] = key.split("-");
    const monthIndex = Number(monthStr) - 1;
    const label = new Date(
      Number(year),
      monthIndex,
      1
    ).toLocaleDateString("en-IN", {
      month: "short",
      year: "2-digit",
    });
    return { label, total };
  });
}

export default function AnalyticsPage() {
  const { expenses } = useExpenses();
  const { formatAmount } = useSettings();

  const categoryData = useMemo(
    () => getCategoryData(expenses),
    [expenses]
  );
  const monthlyData = useMemo(
    () => getMonthlyData(expenses),
    [expenses]
  );

  const hasCategoryData = categoryData.length > 0;
  const hasMonthlyData = monthlyData.length > 0;

  return (
    <section className="page page-analytics">
      <header className="page-header">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="page-subtitle">
            Visualize your spending by category and by month.
          </p>
        </div>
      </header>

      <div className="analytics-grid">
        <article className="card analytics-card">
          <header className="card-header">
            <div>
              <h2 className="card-title">By category</h2>
              <p className="card-subtitle">
                See where most of your money goes.
              </p>
            </div>
          </header>
          <div className="card-body analytics-body">
            {!hasCategoryData ? (
              <div className="empty-state">
                <div className="empty-state-pill">No data yet</div>
                <p className="empty-state-text">
                  Add some expenses to see a category breakdown.
                </p>
              </div>
            ) : (
              <div className="analytics-chart-row">
                <div className="analytics-chart-main">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={70}
                        outerRadius={110}
                        paddingAngle={4}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={`cell-${entry.name}`}
                            fill={
                              CATEGORY_COLORS[index % CATEGORY_COLORS.length]
                            }
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: number) =>
                          formatAmount(value as number)
                        }
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="analytics-legend">
                  {categoryData.map((item, index) => (
                    <li key={item.name} className="analytics-legend-item">
                      <span
                        className="analytics-legend-dot"
                        style={{
                          backgroundColor:
                            CATEGORY_COLORS[index % CATEGORY_COLORS.length],
                        }}
                      />
                      <div className="analytics-legend-text">
                        <span className="analytics-legend-label">
                          {item.name}
                        </span>
                        <span className="analytics-legend-value">
                          {formatAmount(item.value)}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </article>

        <article className="card analytics-card">
          <header className="card-header">
            <div>
              <h2 className="card-title">By month</h2>
              <p className="card-subtitle">
                Track how your total spending changes over time.
              </p>
            </div>
          </header>
          <div className="card-body analytics-body">
            {!hasMonthlyData ? (
              <div className="empty-state">
                <div className="empty-state-pill">No data yet</div>
                <p className="empty-state-text">
                  Once you have expenses across different months, a bar chart
                  will appear here.
                </p>
              </div>
            ) : (
              <div className="analytics-chart-main analytics-chart-main--wide">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={monthlyData}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      opacity={0.3}
                    />
                    <XAxis dataKey="label" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) =>
                        formatAmount(value as number)
                      }
                    />
                    <Bar dataKey="total" radius={[8, 8, 4, 4]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </article>
      </div>
    </section>
  );
}
