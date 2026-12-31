import React, {useState} from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {COLORS} from '../constants/theme';
import {
  Transaction,
  TransactionCategory,
  TransactionType,
} from '../types/transaction';
import {
  addTransaction,
  updateTransaction,
} from '../database/transactionService';
import {validateTransaction} from '../utils/validation';

interface Props {
  onClose: () => void;
  onSaved: () => void;
  initialType: TransactionType;
  transaction?: Transaction;
}

const categories: Record<TransactionType, TransactionCategory[]> = {
  expense: [
    'Food',
    'Travel',
    'Shopping',
    'Bills',
    'Education',
    'Health',
    'Other',
  ],
  income: ['Salary', 'Tuition', 'Gift', 'Other'],
};

function AddTransactionScreen({
  onClose,
  onSaved,
  initialType,
  transaction: existing,
}: Props) {
  const [type, setType] = useState<TransactionType>(
    existing?.type ?? initialType,
  );
  const [title, setTitle] = useState(existing?.title ?? '');
  const [amount, setAmount] = useState(
    existing ? String(existing.amount) : '',
  );
  const [category, setCategory] = useState<TransactionCategory>(
    existing?.category ?? categories[initialType][0],
  );
  const [note, setNote] = useState(existing?.note ?? '');

  const changeType = (next: TransactionType) => {
    setType(next);
    if (!categories[next].includes(category)) {
      setCategory(categories[next][0]);
    }
  };

  // Keep an older entry's category selectable while editing it.
  const options =
    existing?.type === type && !categories[type].includes(existing.category)
      ? [...categories[type], existing.category]
      : categories[type];
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const numericAmount = Number(amount);

    const transaction: Transaction = {
      id: existing?.id ?? Date.now().toString(),
      title: title.trim(),
      amount: numericAmount,
      type,
      category,
      date: existing?.date ?? new Date().toISOString(),
      note: note.trim(),
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    };

    const error = validateTransaction(transaction);

    if (error) {
      Alert.alert('Invalid Transaction', error);
      return;
    }

    try {
      setSaving(true);
      await (existing ? updateTransaction : addTransaction)(transaction);
      Alert.alert('Success', 'Transaction saved successfully!');
      onSaved();
    } catch {
      Alert.alert('Error', 'Could not save transaction.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView
      style={styles.container}
      edges={['top', 'left', 'right']}>

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>

        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.back}>← Back</Text>
          </TouchableOpacity>

          <Text style={styles.heading}>
            {existing ? 'Edit Transaction' : 'Add Transaction'}
          </Text>

          <View style={{width: 45}} />
        </View>

        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[
              styles.typeButton,
              type === 'expense' && styles.activeExpense,
            ]}
            onPress={() => changeType('expense')}>
            <Text style={styles.typeText}>Expense</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.typeButton,
              type === 'income' && styles.activeIncome,
            ]}
            onPress={() => changeType('income')}>
            <Text style={styles.typeText}>Income</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Transaction Title</Text>

        <TextInput
          style={styles.input}
          placeholder={
            type === 'income' ? 'e.g. Monthly salary' : 'e.g. Grocery shopping'
          }
          placeholderTextColor={COLORS.muted}
          value={title}
          onChangeText={setTitle}
        />

        <Text style={styles.label}>Amount (₹)</Text>

        <TextInput
          style={styles.amountInput}
          placeholder="0.00"
          placeholderTextColor={COLORS.muted}
          keyboardType="decimal-pad"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.label}>Category</Text>

        <View style={styles.categories}>
          {options.map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.categoryButton,
                category === item && styles.selectedCategory,
              ]}
              onPress={() => setCategory(item)}>
              <Text
                style={[
                  styles.categoryText,
                  category === item && styles.selectedCategoryText,
                ]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Note (Optional)</Text>

        <TextInput
          style={[styles.input, styles.noteInput]}
          placeholder="Add a note..."
          placeholderTextColor={COLORS.muted}
          value={note}
          onChangeText={setNote}
          multiline
        />

        <TouchableOpacity
          style={[styles.saveButton, saving && styles.disabledButton]}
          onPress={handleSave}
          disabled={saving}>
          <Text style={styles.saveText}>
            {saving ? 'Saving...' : 'Save Transaction'}
          </Text>
        </TouchableOpacity>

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
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },

  back: {
    color: COLORS.primary,
    fontWeight: '600',
  },

  heading: {
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.navy,
  },

  typeContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 15,
    padding: 5,
    marginBottom: 25,
  },

  typeButton: {
    flex: 1,
    padding: 14,
    alignItems: 'center',
    borderRadius: 12,
  },

  activeExpense: {
    backgroundColor: COLORS.red,
  },

  activeIncome: {
    backgroundColor: COLORS.green,
  },

  typeText: {
    color: COLORS.navy,
    fontWeight: '700',
  },

  label: {
    color: COLORS.navy,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 9,
    marginTop: 16,
  },

  input: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 15,
    color: COLORS.navy,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  amountInput: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 17,
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.navy,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  categoryButton: {
    paddingHorizontal: 15,
    paddingVertical: 11,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  selectedCategory: {
    backgroundColor: COLORS.lightPurple,
    borderColor: COLORS.primary,
  },

  categoryText: {
    color: COLORS.muted,
    fontWeight: '500',
  },

  selectedCategoryText: {
    color: COLORS.primary,
    fontWeight: '700',
  },

  noteInput: {
    minHeight: 85,
    textAlignVertical: 'top',
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 30,
  },

  disabledButton: {
    opacity: 0.6,
  },

  saveText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default AddTransactionScreen;