import {db} from './database';

// Create a savings goal
export const addSavingsGoal = async (
  name: string,
  targetAmount: number,
  savedAmount: number,
): Promise<void> => {
  if (!name.trim()) {
    throw new Error('Goal name is required.');
  }

  if (!Number.isFinite(targetAmount) || targetAmount <= 0) {
    throw new Error('Target amount must be greater than zero.');
  }

  if (
    !Number.isFinite(savedAmount) ||
    savedAmount < 0 ||
    savedAmount > targetAmount
  ) {
    throw new Error('Invalid saved amount.');
  }

  const id = Date.now().toString();

  await db.execute(
    `INSERT INTO savings_goals
     (id, name, targetAmount, savedAmount, createdAt)
     VALUES (?, ?, ?, ?, ?)`,
    [id, name.trim(), targetAmount, savedAmount, new Date().toISOString()],
  );
};

// Get all savings goals
export const getSavingsGoals = async (): Promise<
  {
    id: string;
    name: string;
    targetAmount: number;
    savedAmount: number;
    createdAt: string;
  }[]
> => {
  const result = await db.execute(
    `SELECT * FROM savings_goals ORDER BY createdAt DESC`,
  );

  return result.rows.map(row => ({
    id: String(row.id),
    name: String(row.name),
    targetAmount: Number(row.targetAmount),
    savedAmount: Number(row.savedAmount),
    createdAt: String(row.createdAt),
  }));
};

// Update saved amount
export const updateSavingsGoal = async (
  id: string,
  savedAmount: number,
): Promise<void> => {
  await db.execute(
    `UPDATE savings_goals SET savedAmount = ? WHERE id = ?`,
    [savedAmount, id],
  );
};

// Delete a savings goal
export const deleteSavingsGoal = async (id: string): Promise<void> => {
  await db.execute(
    `DELETE FROM savings_goals WHERE id = ?`,
    [id],
  );
};