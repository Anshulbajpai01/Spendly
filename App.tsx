import React, {useEffect, useRef, useState} from 'react';

import {
  AppState,
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import ChangePinScreen from './src/screens/ChangePinScreen';
import PinSetupScreen from './src/screens/PinSetupScreen';
import PinLockScreen from './src/screens/PinLockScreen';

import {
  hasPIN,
  resetAllFinancialData,
} from './src/database/pinService';

import BudgetScreen from './src/screens/BudgetScreen';
import OpeningBalanceScreen from './src/screens/OpeningBalanceScreen';
import AnalyticsScreen from './src/screens/AnalyticsScreen';
import CalendarScreen from './src/screens/CalendarScreen';
import TransactionsScreen from './src/screens/TransactionsScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import BackupScreen from './src/screens/BackupScreen';

import {hasOpeningBalance} from './src/database/settingsService';
import {formatDate} from './src/utils/formatDate';
import {getRecentTransactions} from './src/database/transactionService';
import {getBalanceSummary} from './src/database/balanceService';
import {initializeDatabase} from './src/database/database';

import {
  getActiveBudget,
  getActiveBudgetExpenses,
} from './src/database/budgetService';

import {Transaction, TransactionType} from './src/types/transaction';
import {COLORS} from './src/constants/theme';

// Animated transaction row
const AnimatedTransactionRow = ({
  item,
  index,
}: {
  item: Transaction;
  index: number;
}) => {
  const rowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(rowAnim, {
      toValue: 1,
      duration: 350,
      delay: index * 80,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [rowAnim, index]);

  const getCategoryEmoji = () => {
    switch (item.category) {
      case 'Food':
        return '🍔';
      case 'Travel':
        return '🚕';
      case 'Shopping':
        return '🛍️';
      case 'Bills':
        return '📄';
      case 'Education':
        return '📚';
      case 'Health':
        return '❤️';
      default:
        return '💰';
    }
  };

  return (
    <Animated.View
      style={[
        styles.transactionRow,
        {
          opacity: rowAnim,
          transform: [
            {
              translateY: rowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [15, 0],
              }),
            },
          ],
        },
      ]}>
      <View
        style={[
          styles.transactionIcon,
          {
            backgroundColor:
              item.type === 'expense' ? '#FFF0E8' : '#E5F8F1',
          },
        ]}>
        <Text style={styles.transactionEmoji}>
          {getCategoryEmoji()}
        </Text>
      </View>

      <View style={styles.transactionDetails}>
        <Text style={styles.transactionName}>{item.title}</Text>

        <Text style={styles.transactionDate}>
          {formatDate(item.date)}
        </Text>
      </View>

      <Text
        style={[
          styles.transactionAmount,
          {
            color:
              item.type === 'expense' ? COLORS.red : COLORS.green,
          },
        ]}>
        {item.type === 'expense' ? '- ' : '+ '}
        ₹ {item.amount.toLocaleString('en-IN')}
      </Text>
    </Animated.View>
  );
};

