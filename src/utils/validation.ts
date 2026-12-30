import { Transaction } from '../types/transaction';

export const validateTransaction = (
  transaction: Transaction,
): string | null => {
  if (!transaction.title.trim()) {
    return 'Please enter a transaction title.';
  }

  if (!Number.isFinite(transaction.amount) || transaction.amount <= 0) {
    return 'Please enter a valid amount.';
  }

  if (!transaction.category) {
    return 'Please select a category.';
  }

  if (!transaction.date) {
    return 'Please select a date.';
  }

  if (!transaction.id) {
    return 'Transaction ID is missing.';
  }

  return null;
};