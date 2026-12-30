import { db } from './database';
import { Transaction } from '../types/transaction';

export const addTransaction = async (
  transaction: Transaction,
): Promise<void> => {
  await db.execute(
    `INSERT INTO transactions
    (id, title, amount, type, category, date, note, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      transaction.id,
      transaction.title,
      transaction.amount,
      transaction.type,
      transaction.category,
      transaction.date,
      transaction.note ?? null,
      transaction.createdAt,
    ],
  );
};

export const getTransactions = async (): Promise<Transaction[]> => {
  const result = await db.execute(
    'SELECT * FROM transactions ORDER BY date DESC, createdAt DESC',
  );

  return result.rows.map(row => ({
    id: String(row.id),
    title: String(row.title),
    amount: Number(row.amount),
    type: row.type as Transaction['type'],
    category: row.category as Transaction['category'],
    date: String(row.date),
    note: row.note == null ? undefined : String(row.note),
    createdAt: String(row.createdAt),
  }));
};

export const deleteTransaction = async (
  id: string,
): Promise<void> => {
  await db.execute(
    'DELETE FROM transactions WHERE id = ?',
    [id],
  );
};

export const updateTransaction = async (
  transaction: Transaction,
): Promise<void> => {
  await db.execute(
    `UPDATE transactions
    SET title = ?, amount = ?, type = ?, category = ?,
    date = ?, note = ?
    WHERE id = ?`,
    [
      transaction.title,
      transaction.amount,
      transaction.type,
      transaction.category,
      transaction.date,
      transaction.note ?? null,
      transaction.id,
    ],
  );
};
export const getRecentTransactions = async (): Promise<Transaction[]> => {
  const result = await db.execute(
    'SELECT * FROM transactions ORDER BY date DESC, createdAt DESC LIMIT 5',
  );

  return result.rows.map(row => ({
    id: String(row.id),
    title: String(row.title),
    amount: Number(row.amount),
    type: row.type as Transaction['type'],
    category: row.category as Transaction['category'],
    date: String(row.date),
    note: row.note == null ? undefined : String(row.note),
    createdAt: String(row.createdAt),
  }));
};