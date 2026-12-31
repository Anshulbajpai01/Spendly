import {open} from '@op-engineering/op-sqlite';

export const db = open({
  name: 'spendly.db',
});

export const initializeDatabase = async (): Promise<void> => {
  await db.executeBatch([
    [
      `CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        amount REAL NOT NULL,
        type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
        category TEXT NOT NULL,
        date TEXT NOT NULL,
        note TEXT,
        createdAt TEXT NOT NULL
      )`,
    ],
    [
      `CREATE TABLE IF NOT EXISTS budgets (
        id TEXT PRIMARY KEY,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        month TEXT NOT NULL
      )`,
    ],
    [
      `CREATE TABLE IF NOT EXISTS budget_periods (
        id TEXT PRIMARY KEY,
        amount REAL NOT NULL,
        startDate TEXT NOT NULL,
        endDate TEXT NOT NULL,
        isActive INTEGER NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL
      )`,
    ],
    [
      `CREATE TABLE IF NOT EXISTS savings_goals (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        targetAmount REAL NOT NULL,
        savedAmount REAL NOT NULL DEFAULT 0,
        createdAt TEXT NOT NULL
      )`,
    ],
    [
      `CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      )`,
    ],
  ]);

  // Migrate old category-wise budgets into overall monthly budgets
  await db.execute(`
    INSERT OR IGNORE INTO budgets (id, category, amount, month)
    SELECT
      month || '_Overall',
      'Overall',
      SUM(amount),
      month
    FROM budgets
    WHERE category != 'Overall'
    GROUP BY month
  `);

  // Preserve existing overall budgets in the new budget-period table
  await db.execute(`
    INSERT OR IGNORE INTO budget_periods
      (id, amount, startDate, endDate, isActive, createdAt)
    SELECT
      'legacy_' || month,
      amount,
      month || '-01',
      date(month || '-01', '+1 month', '-1 day'),
      CASE
        WHEN month = (
          SELECT MAX(month)
          FROM budgets
          WHERE category = 'Overall'
        ) THEN 1
        ELSE 0
      END,
      datetime('now')
    FROM budgets
    WHERE category = 'Overall'
  `);
};