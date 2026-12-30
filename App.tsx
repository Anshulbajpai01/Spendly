import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

const COLORS = {
  background: '#F2F1FF',
  primary: '#7774E8',
  navy: '#25264B',
  muted: '#9292AC',
  white: '#FFFFFF',
  green: '#36B99A',
  red: '#F07891',
  border: '#E9E7FA',
};

const transactions = [
  {
    icon: '🍔',
    name: 'Food & Dining',
    date: 'Today, 12:30 PM',
    amount: '- ₹450',
    color: '#FFF0E8',
    expense: true,
  },
  {
    icon: '💰',
    name: 'Monthly Salary',
    date: 'Today, 09:00 AM',
    amount: '+ ₹25,000',
    color: '#E5F8F1',
    expense: false,
  },
  {
    icon: '🚕',
    name: 'Transportation',
    date: 'Yesterday',
    amount: '- ₹180',
    color: '#EEEAFE',
    expense: true,
  },
];

function App() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar
        backgroundColor={COLORS.background}
        barStyle="dark-content"
      />

      <View style={styles.container}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Good Morning 👋</Text>
              <Text style={styles.userName}>Welcome to Spendly</Text>
            </View>

            <TouchableOpacity style={styles.profile}>
              <Text style={styles.profileText}>A</Text>
            </TouchableOpacity>
          </View>

          {/* Balance Card */}
          <View style={styles.balanceCard}>
            <Text style={styles.balanceLabel}>Available Balance</Text>

            <Text style={styles.balanceAmount}>₹ 45,850.00</Text>

            <View style={styles.balanceDivider} />

            <View style={styles.balanceStats}>
              <View>
                <Text style={styles.statLabel}>↑ Total Income</Text>
                <Text style={styles.incomeAmount}>₹ 55,000</Text>
              </View>

              <View>
                <Text style={styles.statLabel}>↓ Total Expense</Text>
                <Text style={styles.expenseAmount}>₹ 9,150</Text>
              </View>
            </View>
          </View>

          {/* Budget */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Monthly Budget</Text>
            <Text style={styles.seeAll}>View Details →</Text>
          </View>

          <View style={styles.budgetCard}>
            <View style={styles.budgetTop}>
              <View>
                <Text style={styles.budgetLabel}>You've spent</Text>
                <Text style={styles.budgetAmount}>₹ 9,150</Text>
              </View>

              <View style={styles.budgetBadge}>
                <Text style={styles.budgetBadgeText}>30.5%</Text>
              </View>
            </View>

            <View style={styles.progressBackground}>
              <View style={styles.progressFill} />
            </View>

            <View style={styles.budgetBottom}>
              <Text style={styles.budgetSmall}>₹ 20,850 remaining</Text>
              <Text style={styles.budgetSmall}>Budget: ₹ 30,000</Text>
            </View>
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Quick Actions</Text>
          </View>

          <View style={styles.actionsContainer}>
            <TouchableOpacity style={styles.actionCard}>
              <View style={[styles.actionIcon, {backgroundColor: '#EEEAFE'}]}>
                <Text style={styles.actionEmoji}>＋</Text>
              </View>
              <Text style={styles.actionText}>Add Expense</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <View style={[styles.actionIcon, {backgroundColor: '#E5F8F1'}]}>
                <Text style={styles.actionEmoji}>↗</Text>
              </View>
              <Text style={styles.actionText}>Add Income</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <View style={[styles.actionIcon, {backgroundColor: '#FFF0E8'}]}>
                <Text style={styles.actionEmoji}>◷</Text>
              </View>
              <Text style={styles.actionText}>History</Text>
            </TouchableOpacity>
          </View>

          {/* Recent Transactions */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Text style={styles.seeAll}>See All →</Text>
          </View>

          <View style={styles.transactionCard}>
            {transactions.map((item, index) => (
              <View key={index} style={styles.transactionRow}>
                <View
                  style={[
                    styles.transactionIcon,
                    {backgroundColor: item.color},
                  ]}
                >
                  <Text style={styles.transactionEmoji}>{item.icon}</Text>
                </View>

                <View style={styles.transactionDetails}>
                  <Text style={styles.transactionName}>{item.name}</Text>
                  <Text style={styles.transactionDate}>{item.date}</Text>
                </View>

                <Text
                  style={[
                    styles.transactionAmount,
                    {color: item.expense ? COLORS.red : COLORS.green},
                  ]}
                >
                  {item.amount}
                </Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* Bottom Navigation */}
        <View style={styles.bottomNav}>
          {[
            ['⌂', 'Home'],
            ['↕', 'Transactions'],
            ['▤', 'Budget'],
            ['◔', 'Analytics'],
            ['•••', 'More'],
          ].map(([icon, label], index) => (
            <TouchableOpacity key={label} style={styles.navItem}>
              <Text
                style={[
                  styles.navIcon,
                  {color: index === 0 ? COLORS.primary : COLORS.muted},
                ]}
              >
                {icon}
              </Text>

              <Text
                style={[
                  styles.navLabel,
                  {color: index === 0 ? COLORS.primary : COLORS.muted},
                ]}
              >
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