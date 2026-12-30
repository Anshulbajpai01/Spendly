import { db } from './database';

export const setOpeningBalance = async (
  amount: number,
): Promise<void> => {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('Invalid opening balance');
  }

  await db.execute(
    `INSERT INTO settings (key, value)
     VALUES ('opening_balance', ?)
     ON CONFLICT(key)
     DO UPDATE SET value = excluded.value`,
    [String(amount)],
  );
};

export const getOpeningBalance = async (): Promise<number> => {
  const result = await db.execute(
    `SELECT value FROM settings WHERE key = 'opening_balance'`,
  );

  return Number(result.rows[0]?.value ?? 0);
};
export const hasOpeningBalance = async (): Promise<boolean> => {
  const result = await db.execute(
    `SELECT value FROM settings WHERE key = 'opening_balance'`,
  );

  return result.rows.length > 0;
};