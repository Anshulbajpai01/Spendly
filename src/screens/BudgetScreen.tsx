import React, {useEffect, useState} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import DateTimePicker from '@react-native-community/datetimepicker';
import {SafeAreaView} from 'react-native-safe-area-context';

import {formatCurrency} from '../utils/currency';
import {COLORS} from '../constants/theme';

import {
  setCustomBudget,
  getActiveBudget,
} from '../database/budgetService';

interface BudgetScreenProps {
  onClose: () => void;
  onSaved: () => void;
}

const formatDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const parseDate = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number);

  return new Date(year, month - 1, day);
};

const displayDate = (date: Date): string => {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

function BudgetScreen({onClose, onSaved}: BudgetScreenProps) {
  const [amount, setAmount] = useState('');

  const [startDate, setStartDate] = useState(new Date());

  const [endDate, setEndDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date;
  });

  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadBudget = async () => {
      try {
        const budget = await getActiveBudget();

        if (budget) {
          const savedStartDate = parseDate(budget.startDate);
          const savedEndDate = parseDate(budget.endDate);

          setAmount(String(budget.amount));
          setStartDate(savedStartDate);
          setEndDate(savedEndDate);
        }
      } catch (error) {
        console.error('Failed to load budget:', error);
      }
    };

    loadBudget();
  }, []);

  const duration =
    Math.round(
      (Date.UTC(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate(),
      ) -
        Date.UTC(
          startDate.getFullYear(),
          startDate.getMonth(),
          startDate.getDate(),
        )) /
        (1000 * 60 * 60 * 24),
    ) + 1;

  const handleStartDateChange = (event: any, selectedDate?: Date) => {
    setShowStartPicker(false);

    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    setStartDate(selectedDate);

    if (formatDate(selectedDate) > formatDate(endDate)) {
      setEndDate(selectedDate);
    }
  };

  const handleEndDateChange = (event: any, selectedDate?: Date) => {
    setShowEndPicker(false);

    if (event.type === 'dismissed' || !selectedDate) {
      return;
    }

    setEndDate(selectedDate);
  };

  const handleSave = async () => {
    const budgetAmount = Number(amount);

    if (
      !amount.trim() ||
      !Number.isFinite(budgetAmount) ||
      budgetAmount <= 0
    ) {
      Alert.alert(
        'Invalid Amount',
        'Please enter a valid budget amount.',
      );
      return;
    }

    if (formatDate(endDate) < formatDate(startDate)) {
      Alert.alert(
        'Invalid Date',
        'End date cannot be earlier than start date.',
      );
      return;
    }

    try {
      setSaving(true);

      await setCustomBudget(
        budgetAmount,
        formatDate(startDate),
        formatDate(endDate),
      );

      Alert.alert(
        'Budget Updated 🎉',
        `Your budget of ${formatCurrency(Number(budgetAmount))} has been saved for ${duration} days.`,
        [
          {
            text: 'Done',
            onPress: () => {
              onSaved();
              onClose();
            },
          },
        ],
      );
    } catch (error) {
      Alert.alert('Error', 'Unable to save budget.');
      console.error('Budget save failed:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}>

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}>

          <TouchableOpacity
            onPress={onClose}
            style={styles.backContainer}>

            <Text style={styles.backButton}>←</Text>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Text style={styles.headerIcon}>◈</Text>
            </View>

            <Text style={styles.title}>Custom Budget</Text>

            <Text style={styles.subtitle}>
              Choose your spending limit and decide how long
              your budget should last.
            </Text>
          </View>

          <View style={styles.monthCard}>
            <Text style={styles.monthLabel}>YOUR BUDGET PERIOD</Text>

            <View style={styles.dateRow}>
              <View style={styles.dateColumn}>
                <Text style={styles.dateHeading}>START DATE</Text>

                <Text style={styles.dateValue}>
                  {displayDate(startDate)}
                </Text>
              </View>

              <Text style={styles.dateArrow}>→</Text>

              <View style={styles.dateColumn}>
                <Text style={styles.dateHeading}>END DATE</Text>

                <Text style={styles.dateValue}>
                  {displayDate(endDate)}
                </Text>
              </View>
            </View>

            <View style={styles.durationBadge}>
              <Text style={styles.durationText}>
                ◷ {duration} days duration
              </Text>
            </View>

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowStartPicker(true)}
              disabled={saving}>

              <Text style={styles.dateButtonText}>
                ▦ Choose Start Date
              </Text>
            </TouchableOpacity>

            {showStartPicker && (
              <DateTimePicker
                value={startDate}
                mode="date"
                display="calendar"
                onChange={handleStartDateChange}
              />
            )}

            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowEndPicker(true)}
              disabled={saving}>

              <Text style={styles.dateButtonText}>
                ▦ Choose End Date
              </Text>
            </TouchableOpacity>

            {showEndPicker && (
              <DateTimePicker
                value={endDate}
                mode="date"
                display="calendar"
                minimumDate={startDate}
                onChange={handleEndDateChange}
              />
            )}
          </View>

          <View style={styles.formCard}>
            <Text style={styles.cardTitle}>
              Set spending limit
            </Text>

            <Text style={styles.cardSubtitle}>
              How much do you plan to spend during this period?
            </Text>

            <Text style={styles.inputLabel}>
              TOTAL BUDGET AMOUNT
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.currency}>₹</Text>

              <TextInput
                style={styles.input}
                placeholder="0"
                placeholderTextColor={COLORS.muted}
                keyboardType="decimal-pad"
                value={amount}
                onChangeText={setAmount}
                editable={!saving}
                maxLength={12}
              />
            </View>

            <Text style={styles.helperText}>
              This budget applies to all expense categories.
            </Text>

            <TouchableOpacity
              style={[
                styles.saveButton,
                saving && styles.disabledButton,
              ]}
              onPress={handleSave}
              disabled={saving}
              activeOpacity={0.8}>

              <Text style={styles.saveButtonText}>
                {saving ? 'Saving Budget...' : 'Save Custom Budget'}
              </Text>

              {!saving && (
                <Text style={styles.buttonArrow}>→</Text>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <Text style={styles.infoIcon}>✦</Text>
            </View>

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>
                Smart Spending Tip
              </Text>

              <Text style={styles.infoText}>
                Your expenses will be tracked between your
                selected start and end dates.
              </Text>
            </View>
          </View>

          <Text style={styles.footer}>
            Your money. Your control. 💙
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  keyboardContainer: {
    flex: 1,
  },

  content: {
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 35,
  },

  backContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  backButton: {
    fontSize: 25,
    color: COLORS.primary,
    fontWeight: '600',
  },

  backText: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },

  header: {
    alignItems: 'center',
    marginBottom: 25,
  },

  iconContainer: {
    width: 65,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#E9E6FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },

  headerIcon: {
    fontSize: 35,
    color: COLORS.primary,
  },

  title: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.navy,
  },

  subtitle: {
    fontSize: 13,
    color: COLORS.muted,
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 9,
  },

  monthCard: {
    backgroundColor: COLORS.white,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 18,
  },

  monthLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
    letterSpacing: 1,
    marginBottom: 18,
  },

  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  dateColumn: {
    flex: 1,
  },

  dateHeading: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '700',
    marginBottom: 7,
  },

  dateValue: {
    fontSize: 13,
    color: COLORS.navy,
    fontWeight: '700',
  },

  dateArrow: {
    fontSize: 20,
    color: COLORS.primary,
    marginHorizontal: 10,
  },

  durationBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EEEAFE',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 18,
  },

  durationText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
  },

  dateButton: {
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderRadius: 13,
    padding: 14,
    alignItems: 'center',
    marginTop: 17,
  },

  dateButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },

  formCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    elevation: 2,
  },

  cardTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.navy,
  },

  cardSubtitle: {
    fontSize: 12,
    color: COLORS.muted,
    marginTop: 7,
    marginBottom: 25,
  },

  inputLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
    letterSpacing: 0.8,
    marginBottom: 10,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 15,
  },

  currency: {
    fontSize: 25,
    color: COLORS.primary,
    fontWeight: '700',
  },

  input: {
    flex: 1,
    paddingVertical: 16,
    paddingHorizontal: 12,
    fontSize: 23,
    fontWeight: '700',
    color: COLORS.navy,
  },

  helperText: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 10,
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: 17,
    paddingHorizontal: 18,
    borderRadius: 15,
    marginTop: 27,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveButtonText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },

  buttonArrow: {
    color: COLORS.white,
    fontSize: 20,
    marginLeft: 10,
  },

  infoCard: {
    backgroundColor: '#EEEAFE',
    borderRadius: 18,
    padding: 16,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  infoIconContainer: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },

  infoIcon: {
    fontSize: 18,
    color: COLORS.primary,
  },

  infoContent: {
    flex: 1,
    marginLeft: 12,
  },

  infoTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.navy,
  },

  infoText: {
    fontSize: 11,
    color: COLORS.muted,
    lineHeight: 18,
    marginTop: 5,
  },

  footer: {
    textAlign: 'center',
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 25,
  },
});

export default BudgetScreen;