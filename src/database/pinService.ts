import * as Keychain from 'react-native-keychain';

const PIN_SERVICE = 'com.spendly.app.pin';
const LOCKOUT_SERVICE = 'com.spendly.app.pin.lockout';

const MAX_ATTEMPTS = 5;

const LOCK_DURATIONS = [
  30,
  60,
  120,
  300,
];

interface LockoutData {
  failedAttempts: number;
  lockoutLevel: number;
  lockedUntil: number;
}

const DEFAULT_LOCKOUT: LockoutData = {
  failedAttempts: 0,
  lockoutLevel: 0,
  lockedUntil: 0,
};

// Save PIN securely
export const savePIN = async (pin: string): Promise<void> => {
  if (!/^\d{6}$/.test(pin)) {
    throw new Error('PIN must contain exactly 6 digits.');
  }

  const result = await Keychain.setGenericPassword(
    'spendly',
    pin,
    {
      service: PIN_SERVICE,
    },
  );

  if (!result) {
    throw new Error('Unable to save PIN securely.');
  }
};

// Read lockout information
const getLockoutData = async (): Promise<LockoutData> => {
  const credentials = await Keychain.getGenericPassword({
    service: LOCKOUT_SERVICE,
  });

  if (!credentials) {
    return {...DEFAULT_LOCKOUT};
  }

  try {
    const data = JSON.parse(credentials.password);

    return {
      failedAttempts: Number(data.failedAttempts) || 0,
      lockoutLevel: Number(data.lockoutLevel) || 0,
      lockedUntil: Number(data.lockedUntil) || 0,
    };
  } catch {
    return {...DEFAULT_LOCKOUT};
  }
};

// Save lockout information
const saveLockoutData = async (
  data: LockoutData,
): Promise<void> => {
  await Keychain.setGenericPassword(
    'spendly-lockout',
    JSON.stringify(data),
    {
      service: LOCKOUT_SERVICE,
    },
  );
};

// Get remaining lock time in seconds
export const getPINLockRemainingSeconds = async (): Promise<number> => {
  const data = await getLockoutData();

  const remaining = Math.ceil(
    (data.lockedUntil - Date.now()) / 1000,
  );

  return Math.max(0, remaining);
};

// Verify entered PIN
export const verifyPIN = async (pin: string): Promise<boolean> => {
  if (!/^\d{6}$/.test(pin)) {
    return false;
  }

  const remaining = await getPINLockRemainingSeconds();

  if (remaining > 0) {
    return false;
  }

  const credentials = await Keychain.getGenericPassword({
    service: PIN_SERVICE,
  });

  if (!credentials) {
    return false;
  }

  if (credentials.password === pin) {
    await resetPINAttempts();
    return true;
  }

  const data = await getLockoutData();

  data.failedAttempts += 1;

  if (data.failedAttempts >= MAX_ATTEMPTS) {
    const level = Math.min(
      data.lockoutLevel,
      LOCK_DURATIONS.length - 1,
    );

    const duration = LOCK_DURATIONS[level];

    data.lockedUntil = Date.now() + duration * 1000;
    data.lockoutLevel = Math.min(
      data.lockoutLevel + 1,
      LOCK_DURATIONS.length - 1,
    );

    data.failedAttempts = 0;
  }

  await saveLockoutData(data);

  return false;
};

// Reset failed attempts after successful verification
export const resetPINAttempts = async (): Promise<void> => {
  await saveLockoutData({...DEFAULT_LOCKOUT});
};

// Check whether PIN already exists
export const hasPIN = async (): Promise<boolean> => {
  const credentials = await Keychain.getGenericPassword({
    service: PIN_SERVICE,
  });

  return Boolean(credentials);
};

// Remove existing PIN
export const removePIN = async (): Promise<void> => {
  await Keychain.resetGenericPassword({
    service: PIN_SERVICE,
  });

  await Keychain.resetGenericPassword({
    service: LOCKOUT_SERVICE,
  });
};

// Reset all local financial data
export const resetAllFinancialData = async (): Promise<void> => {
  const {db} = await import('./database');

  await db.executeBatch([
    ['DELETE FROM transactions'],
    ['DELETE FROM budgets'],
    ['DELETE FROM budget_periods'],
    ['DELETE FROM savings_goals'],
    ['DELETE FROM settings'],
  ]);

  await removePIN();
};