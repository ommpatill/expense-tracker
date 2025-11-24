"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  useExpenses,
  Expense,
  ExpenseCategory,
} from "@/contexts/ExpensesContext";
import { useSettings } from "@/contexts/SettingsContext";

type FormState = {
  amount: string;
  category: ExpenseCategory;
  date: string;
  note: string;
};

const CATEGORY_OPTIONS: ExpenseCategory[] = [
  "Food",
  "Transport",
  "Bills",
  "Shopping",
  "Entertainment",
  "Health",
  "Other",
];

function getTodayISO() {
  return new Date().toISOString().slice(0, 10);
}

export default function ExpensesPage() {
  const { expenses, addExpense, updateExpense, deleteExpense } = useExpenses();
  const { formatAmount, currency } = useSettings();

  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<FormState>({
    amount: "",
    category: "Food",
    date: getTodayISO(),
    note: "",
  });

  const [filters, setFilters] = useState({
    category: "All",
    from: "",
    to: "",
    query: "",
  });

  const [error, setError] = useState<string | null>(null);

  const isEditing = editingId !== null;

  function resetForm() {
    setForm({
      amount: "",
      category: "Food",
      date: getTodayISO(),
      note: "",
    });
    setEditingId(null);
    setError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const amountNumber = Number(form.amount);
    if (!form.amount || Number.isNaN(amountNumber) || amountNumber <= 0) {
      setError("Please enter a valid amount greater than 0.");
      return;
    }

    const payload = {
      amount: amountNumber,
      category: form.category,
      date: form.date || getTodayISO(),
      note: form.note.trim() || "",
    };

    if (isEditing && editingId) {
      updateExpense(editingId, payload);
    } else {
      addExpense(payload);
    }

    resetForm();
  }

  function handleEdit(expense: Expense) {
    setEditingId(expense.id);
    setForm({
      amount: expense.amount.toString(),
      category: expense.category,
      date: expense.date,
      note: expense.note ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Delete this expense permanently? This cannot be undone."
    );
    if (!confirmed) return;
    deleteExpense(id);
    if (editingId === id) {
      resetForm();
    }
  }

  const filteredExpenses = useMemo(() => {
    return expenses.filter((exp) => {
      if (filters.category !== "All" && exp.category !== filters.category) {
        return false;
      }
      if (filters.from) {
        const fromTime = new Date(filters.from).getTime();
        if (new Date(exp.date).getTime() < fromTime) return false;
      }
      if (filters.to) {
        const toTime = new Date(filters.to).getTime();
        if (new Date(exp.date).getTime() > toTime) return false;
      }
      if (filters.query.trim()) {
        const q = filters.query.trim().toLowerCase();
        const text =
          (exp.note || "").toLowerCase() + " " + exp.category.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [expenses, filters]);

  const totalFiltered = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + e.amount, 0),
    [filteredExpenses]
  );

  function exportCsv() {
    if (filteredExpenses.length === 0) {
      alert("No expenses in the current view to export.");
      return;
    }

    const header = ["Date", "Category", "Note", `Amount (${currency})`];
    const rows = filteredExpenses.map((e) => [
      e.date,
      e.category,
      (e.note || "").replace(/"/g, '""'),
      e.amount.toString(),
    ]);

    const csvLines = [
      header.join(","),
      ...rows.map((row) =>
        row
          .map((cell) => {
            if (cell.includes(",") || cell.includes('"')) {
              return `"${cell}"`;
            }
            return cell;
          })
          .join(",")
      ),
    ];

    const blob = new Blob([csvLines.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "expenses-export.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <section className="page page-expenses">
      <header className="page-header">
        <div>
          <h1 className="page-title">Expenses</h1>
          <p className="page-subtitle">
            Add new expenses, filter your history, export to CSV.
          </p>
        </div>
        <div className="page-header-actions">
          <button type="button" className="btn-secondary" onClick={resetForm}>
            {isEditing ? "Cancel edit" : "Reset form"}
          </button>
          <button type="button" className="btn-ghost" onClick={exportCsv}>
            Export CSV
          </button>
        </div>
      </header>

      {/* Add / Edit form */}
      <section className="card expenses-form-card">
        <header className="card-header">
          <div>
            <h2 className="card-title">
              {isEditing ? "Edit expense" : "Add new expense"}
            </h2>
            <p className="card-subtitle">
              {isEditing
                ? "Update the fields and save your changes."
                : "Fill the fields below to record a new expense."}
            </p>
          </div>
        </header>

        <div className="card-body">
          <form className="expenses-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label">Amount</label>
                <div className="form-input-with-prefix">
                  <span className="form-prefix">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.amount}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, amount: e.target.value }))
                    }
                    className="form-input"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      category: e.target.value as ExpenseCategory,
                    }))
                  }
                >
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={form.date}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, date: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label">Note (optional)</label>
              <textarea
                className="form-input form-textarea"
                placeholder="Dinner with friends, monthly internet bill, groceries..."
                value={form.note}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, note: e.target.value }))
                }
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <div className="form-actions">
              <button type="submit" className="btn-primary">
                {isEditing ? "Save changes" : "Add expense"}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Filters + Table */}
      <section className="expenses-bottom">
        <div className="expenses-filters card">
          <header className="card-header">
            <div>
              <h2 className="card-title">Filters</h2>
              <p className="card-subtitle">
                Narrow down results by category, date range, and keywords.
              </p>
            </div>
          </header>
          <div className="card-body">
            <div className="filters-grid">
              <div className="form-field">
                <label className="form-label">Category</label>
                <select
                  className="form-input"
                  value={filters.category}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                >
                  <option value="All">All</option>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label">From date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.from}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, from: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label className="form-label">To date</label>
                <input
                  type="date"
                  className="form-input"
                  value={filters.to}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, to: e.target.value }))
                  }
                />
              </div>

              <div className="form-field">
                <label className="form-label">Search</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Search by note or category..."
                  value={filters.query}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      query: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="card expenses-table-card">
          <header className="card-header">
            <div>
              <h2 className="card-title">All expenses</h2>
              <p className="card-subtitle">
                {filteredExpenses.length === 0
                  ? "No expenses match the current filters."
                  : `${filteredExpenses.length} transaction${
                      filteredExpenses.length > 1 ? "s" : ""
                    } • ${formatAmount(totalFiltered)} total`}
              </p>
            </div>
          </header>

          <div className="card-body">
            {filteredExpenses.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-pill">Empty view</div>
                <p className="empty-state-text">
                  Try clearing filters or adding a new expense above.
                </p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="expenses-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Category</th>
                      <th>Note</th>
                      <th className="th-right">Amount</th>
                      <th className="th-actions">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredExpenses.map((expense) => (
                      <tr key={expense.id}>
                        <td>
                          {new Date(expense.date).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td>{expense.category}</td>
                        <td className="td-note">
                          {expense.note || (
                            <span className="note-muted">—</span>
                          )}
                        </td>
                        <td className="td-right">
                          {formatAmount(expense.amount)}
                        </td>
                        <td className="td-actions">
                          <button
                            type="button"
                            className="table-btn"
                            onClick={() => handleEdit(expense)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="table-btn table-btn-danger"
                            onClick={() => handleDelete(expense.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>
    </section>
  );
}
