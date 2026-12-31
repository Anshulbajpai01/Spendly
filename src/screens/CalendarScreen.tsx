import React, {useState, useEffect} from 'react';

import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {COLORS} from '../constants/theme';
import {getTransactions} from '../database/transactionService';
import {Transaction} from '../types/transaction';
import {formatCurrency} from '../utils/currency';

interface CalendarScreenProps {
  onClose: () => void;
}

function CalendarScreen({onClose}: CalendarScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  // Load Transactions
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        const data = await getTransactions();
        setTransactions(data);
      } catch (error) {
        console.error('Error loading transactions:', error);
      }
    };

    loadTransactions();
  }, []);

  // Get Month and Year
  const getMonthYear = () => {
    return currentDate.toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });
  };

  // Previous Month
  const goToPreviousMonth = () => {
    setCurrentDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1,
      ),
    );
    setSelectedDay(null);
  };

  // Next Month
  const goToNextMonth = () => {
    setCurrentDate(
      new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        1,
      ),
    );
    setSelectedDay(null);
  };

  // Total Days in Current Month
  const getDaysInMonth = () => {
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0,
    ).getDate();
  };

  // First Weekday of Month
  const getFirstDayOfMonth = () => {
    return new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1,
    ).getDay();
  };

  // Get Transactions for a Particular Day
  const getTransactionsForDay = (day: number) => {
    return transactions.filter(transaction => {
      const transactionDate = new Date(transaction.date);

      return (
        transactionDate.getDate() === day &&
        transactionDate.getMonth() === currentDate.getMonth() &&
        transactionDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  // Transactions for Selected Date
  const getSelectedDateTransactions = () => {
    if (selectedDay === null) {
      return [];
    }

    return getTransactionsForDay(selectedDay);
  };

  const selectedDateTransactions = getSelectedDateTransactions();

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Back Button */}
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.back}>← Back</Text>
        </TouchableOpacity>

        {/* Heading */}
        <Text style={styles.title}>Calendar</Text>

        <Text style={styles.subtitle}>
          Track your daily spending
        </Text>

        {/* Month Navigation */}
        <View style={styles.monthNavigation}>
          <TouchableOpacity onPress={goToPreviousMonth}>
            <Text style={styles.navArrow}>‹</Text>
          </TouchableOpacity>

          <Text style={styles.monthTitle}>
            {getMonthYear()}
          </Text>

          <TouchableOpacity onPress={goToNextMonth}>
            <Text style={styles.navArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Week Days */}
        <View style={styles.weekDays}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <Text key={day} style={styles.weekDayText}>
              {day}
            </Text>
          ))}
        </View>

        {/* Calendar Grid */}
        <View style={styles.calendarGrid}>
          {Array.from({length: getFirstDayOfMonth()}).map((_, index) => (
            <View
              key={`empty-${index}`}
              style={styles.calendarDay}
            />
          ))}

          {Array.from({length: getDaysInMonth()}).map((_, index) => {
            const day = index + 1;

            const hasTransactions =
              getTransactionsForDay(day).length > 0;

            return (
              <TouchableOpacity
                key={day}
                style={[
                  styles.calendarDay,
                  selectedDay === day && styles.selectedDay,
                ]}
                onPress={() => setSelectedDay(day)}>

                <Text
                  style={[
                    styles.calendarDayText,
                    selectedDay === day && styles.selectedDayText,
                  ]}>
                  {day}
                </Text>

                {/* Red Dot for Transactions */}
                <View style={styles.dayIndicatorContainer}>
                  {hasTransactions && (
                    <View style={styles.transactionDot} />
                  )}
                </View>

              </TouchableOpacity>
            );
          })}
        </View>

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.transactionDot} />
          <Text style={styles.legendText}>
            Transaction recorded
          </Text>
        </View>

        {/* Selected Date Transactions */}
        <View style={styles.transactionsSection}>
          <Text style={styles.sectionTitle}>
            Selected Date Transactions
          </Text>

          {selectedDay === null ? (
            <Text style={styles.emptyText}>
              Select a date to view transactions.
            </Text>
          ) : selectedDateTransactions.length === 0 ? (
            <Text style={styles.emptyText}>
              No transactions on this date.
            </Text>
          ) : (
            selectedDateTransactions.map(item => (
              <View key={item.id} style={styles.transactionCard}>
                <View>
                  <Text style={styles.transactionTitle}>
                    {item.title}
                  </Text>

                  <Text style={styles.transactionCategory}>
                    {item.category}
                  </Text>
                </View>

                <Text
                  style={[
                    styles.transactionAmount,
                    {
                      color:
                        item.type === 'income'
                          ? COLORS.green
                          : COLORS.red,
                    },
                  ]}>
                  {item.type === 'income' ? '+' : '-'}
                  {formatCurrency(item.amount)}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 22,
    paddingBottom: 40,
  },

  back: {
    color: COLORS.primary,
    fontSize: 16,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: COLORS.navy,
    marginTop: 20,
  },

  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 6,
  },

  monthNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 15,
    borderRadius: 15,
    marginTop: 25,
  },

  navArrow: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.primary,
  },

  monthTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.navy,
  },

  weekDays: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 20,
    marginBottom: 10,
  },

  weekDayText: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 'bold',
    color: COLORS.muted,
  },

  calendarGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 12,
  },

  calendarDay: {
    width: '14.28%',
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },

  calendarDayText: {
    fontSize: 15,
    color: COLORS.navy,
    fontWeight: '500',
  },

  dayIndicatorContainer: {
    height: 7,
    marginTop: 3,
    justifyContent: 'center',
    alignItems: 'center',
  },

  transactionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.red,
  },

  selectedDay: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
  },

  selectedDayText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },

  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    gap: 8,
  },

  legendText: {
    fontSize: 12,
    color: COLORS.muted,
  },

  transactionsSection: {
    marginTop: 25,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.navy,
    marginBottom: 12,
  },

  emptyText: {
    color: COLORS.muted,
    marginTop: 12,
    fontSize: 14,
  },

  transactionCard: {
    backgroundColor: COLORS.white,
    padding: 16,
    borderRadius: 14,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  transactionTitle: {
    color: COLORS.navy,
    fontSize: 15,
    fontWeight: 'bold',
  },

  transactionCategory: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },

  transactionAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default CalendarScreen;