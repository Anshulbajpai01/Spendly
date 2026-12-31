import RNFS from 'react-native-fs';
import Share from 'react-native-share';
import {pick, types} from '@react-native-documents/picker';

import {db} from './database';

type BackupRow = Record<string, any>;

interface SpendlyBackup {
  app: string;
  version: string;
  createdAt: string;
  data: {
    transactions: BackupRow[];
    budgets: BackupRow[];
    budgetPeriods?: BackupRow[];
    savingsGoals: BackupRow[];
    settings: BackupRow[];
  };
}

const getTableData = async (
  tableName: string,
): Promise<BackupRow[]> => {
  const result = await db.execute(`SELECT * FROM ${tableName}`);
  return result.rows as BackupRow[];
};

const escapeCSV = (value: unknown): string => {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
};

// Create complete JSON backup
export const createFullBackup = async (): Promise<string> => {
  const backup: SpendlyBackup = {
    app: 'Spendly',
    version: '1.0',
    createdAt: new Date().toISOString(),
    data: {
      transactions: await getTableData('transactions'),
      budgets: await getTableData('budgets'),
      budgetPeriods: await getTableData('budget_periods'),
      savingsGoals: await getTableData('savings_goals'),
      settings: await getTableData('settings'),
    },
  };

  const fileName = `Spendly_Backup_${Date.now()}.json`;
  const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

  await RNFS.writeFile(
    filePath,
    JSON.stringify(backup, null, 2),
    'utf8',
  );

  return filePath;
};

// Export transactions as CSV
export const exportTransactionsCSV = async (): Promise<string> => {
  const transactions = await getTableData('transactions');

  const headers = [
    'ID',
    'Title',
    'Amount',
    'Type',
    'Category',
    'Date',
    'Note',
    'Created At',
  ];

  const rows = transactions.map(transaction =>
    [
      transaction.id,
      transaction.title,
      transaction.amount,
      transaction.type,
      transaction.category,
      transaction.date,
      transaction.note,
      transaction.createdAt,
    ]
      .map(escapeCSV)
      .join(','),
  );

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCSV).join(','), ...rows].join('\n');

  const fileName = `Spendly_Transactions_${Date.now()}.csv`;
  const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

  await RNFS.writeFile(filePath, csvContent, 'utf8');

  return filePath;
};

// Share JSON backup
export const shareBackupFile = async (
  filePath: string,
): Promise<void> => {
  await Share.open({
    url: `file://${filePath}`,
    type: 'application/json',
    title: 'Share Spendly Backup',
    failOnCancel: false,
  });
};

// Share CSV file
export const shareCSVFile = async (
  filePath: string,
): Promise<void> => {
  await Share.open({
    url: `file://${filePath}`,
    type: 'text/csv',
    title: 'Export Spendly Transactions',
    failOnCancel: false,
  });
};

// Validate backup before restoring
const isValidBackup = (
  backup: any,
): backup is SpendlyBackup => {
  if (
    !backup ||
    backup.app !== 'Spendly' ||
    !backup.data
  ) {
    return false;
  }

  const {
    transactions,
    budgets,
    savingsGoals,
    settings,
  } = backup.data;

  if (
    !Array.isArray(transactions) ||
    !Array.isArray(budgets) ||
    !Array.isArray(savingsGoals) ||
    !Array.isArray(settings)
  ) {
    return false;
  }

  const validTransactions = transactions.every(
    (item: any) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.title === 'string' &&
      Number.isFinite(Number(item.amount)) &&
      Number(item.amount) > 0 &&
      ['income', 'expense'].includes(item.type) &&
      typeof item.category === 'string' &&
      typeof item.date === 'string' &&
      typeof item.createdAt === 'string',
  );

  const validBudgets = budgets.every(
    (item: any) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.category === 'string' &&
      Number.isFinite(Number(item.amount)) &&
      Number(item.amount) > 0 &&
      typeof item.month === 'string',
  );

  // Older backups do not have custom budget periods.
  const periods = backup.data.budgetPeriods ?? [];

  const validPeriods =
    Array.isArray(periods) &&
    periods.every(
      (item: any) =>
        item &&
        typeof item.id === 'string' &&
        Number.isFinite(Number(item.amount)) &&
        Number(item.amount) > 0 &&
        typeof item.startDate === 'string' &&
        typeof item.endDate === 'string' &&
        typeof item.createdAt === 'string',
    );

  const validGoals = savingsGoals.every(
    (item: any) =>
      item &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      Number.isFinite(Number(item.targetAmount)) &&
      Number(item.targetAmount) > 0 &&
      Number.isFinite(Number(item.savedAmount)) &&
      Number(item.savedAmount) >= 0 &&
      Number(item.savedAmount) <= Number(item.targetAmount) &&
      typeof item.createdAt === 'string',
  );

  const validSettings = settings.every(
    (item: any) =>
      item &&
      typeof item.key === 'string' &&
      typeof item.value === 'string',
  );

  return (
    validTransactions &&
    validBudgets &&
    validPeriods &&
    validGoals &&
    validSettings
  );
};

// Restore complete backup
export const restoreBackup = async (): Promise<void> => {
  const [file] = await pick({
    type: [types.json],
    allowMultiSelection: false,
  });

  if (!file.uri) {
    throw new Error('Unable to access selected backup file.');
  }

  const fileContent = await RNFS.readFile(file.uri, 'utf8');

  let backup: unknown;

  try {
    backup = JSON.parse(fileContent);
  } catch {
    throw new Error('Invalid JSON backup file.');
  }

  if (!isValidBackup(backup)) {
    throw new Error('This is not a valid Spendly backup.');
  }

  await db.execute('BEGIN TRANSACTION');

  try {
    await db.execute('DELETE FROM transactions');
    await db.execute('DELETE FROM budgets');
    await db.execute('DELETE FROM savings_goals');
    await db.execute('DELETE FROM settings');

    for (const item of backup.data.transactions) {
      await db.execute(
        `INSERT INTO transactions
        (id, title, amount, type, category, date, note, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.title,
          Number(item.amount),
          item.type,
          item.category,
          item.date,
          item.note ?? null,
          item.createdAt,
        ],
      );
    }

    for (const item of backup.data.budgets) {
      await db.execute(
        `INSERT INTO budgets (id, category, amount, month)
         VALUES (?, ?, ?, ?)`,
        [
          item.id,
          item.category,
          Number(item.amount),
          item.month,
        ],
      );
    }

    if (backup.data.budgetPeriods) {
      await db.execute('DELETE FROM budget_periods');

      for (const item of backup.data.budgetPeriods) {
        await db.execute(
          `INSERT INTO budget_periods
          (id, amount, startDate, endDate, isActive, createdAt)
          VALUES (?, ?, ?, ?, ?, ?)`,
          [
            item.id,
            Number(item.amount),
            item.startDate,
            item.endDate,
            Number(item.isActive) ? 1 : 0,
            item.createdAt,
          ],
        );
      }
    }

    for (const item of backup.data.savingsGoals) {
      await db.execute(
        `INSERT INTO savings_goals
        (id, name, targetAmount, savedAmount, createdAt)
        VALUES (?, ?, ?, ?, ?)`,
        [
          item.id,
          item.name,
          Number(item.targetAmount),
          Number(item.savedAmount),
          item.createdAt,
        ],
      );
    }

    for (const item of backup.data.settings) {
      await db.execute(
        `INSERT INTO settings (key, value)
         VALUES (?, ?)`,
        [item.key, item.value],
      );
    }

    await db.execute('COMMIT');
  } catch (error) {
    await db.execute('ROLLBACK');
    throw error;
  }
};