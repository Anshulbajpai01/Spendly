import {db} from './database';

export interface BudgetPeriod {
  id: string;
  amount: number;
  startDate: string;
  endDate: string;
  isActive: number;
  createdAt: string;
}

// Save custom budget period
export const setCustomBudget = async (
  amount: number,
  startDate: string,
  endDate: string,
): Promise<void> => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Budget amount must be greater than zero.');
  }

  if (!startDate || !endDate || endDate < startDate) {
    throw new Error('Please select a valid budget period.');
  }

  const id = 'active_budget';
  const createdAt = new Date().toISOString();

  await db.executeBatch([
    [
      `UPDATE budget_periods
       SET isActive = 0
       WHERE isActive = 1`,
    ],
    [
      `INSERT INTO budget_periods
        (id, amount, startDate, endDate, isActive, createdAt)
       VALUES (?, ?, ?, ?, 1, ?)
       ON CONFLICT(id)
       DO UPDATE SET
         amount = excluded.amount,
         startDate = excluded.startDate,
         endDate = excluded.endDate,
         isActive = 1,
         createdAt = excluded.createdAt`,
      [id, amount, startDate, endDate, createdAt],
    ],
  ]);
};

// Get currently active budget
export const getActiveBudget = async (): Promise<BudgetPeriod | null> => {
  const result = await db.execute(
    `SELECT *
     FROM budget_periods
     WHERE isActive = 1
     ORDER BY createdAt DESC
     LIMIT 1`,
  );

  const row = result.rows[0];

  if (!row) {
    return null;
  }

  return {
    id: String(row.id),
    amount: Number(row.amount),
    startDate: String(row.startDate),
    endDate: String(row.endDate),
    isActive: Number(row.isActive),
    createdAt: String(row.createdAt),
  };
};

// Calculate expenses within selected budget dates
export const getPeriodExpenses = async (
  startDate: string,
  endDate: string,
): Promise<number> => {
  const result = await db.execute(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM transactions
     WHERE type = 'expense'
     AND substr(date, 1, 10) >= ?
     AND substr(date, 1, 10) <= ?`,
    [startDate, endDate],
  );

  return Number(result.rows[0]?.total ?? 0);
};

// Get expenses for active budget
export const getActiveBudgetExpenses = async (): Promise<number> => {
  const budget = await getActiveBudget();

  if (!budget) {
    return 0;
  }

  return getPeriodExpenses(budget.startDate, budget.endDate);
};

// Existing monthly budget functions

export const setBudget = async (
  amount: number,
  month: string,
): Promise<void> => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Budget amount must be greater than zero.');
  }

  const id = `${month}_Overall`;

  await db.execute(
    `INSERT INTO budgets (id, category, amount, month)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id)
     DO UPDATE SET amount = excluded.amount`,
    [id, 'Overall', amount, month],
  );
};

export const getBudget = async (
  month: string,
): Promise<number> => {
  const result = await db.execute(
    `SELECT amount FROM budgets
     WHERE id = ?`,
    [`${month}_Overall`],
  );

  return Number(result.rows[0]?.amount ?? 0);
};

export const getMonthlyExpenses = async (
  month: string,
): Promise<number> => {
  const result = await db.execute(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM transactions
     WHERE type = 'expense'
     AND substr(date, 1, 7) = ?`,
    [month],
  );

  return Number(result.rows[0]?.total ?? 0);
};

export const getTotalMonthlyBudget = async (
  month: string,
): Promise<number> => {
  return getBudget(month);
};

export const getMonthlyBudgets = async (
  month: string,
): Promise<{category: string; amount: number}[]> => {
  const amount = await getBudget(month);

  if (amount <= 0) {
    return [];
  }

  return [{category: 'Overall Budget', amount}];
};