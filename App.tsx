import React, {useEffect, useState} from 'react';

import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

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
  getMonthlyExpenses,
  getTotalMonthlyBudget,
} from './src/database/budgetService';

import {Transaction} from './src/types/transaction';
import {COLORS} from './src/constants/theme';

function App() {
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showBudgetScreen, setShowBudgetScreen] = useState(false);
  const [showTransactionsScreen, setShowTransactionsScreen] = useState(false);
  const [showAnalyticsScreen, setShowAnalyticsScreen] = useState(false);
  const [showCalendarScreen, setShowCalendarScreen] = useState(false);
  const [showBackupScreen, setShowBackupScreen] = useState(false);

  const [setupComplete, setSetupComplete] = useState<boolean | null>(null);

  const [balance, setBalance] = useState({
    openingBalance: 0,
    totalIncome: 0,
    totalExpense: 0,
    availableBalance: 0,
  });

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyBudget, setMonthlyBudget] = useState(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState(0);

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

  const refreshBudget = async () => {
    try {
      const today = new Date();

      const currentMonth = `${today.getFullYear()}-${String(
        today.getMonth() + 1,
      ).padStart(2, '0')}`;

      const budget = await getTotalMonthlyBudget(currentMonth);
      const expenses = await getMonthlyExpenses(currentMonth);

      setMonthlyBudget(budget);
      setMonthlyExpenses(expenses);
    } catch (error) {
      console.error('Budget loading failed:', error);
    }
  };

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        await initializeDatabase();

        const isSetupComplete = await hasOpeningBalance();

        setSetupComplete(isSetupComplete);

        if (isSetupComplete) {
          await refreshBalance();
          await refreshTransactions();
          await refreshBudget();
        }
      } catch (error) {
        console.error('Dashboard loading failed:', error);
      }
    };

    loadDashboard();
  }, []);

  if (showBackupScreen) {
  return (
    <BackupScreen
      onClose={async () => {
        setShowBackupScreen(false);

        await refreshBalance();
        await refreshTransactions();
        await refreshBudget();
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

          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Good Morning 👋</Text>
              <Text style={styles.userName}>Welcome to Spendly</Text>
            </View>

            <TouchableOpacity style={styles.profile}>
              <Text style={styles.profileText}>A</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Balance</Text>

            <Text style={styles.balanceAmount}>
              ₹ {balance.availableBalance.toLocaleString('en-IN')}
            </Text>

            <View style={styles.balanceDivider} />

            <View style={styles.balanceStats}>
              <View>
                <Text style={styles.statLabel}>↑ Total Income</Text>
                <Text style={styles.incomeAmount}>
                  ₹ {balance.totalIncome.toLocaleString('en-IN')}
                </Text>
              </View>

              <View>
                <Text style={styles.statLabel}>↓ Total Expense</Text>
                <Text style={styles.expenseAmount}>
                  ₹ {balance.totalExpense.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Monthly Budget</Text>

            <TouchableOpacity
              onPress={() => setShowBudgetScreen(true)}>
              <Text style={styles.seeAll}>View Details →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.budgetCard}>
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
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${
                      monthlyBudget > 0
                        ? Math.min(
                            (monthlyExpenses / monthlyBudget) * 100,
                            100,
                          )
                        : 0
                    }%`,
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

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setShowAddTransaction(true)}>
              <View style={[styles.actionIcon, {backgroundColor: '#EEEAFE'}]}>
                <Text style={styles.actionEmoji}>＋</Text>
              </View>
              <Text style={styles.actionText}>Add Expense</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setShowAddTransaction(true)}>
              <View style={[styles.actionIcon, {backgroundColor: '#E5F8F1'}]}>
                <Text style={styles.actionEmoji}>↗</Text>
              </View>
              <Text style={styles.actionText}>Add Income</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => setShowTransactionsScreen(true)}>
              <View style={[styles.actionIcon, {backgroundColor: '#FFF0E8'}]}>
                <Text style={styles.actionEmoji}>◷</Text>
              </View>
              <Text style={styles.actionText}>History</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>

            <TouchableOpacity
              onPress={() => setShowTransactionsScreen(true)}>
              <Text style={styles.seeAll}>See All →</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.transactionCard}>
            {transactions.length === 0 && (
              <View style={{paddingVertical: 25, alignItems: 'center'}}>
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

            {transactions.map(item => (
              <View key={item.id} style={styles.transactionRow}>
                <View
                  style={[
                    styles.transactionIcon,
                    {
                      backgroundColor:
                        item.type === 'expense' ? '#FFF0E8' : '#E5F8F1',
                    },
                  ]}>
                  <Text style={styles.transactionEmoji}>
                    {item.category === 'Food'
                      ? '🍔'
                      : item.category === 'Travel'
                        ? '🚕'
                        : item.category === 'Shopping'
                          ? '🛍️'
                          : item.category === 'Bills'
                            ? '📄'
                            : item.category === 'Education'
                              ? '📚'
                              : item.category === 'Health'
                                ? '❤️'
                                : '💰'}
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
              </View>
            ))}
          </View>
        </ScrollView>

        <View style={styles.bottomNav}>
          {[
            ['⌂', 'Home'],
            ['↕', 'Transactions'],
            ['▤', 'Budget'],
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
    paddingTop: 15,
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
    width: '30.5%',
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
    width: '31%',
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
    fontSize: 10,
    marginTop: 4,
    fontWeight: '600',
  },
});

export default App;