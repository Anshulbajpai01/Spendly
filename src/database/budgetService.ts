import {db} from './database';

// Save or update a budget
export const setBudget = async (
  category: string,
  amount: number,
  month: string,
): Promise<void> => {
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Budget amount must be greater than zero.');
  }

  const id = `${month}_${category}`;

  await db.execute(
    `INSERT INTO budgets (id, category, amount, month)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(id)
     DO UPDATE SET amount = excluded.amount`,
    [id, category, amount, month],
  );
};

// Get a particular category's budget
export const getBudget = async (
  category: string,
  month: string,
): Promise<number> => {
  const result = await db.execute(
    `SELECT amount FROM budgets
     WHERE category = ? AND month = ?`,
    [category, month],
  );

  return Number(result.rows[0]?.amount ?? 0);
};

// Calculate total expenses for a month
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
  const result = await db.execute(
    `SELECT COALESCE(SUM(amount), 0) AS total
     FROM budgets
     WHERE month = ?`,
    [month],
  );

  return Number(result.rows[0]?.total ?? 0);
};
export const getMonthlyBudgets = async (
  month: string,
): Promise<{category: string; amount: number}[]> => {
  const result = await db.execute(
    `SELECT category, amount
     FROM budgets
     WHERE month = ?
     ORDER BY category ASC`,
    [month],
  );

  return result.rows.map(row => ({
    category: String(row.category),
    amount: Number(row.amount),
  }));
};