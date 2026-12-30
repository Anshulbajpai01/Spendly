import { db } from './database';
import { getOpeningBalance } from './settingsService';

export interface BalanceSummary {
  openingBalance: number;
  totalIncome: number;
  totalExpense: number;
  availableBalance: number;
}

export const getBalanceSummary = async (): Promise<BalanceSummary> => {
  const result = await db.execute(`
    SELECT
      COALESCE(
        SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0
      ) AS totalIncome,

      COALESCE(
        SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0
      ) AS totalExpense

    FROM transactions
  `);

  const row = result.rows[0];

  const openingBalance = await getOpeningBalance();
  const totalIncome = Number(row?.totalIncome ?? 0);
  const totalExpense = Number(row?.totalExpense ?? 0);

  return {
    openingBalance,
    totalIncome,
    totalExpense,
    availableBalance:
      openingBalance + totalIncome - totalExpense,
  };
};