function App() {
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [initialTransactionType, setInitialTransactionType] =
  useState<TransactionType>('expense');
  const [showBudgetScreen, setShowBudgetScreen] = useState(false);
  const [showTransactionsScreen, setShowTransactionsScreen] = useState(false);
  const [showAnalyticsScreen, setShowAnalyticsScreen] = useState(false);
  const [showCalendarScreen, setShowCalendarScreen] = useState(false);
  const [showBackupScreen, setShowBackupScreen] = useState(false);
  const [showChangePinScreen, setShowChangePinScreen] = useState(false);
  const [setupComplete, setSetupComplete] = useState<boolean | null>(null);

  const [balance, setBalance] = useState({
    openingBalance: 0,
    totalIncome: 0,
    totalExpense: 0,
    availableBalance: 0,
  });

  const [pinStatus, setPinStatus] = useState<
    'loading' | 'setup' | 'locked' | 'unlocked'
  >('loading');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);
  const [budgetPeriod, setBudgetPeriod] = useState('');

  // Displayed animated balance values
  const [displayedBalance, setDisplayedBalance] = useState(0);
  const [displayedIncome, setDisplayedIncome] = useState(0);
  const [displayedExpense, setDisplayedExpense] = useState(0);

  // Dashboard entrance animation values
  const headerAnim = useRef(new Animated.Value(0)).current;
  const balanceAnim = useRef(new Animated.Value(0)).current;
  const budgetAnim = useRef(new Animated.Value(0)).current;
  const actionsAnim = useRef(new Animated.Value(0)).current;
  const transactionsAnim = useRef(new Animated.Value(0)).current;

  // Balance count-up animation values
  const balanceCountAnim = useRef(new Animated.Value(0)).current;
  const incomeCountAnim = useRef(new Animated.Value(0)).current;
  const expenseCountAnim = useRef(new Animated.Value(0)).current;

  // Budget progress animation
  const budgetProgressAnim = useRef(new Animated.Value(0)).current;

  // Quick action button animations
  const expenseButtonAnim = useRef(new Animated.Value(1)).current;
  const incomeButtonAnim = useRef(new Animated.Value(1)).current;
  const historyButtonAnim = useRef(new Animated.Value(1)).current;

  // Dashboard entrance animation
  useEffect(() => {
    if (pinStatus !== 'unlocked' || setupComplete !== true) {
      return;
    }

    const animations = [
      headerAnim,
      balanceAnim,
      budgetAnim,
      actionsAnim,
      transactionsAnim,
    ];

    animations.forEach(anim => anim.setValue(0));

    const animationSequence = Animated.stagger(
      120,
      animations.map(anim =>
        Animated.timing(anim, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }),
      ),
    );

    animationSequence.start();

    return () => {
      animationSequence.stop();
    };
  }, [
    pinStatus,
    setupComplete,
    headerAnim,
    balanceAnim,
    budgetAnim,
    actionsAnim,
    transactionsAnim,
  ]);

  // Reusable entrance animation style
  const getEntranceStyle = (animation: Animated.Value) => ({
    opacity: animation,
    transform: [
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [25, 0],
        }),
      },
    ],
  });

  // Balance count-up listeners
  useEffect(() => {
    const balanceListener = balanceCountAnim.addListener(({value}) => {
      setDisplayedBalance(Math.round(value));
    });

    const incomeListener = incomeCountAnim.addListener(({value}) => {
      setDisplayedIncome(Math.round(value));
    });

    const expenseListener = expenseCountAnim.addListener(({value}) => {
      setDisplayedExpense(Math.round(value));
    });

    return () => {
      balanceCountAnim.removeListener(balanceListener);
      incomeCountAnim.removeListener(incomeListener);
      expenseCountAnim.removeListener(expenseListener);
    };
  }, [
    balanceCountAnim,
    incomeCountAnim,
    expenseCountAnim,
  ]);

  // Animate balance, income and expense values
  useEffect(() => {
    if (pinStatus !== 'unlocked' || setupComplete !== true) {
      return;
    }

    const animations = [
      Animated.timing(balanceCountAnim, {
        toValue: balance.availableBalance,
        duration: 1200,
        useNativeDriver: false,
      }),

      Animated.timing(incomeCountAnim, {
        toValue: balance.totalIncome,
        duration: 1200,
        useNativeDriver: false,
      }),

      Animated.timing(expenseCountAnim, {
        toValue: balance.totalExpense,
        duration: 1200,
        useNativeDriver: false,
      }),
    ];

    const sequence = Animated.parallel(animations);

    sequence.start();

    return () => {
      sequence.stop();
    };
  }, [
    balance.availableBalance,
    balance.totalIncome,
    balance.totalExpense,
    pinStatus,
    setupComplete,
    balanceCountAnim,
    incomeCountAnim,
    expenseCountAnim,
  ]);

  // Animate budget progress bar
  const budgetPercentage =
    monthlyBudget > 0
      ? Math.min((monthlyExpenses / monthlyBudget) * 100, 100)
      : 0;

  useEffect(() => {
    if (pinStatus !== 'unlocked' || setupComplete !== true) {
      return;
    }

    budgetProgressAnim.setValue(0);

    const animation = Animated.timing(budgetProgressAnim, {
      toValue: budgetPercentage,
      duration: 1000,
      useNativeDriver: false,
    });

    animation.start();

    return () => {
      animation.stop();
    };
  }, [
    budgetPercentage,
    pinStatus,
    setupComplete,
    budgetProgressAnim,
  ]);

  // Animated budget width
  const animatedBudgetWidth = budgetProgressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
    extrapolate: 'clamp',
  });

  // Quick action press animation
  const animateButton = (
    animation: Animated.Value,
    pressed: boolean,
  ) => {
    Animated.spring(animation, {
      toValue: pressed ? 0.94 : 1,
      useNativeDriver: true,
      speed: 25,
      bounciness: 5,
    }).start();
  };

  const refreshBalance = async () => {
    try {
      const summary = await getBalanceSummary();
      setBalance(summary);
    } catch (error) {
      console.error('Balance refresh failed:', error);
    }
  };

  const refreshTransactions = async () => {
    try {
      const data = await getRecentTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Transaction loading failed:', error);
    }
  };

  // Refresh custom budget information
  const refreshBudget = async () => {
    try {
      const budget = await getActiveBudget();

      if (!budget) {
        setMonthlyBudget(0);
        setMonthlyExpenses(0);
        setBudgetPeriod('');
        return;
      }

      const expenses = await getActiveBudgetExpenses();

      const formatPeriodDate = (dateString: string) => {
        const [year, month, day] = dateString.split('-').map(Number);

        return new Date(year, month - 1, day).toLocaleDateString(
          'en-IN',
          {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          },
        );
      };

      setMonthlyBudget(budget.amount);
      setMonthlyExpenses(expenses);

      setBudgetPeriod(
        `${formatPeriodDate(budget.startDate)} - ${formatPeriodDate(
          budget.endDate,
        )}`,
      );
    } catch (error) {
      console.error('Budget loading failed:', error);
    }
  };

  // Reset all app data when user forgets PIN
  const handleForgotPIN = async () => {
    try {
      await resetAllFinancialData();

      setBalance({
        openingBalance: 0,
        totalIncome: 0,
        totalExpense: 0,
        availableBalance: 0,
      });

      setTransactions([]);
      setMonthlyBudget(0);
      setMonthlyExpenses(0);
      setBudgetPeriod('');

      setSetupComplete(false);
      setShowAddTransaction(false);
      setShowBudgetScreen(false);
      setShowTransactionsScreen(false);
      setShowAnalyticsScreen(false);
      setShowCalendarScreen(false);
      setShowBackupScreen(false);
      setShowChangePinScreen(false);

      setPinStatus('setup');
    } catch (error) {
      console.error('App reset failed:', error);

      Alert.alert(
        'Reset Failed',
        'Unable to reset Spendly. Please try again.',
      );
    }
  };

  // Initialize database and check PIN
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await initializeDatabase();

        const isSetupComplete = await hasOpeningBalance();
        const existingPIN = await hasPIN();

        setSetupComplete(isSetupComplete);

        if (isSetupComplete) {
          await refreshBalance();
          await refreshTransactions();
          await refreshBudget();
        }

        setPinStatus(existingPIN ? 'locked' : 'setup');
      } catch (error) {
        console.error('Dashboard loading failed:', error);
      }
    };

    loadDashboard();
  }, []);

  // Lock app when it moves to background
  useEffect(() => {
    if (pinStatus !== 'unlocked') {
      return;
    }

    const subscription = AppState.addEventListener(
      'change',
      nextAppState => {
        if (nextAppState !== 'active') {
          setPinStatus('locked');
        }
      },
    );

    return () => subscription.remove();
  }, [pinStatus]);

  // PIN loading screen
  if (pinStatus === 'loading') {
    return (
      <SafeAreaView
        style={styles.safeArea}
        edges={['top', 'left', 'right']}>
        <Text style={{textAlign: 'center', marginTop: 50}}>
          Loading Spendly...
        </Text>
      </SafeAreaView>
    );
  }

  // First-time PIN setup
  if (pinStatus === 'setup') {
    return (
      <PinSetupScreen
        onComplete={() => setPinStatus('unlocked')}
      />
    );
  }

  // PIN lock screen
  if (pinStatus === 'locked') {
    return (
      <PinLockScreen
        onUnlock={async () => {
          await refreshBalance();
          await refreshTransactions();
          await refreshBudget();

          setPinStatus('unlocked');
        }}
        onForgotPIN={handleForgotPIN}
      />
    );
  }

  if (showChangePinScreen) {
    return (
      <ChangePinScreen
        onClose={() => setShowChangePinScreen(false)}
      />
    );
  }

  if (showBackupScreen) {
    return (
      <BackupScreen
        onClose={async () => {
          setShowBackupScreen(false);
          await refreshBalance();
          await refreshTransactions();
          await refreshBudget();
        }}
        onChangePin={() => {
          setShowBackupScreen(false);
          setShowChangePinScreen(true);
        }}
        onOpenCalendar={() => {
          setShowBackupScreen(false);
          setShowCalendarScreen(true);
        }}
      />
    );
  }

  if (showAnalyticsScreen) {
    return (
      <AnalyticsScreen
        onClose={() => setShowAnalyticsScreen(false)}
      />
    );
  }

  if (showCalendarScreen) {
    return (
      <CalendarScreen
        onClose={() => setShowCalendarScreen(false)}
      />
    );
  }

  if (showTransactionsScreen) {
    return (
      <TransactionsScreen
        onClose={() => setShowTransactionsScreen(false)}
      />
    );
  }

  if (showBudgetScreen) {
    return (
      <BudgetScreen
        onClose={() => setShowBudgetScreen(false)}
        onSaved={async () => {
          await refreshBudget();
        }}
      />
    );
  }

  if (showAddTransaction) {
  return (
    <AddTransactionScreen
      initialType={initialTransactionType}
      onClose={() => setShowAddTransaction(false)}
      onSaved={async () => {
        await refreshBalance();
        await refreshTransactions();
        await refreshBudget();
        setShowAddTransaction(false);
      }}
    />
  );
}

  if (setupComplete === null) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <Text style={{textAlign: 'center', marginTop: 50}}>
          Loading Spendly...
        </Text>
      </SafeAreaView>
    );
  }

  if (!setupComplete) {
    return (
      <OpeningBalanceScreen
        onComplete={async () => {
          await refreshBalance();
          await refreshTransactions();
          await refreshBudget();
          setSetupComplete(true);
        }}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}>

          {/* Header */}
          <Animated.View
            style={[styles.header, getEntranceStyle(headerAnim)]}>
            <View>
              <Text style={styles.greeting}>Good Morning 👋</Text>
              <Text style={styles.userName}>Welcome to Spendly</Text>
            </View>

            <TouchableOpacity style={styles.profile}>
              <Text style={styles.profileText}>A</Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Balance Card */}
          <Animated.View
            style={[
              styles.balanceCard,
              getEntranceStyle(balanceAnim),
            ]}>
            <Text style={styles.balanceLabel}>Available Balance</Text>

            <Text style={styles.balanceAmount}>
              ₹ {displayedBalance.toLocaleString('en-IN')}
            </Text>

            <View style={styles.balanceDivider} />

            <View style={styles.balanceStats}>
              <View>
                <Text style={styles.statLabel}>↑ Total Income</Text>

                <Text style={styles.incomeAmount}>
                  ₹ {displayedIncome.toLocaleString('en-IN')}
                </Text>
              </View>

              <View>
                <Text style={styles.statLabel}>↓ Total Expense</Text>

                <Text style={styles.expenseAmount}>
                  ₹ {displayedExpense.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Custom Budget Section */}
          <Animated.View style={getEntranceStyle(budgetAnim)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Budget</Text>

              <TouchableOpacity
                onPress={() => setShowBudgetScreen(true)}>
                <Text style={styles.seeAll}>View Details →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.budgetCard}>
              {budgetPeriod !== '' && (
                <Text
                  style={{
                    color: COLORS.muted,
                    fontSize: 11,
                    marginBottom: 15,
                    fontWeight: '600',
                  }}>
                  {budgetPeriod}
                </Text>
              )}

              <View style={styles.budgetTop}>
                <View>
                  <Text style={styles.budgetLabel}>You've spent</Text>

                  <Text style={styles.budgetAmount}>
                    ₹ {monthlyExpenses.toLocaleString('en-IN')}
                  </Text>
                </View>

                <View style={styles.budgetBadge}>
                  <Text style={styles.budgetBadgeText}>
                    {monthlyBudget > 0
                      ? `${((monthlyExpenses / monthlyBudget) * 100).toFixed(1)}%`
                      : '0%'}
                  </Text>
                </View>
              </View>

              <View style={styles.progressBackground}>
                <Animated.View
                  style={[
                    styles.progressFill,
                    {
                      width: animatedBudgetWidth,
                    },
                  ]}
                />
              </View>

              <View style={styles.budgetBottom}>
                <Text style={styles.budgetSmall}>
                  {monthlyBudget > monthlyExpenses
                    ? `₹ ${(monthlyBudget - monthlyExpenses).toLocaleString('en-IN')} remaining`
                    : monthlyBudget > 0
                      ? `₹ ${(monthlyExpenses - monthlyBudget).toLocaleString('en-IN')} overspent`
                      : 'No budget set'}
                </Text>

                <Text style={styles.budgetSmall}>
                  Budget: ₹ {monthlyBudget.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </Animated.View>

          {/* Quick Actions */}
          <Animated.View style={getEntranceStyle(actionsAnim)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Quick Actions</Text>
            </View>

            <View style={styles.actionsContainer}>
              {/* Add Expense */}
              <Animated.View
                style={{
                  transform: [{scale: expenseButtonAnim}],
                }}>
                <TouchableOpacity
                  style={styles.actionCard}
                  activeOpacity={0.9}
                  onPressIn={() => animateButton(expenseButtonAnim, true)}
                  onPressOut={() => animateButton(expenseButtonAnim, false)}
                  onPress={() => {
  setInitialTransactionType('expense');
  setShowAddTransaction(true);
}}>

                  <View
                    style={[
                      styles.actionIcon,
                      {backgroundColor: '#EEEAFE'},
                    ]}>
                    <Text style={styles.actionEmoji}>＋</Text>
                  </View>

                  <Text style={styles.actionText}>Add Expense</Text>
                </TouchableOpacity>
              </Animated.View>

              {/* Add Income */}
              <Animated.View
                style={{
                  transform: [{scale: incomeButtonAnim}],
                }}>
                <TouchableOpacity
                  style={styles.actionCard}
                  activeOpacity={0.9}
                  onPressIn={() => animateButton(incomeButtonAnim, true)}
                  onPressOut={() => animateButton(incomeButtonAnim, false)}
                  onPress={() => {
  setInitialTransactionType('income');
  setShowAddTransaction(true);
}}>
                  <View
                    style={[
                      styles.actionIcon,
                      {backgroundColor: '#E5F8F1'},
                    ]}>
                    <Text style={styles.actionEmoji}>↗</Text>
                  </View>

                  <Text style={styles.actionText}>Add Income</Text>
                </TouchableOpacity>
              </Animated.View>

              {/* History */}
              <Animated.View
                style={{
                  transform: [{scale: historyButtonAnim}],
                }}>
                <TouchableOpacity
                  style={styles.actionCard}
                  activeOpacity={0.9}
                  onPressIn={() => animateButton(historyButtonAnim, true)}
                  onPressOut={() => animateButton(historyButtonAnim, false)}
                  onPress={() => setShowTransactionsScreen(true)}>
                  <View
                    style={[
                      styles.actionIcon,
                      {backgroundColor: '#FFF0E8'},
                    ]}>
                    <Text style={styles.actionEmoji}>◷</Text>
                  </View>

                  <Text style={styles.actionText}>History</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </Animated.View>

          {/* Recent Transactions */}
          <Animated.View style={getEntranceStyle(transactionsAnim)}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>

              <TouchableOpacity
                onPress={() => setShowTransactionsScreen(true)}>
                <Text style={styles.seeAll}>See All →</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.transactionCard}>
              {transactions.length === 0 && (
                <View
                  style={{
                    paddingVertical: 25,
                    alignItems: 'center',
                  }}>
                  <Text style={{fontSize: 30}}>💸</Text>

                  <Text
                    style={{
                      color: COLORS.muted,
                      fontSize: 13,
                      marginTop: 8,
                    }}>
                    No transactions yet
                  </Text>

                  <Text
                    style={{
                      color: COLORS.muted,
                      fontSize: 11,
                      marginTop: 4,
                    }}>
                    Your transactions will appear here.
                  </Text>
                </View>
              )}

              {transactions.map((item, index) => (
                <AnimatedTransactionRow
                  key={item.id}
                  item={item}
                  index={index}
                />
              ))}
            </View>
          </Animated.View>
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          {[
            ['⌂', 'Home'],
            ['↕', 'Transactions'],
            ['◤', 'Budget'],
            ['◷', 'Calendar'],
            ['◔', 'Analytics'],
            ['•••', 'More'],
          ].map(([icon, label], index) => (
            <TouchableOpacity
              key={label}
              style={styles.navItem}
              onPress={() => {
                if (label === 'Analytics') {
                  setShowAnalyticsScreen(true);
                } else if (label === 'Transactions') {
                  setShowTransactionsScreen(true);
                } else if (label === 'Budget') {
                  setShowBudgetScreen(true);
                } else if (label === 'Calendar') {
                  setShowCalendarScreen(true);
                } else if (label === 'More') {
                  setShowBackupScreen(true);
                }
              }}>
              <Text
                style={[
                  styles.navIcon,
                  {
                    color: index === 0 ? COLORS.primary : COLORS.muted,
                  },
                ]}>
                {icon}
              </Text>

              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[
                  styles.navLabel,
                  {
                    color: index === 0 ? COLORS.primary : COLORS.muted,
                  },
                ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  container: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 25,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  greeting: {
    fontSize: 14,
    color: COLORS.muted,
  },

  userName: {
    fontSize: 21,
    fontWeight: '700',
    color: COLORS.navy,
    marginTop: 4,
  },

  profile: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: '#DDD9FF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.primary,
  },

  balanceCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 24,
    padding: 22,
    marginBottom: 28,
    elevation: 5,
  },

  balanceLabel: {
    color: '#E4E3FF',
    fontSize: 14,
  },

  balanceAmount: {
    color: COLORS.white,
    fontSize: 32,
    fontWeight: '800',
    marginTop: 10,
  },

  balanceDivider: {
    height: 1,
    backgroundColor: '#A5A2EF',
    marginVertical: 20,
  },

  balanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  statLabel: {
    color: '#E4E3FF',
    fontSize: 12,
    marginBottom: 7,
  },

  incomeAmount: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },

  expenseAmount: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    marginTop: 4,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.navy,
  },

  seeAll: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },

  budgetCard: {
    backgroundColor: COLORS.white,
    padding: 19,
    borderRadius: 20,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  budgetTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  budgetLabel: {
    color: COLORS.muted,
    fontSize: 13,
  },

  budgetAmount: {
    color: COLORS.navy,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 5,
  },

  budgetBadge: {
    backgroundColor: '#EDEBFF',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
  },

  budgetBadgeText: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  progressBackground: {
    height: 9,
    backgroundColor: '#ECEBFA',
    borderRadius: 10,
    marginTop: 20,
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
  },

  budgetBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },

  budgetSmall: {
    color: COLORS.muted,
    fontSize: 11,
  },

  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 28,
  },

  actionCard: {
    width: 105,
    backgroundColor: COLORS.white,
    paddingVertical: 15,
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  actionIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 9,
  },

  actionEmoji: {
    fontSize: 24,
    color: COLORS.primary,
    fontWeight: '700',
  },

  actionText: {
    color: COLORS.navy,
    fontSize: 11,
    fontWeight: '600',
  },

  transactionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  transactionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F0F8',
  },

  transactionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  transactionEmoji: {
    fontSize: 20,
  },

  transactionDetails: {
    flex: 1,
    marginLeft: 12,
  },

  transactionName: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '700',
  },

  transactionDate: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  transactionAmount: {
    fontSize: 13,
    fontWeight: '700',
  },

  bottomNav: {
    height: 68,
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },

  navIcon: {
    fontSize: 21,
    fontWeight: '700',
  },

  navLabel: {
    fontSize: 9,
    marginTop: 4,
    fontWeight: '600',
  },
});

export default App;
