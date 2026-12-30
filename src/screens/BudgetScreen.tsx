import React, {useEffect, useState} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';

import {COLORS} from '../constants/theme';
import {
  setBudget,
  getMonthlyBudgets,
} from '../database/budgetService';
import {TransactionCategory} from '../types/transaction';

interface BudgetScreenProps {
  onClose: () => void;
  onSaved: () => void;
}

const categories: TransactionCategory[] = [
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Education',
  'Health',
  'Other',
];

function BudgetScreen({onClose, onSaved}: BudgetScreenProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<TransactionCategory>('Food');

  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedBudgets, setSavedBudgets] = useState<
  {category: string; amount: number}[]
>([]);
useEffect(() => {
  const loadBudgets = async () => {
    try {
      const today = new Date();

      const currentMonth = `${today.getFullYear()}-${String(
        today.getMonth() + 1,
      ).padStart(2, '0')}`;

      const budgets = await getMonthlyBudgets(currentMonth);

      setSavedBudgets(budgets);
    } catch (error) {
      console.error('Failed to load budgets:', error);
    }
  };

  loadBudgets();
}, []);

  const handleSave = async () => {
    const budgetAmount = Number(amount);

    if (!amount.trim() || !Number.isFinite(budgetAmount) || budgetAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid budget amount.');
      return;
    }

    try {
      setSaving(true);

      const today = new Date();

      const currentMonth = `${today.getFullYear()}-${String(
        today.getMonth() + 1,
      ).padStart(2, '0')}`;

      await setBudget(selectedCategory, budgetAmount, currentMonth);

      Alert.alert('Success', 'Category budget saved successfully!', [
        {
          text: 'OK',
          onPress: () => {
            onSaved();
            onClose();
          },
        },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Unable to save budget.');
      console.error('Budget save failed:', error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={onClose}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Set Your Budget</Text>

        <Text style={styles.subtitle}>
          Manage your monthly spending category-wise.
        </Text>

        <Text style={styles.label}>Select Category</Text>

        <View style={styles.categoryContainer}>
          {categories.map(category => (
  <TouchableOpacity
    key={category}
    style={[
      styles.categoryButton,
      selectedCategory === category &&
        styles.selectedCategoryButton,
    ]}
    onPress={() => {
      setSelectedCategory(category);

      const existingBudget = savedBudgets.find(
        item => item.category === category,
      );

      setAmount(
        existingBudget ? String(existingBudget.amount) : '',
      );
    }}>
    <Text
      style={[
        styles.categoryText,
        selectedCategory === category &&
          styles.selectedCategoryText,
      ]}>
      {category}
    </Text>
  </TouchableOpacity>
))}
        </View>

        <Text style={styles.label}>Monthly Budget Amount</Text>

        <View style={styles.inputContainer}>
          <Text style={styles.currency}>₹</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter amount"
            placeholderTextColor={COLORS.muted}
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
          />
        </View>

        <TouchableOpacity
          style={[styles.saveButton, saving && {opacity: 0.6}]}
          onPress={handleSave}
          disabled={saving}>
          <Text style={styles.saveButtonText}>
            {saving ? 'Saving...' : 'Save Budget'}
          </Text>
        </TouchableOpacity>
        {savedBudgets.length > 0 && (
  <View style={{marginTop: 30}}>
    <Text style={styles.label}>Your Monthly Budgets</Text>

    {savedBudgets.map(item => (
      <View
        key={item.category}
        style={{
          backgroundColor: COLORS.white,
          padding: 16,
          borderRadius: 14,
          marginBottom: 10,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <Text style={styles.categoryText}>
          {item.category}
        </Text>

        <Text style={{color: COLORS.primary, fontWeight: 'bold'}}>
          ₹{item.amount}
        </Text>
      </View>
    ))}
  </View>
)}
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
  },
  backButton: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 25,
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: COLORS.navy,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    marginTop: 8,
    marginBottom: 30,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.navy,
    marginBottom: 12,
    marginTop: 18,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryButton: {
    paddingVertical: 12,
    paddingHorizontal: 17,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectedCategoryButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  categoryText: {
    color: COLORS.navy,
    fontSize: 13,
    fontWeight: '500',
  },
  selectedCategoryText: {
    color: COLORS.white,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
  },
  currency: {
    fontSize: 22,
    color: COLORS.navy,
    fontWeight: '600',
  },
  input: {
    flex: 1,
    padding: 15,
    fontSize: 17,
    color: COLORS.navy,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 17,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 35,
  },
  saveButtonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default BudgetScreen;