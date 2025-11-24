"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useCallback,
} from "react";

export type ExpenseCategory =
  | "Food"
  | "Transport"
  | "Bills"
  | "Shopping"
  | "Entertainment"
  | "Health"
  | "Other";

export type Expense = {
  id: string;
  amount: number;
  category: ExpenseCategory;
  date: string; // ISO string: YYYY-MM-DD
  note?: string;
};

type ExpensesContextType = {
  expenses: Expense[];
  addExpense: (data: Omit<Expense, "id">) => void;
  updateExpense: (id: string, data: Omit<Expense, "id">) => void;
  deleteExpense: (id: string) => void;
};

const ExpensesContext = createContext<ExpensesContextType | undefined>(
  undefined
);

const STORAGE_KEY = "expense-tracker-expenses-v1";

function safeParseExpenses(raw: string | null): Expense[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as Expense[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((e) => ({
      ...e,
      date: e.date ?? new Date().toISOString().slice(0, 10),
    }));
  } catch {
    return [];
  }
}

function loadExpensesFromStorage(): Expense[] {
  if (typeof window === "undefined") return [];
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return safeParseExpenses(stored);
}

function persistExpensesToStorage(expenses: Expense[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch {
    // Ignore storage errors
  }
}

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Initial load (client-side only)
  useEffect(() => {
    const initial = loadExpensesFromStorage();
    setExpenses(initial);
  }, []);

  // Persist whenever expenses change
  useEffect(() => {
    persistExpensesToStorage(expenses);
  }, [expenses]);

  const addExpense = useCallback(
    (data: Omit<Expense, "id">) => {
      setExpenses((prev) => {
        const id =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : String(Date.now()) + Math.random().toString(16).slice(2);

        return [...prev, { ...data, id }];
      });
    },
    [setExpenses]
  );

  const updateExpense = useCallback(
    (id: string, data: Omit<Expense, "id">) => {
      setExpenses((prev) =>
        prev.map((item) => (item.id === id ? { ...data, id } : item))
      );
    },
    [setExpenses]
  );

  const deleteExpense = useCallback(
    (id: string) => {
      setExpenses((prev) => prev.filter((item) => item.id !== id));
    },
    [setExpenses]
  );

  const value: ExpensesContextType = {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
  };

  return (
    <ExpensesContext.Provider value={value}>
      {children}
    </ExpensesContext.Provider>
  );
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext);
  if (!ctx) {
    throw new Error("useExpenses must be used within ExpensesProvider");
  }
  return ctx;
}
