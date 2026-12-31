import React, {useEffect, useState} from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

import {SafeAreaView} from 'react-native-safe-area-context';

import {COLORS} from '../constants/theme';

import {getBalanceSummary} from '../database/balanceService';

import {getTransactions} from '../database/transactionService';

import {Transaction} from '../types/transaction';

import {formatCurrency} from '../utils/currency';

interface AnalyticsScreenProps {
  onClose: () => void;
}

function AnalyticsScreen({onClose}: AnalyticsScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [categoryExpenses, setCategoryExpenses] = useState<
  {category: string; amount: number}[]
>([]);

  const loadAnalytics = async () => {
    try {
      const data = await getTransactions();
      const balance = await getBalanceSummary();

      setTransactions(data);
      setTotalIncome(balance.totalIncome);
      setTotalExpense(balance.totalExpense);
      const expensesByCategory = data
  .filter(item => item.type === 'expense')
  .reduce((result, item) => {
    const existing = result.find(
      entry => entry.category === item.category,
    );

    if (existing) {
      existing.amount += item.amount;
    } else {
      result.push({
        category: item.category,
        amount: item.amount,
      });
    }

    return result;
  }, [] as {category: string; amount: number}[]);

setCategoryExpenses(expensesByCategory);
    } catch (error) {
      console.error('Analytics loading failed:', error);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);
    return (
    <SafeAreaView
  style={{flex: 1, backgroundColor: COLORS.background}}
  edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={{padding: 22}}>
        <TouchableOpacity onPress={onClose}>
          <Text style={{color: COLORS.primary, fontSize: 16}}>
            ← Back
          </Text>
        </TouchableOpacity>

        <Text style={{fontSize: 27, fontWeight: 'bold', color: COLORS.navy, marginTop: 20}}>
          Analytics
        </Text>
        <View style={{marginTop: 25, gap: 15}}>

  {/* Total Income */}
  <View style={{
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 18,
  }}>
    <Text style={{color: COLORS.muted, fontSize: 14}}>
      Total Income
    </Text>

    <Text style={{
      color: COLORS.green,
      fontSize: 25,
      fontWeight: 'bold',
      marginTop: 8,
    }}>
      {formatCurrency(totalIncome)}
    </Text>
  </View>

  {/* Total Expense */}
  <View style={{
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 18,
  }}>
    <Text style={{color: COLORS.muted, fontSize: 14}}>
      Total Expenses
    </Text>

    <Text style={{
      color: COLORS.red,
      fontSize: 25,
      fontWeight: 'bold',
      marginTop: 8,
    }}>
      {formatCurrency(totalExpense)}
    </Text>
  </View>
  {/* Net Savings */}
<View
  style={{
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 18,
  }}>
  <Text style={{color: COLORS.muted, fontSize: 14}}>
    Net Savings
  </Text>

  <Text
    style={{
      color:
        totalIncome - totalExpense >= 0
          ? COLORS.green
          : COLORS.red,
      fontSize: 25,
      fontWeight: 'bold',
      marginTop: 8,
    }}>
    {formatCurrency(totalIncome - totalExpense)}
  </Text>
</View>
{/* Category Breakdown */}
<View
  style={{
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 18,
  }}>
  <Text
    style={{
      fontSize: 18,
      fontWeight: 'bold',
      color: COLORS.navy,
      marginBottom: 18,
    }}>
    Category-wise Expenses
  </Text>

  {categoryExpenses.length === 0 ? (
    <Text style={{color: COLORS.muted}}>
      No expense data available.
    </Text>
  ) : (
    categoryExpenses.map(item => (
      <View key={item.category} style={{marginBottom: 16}}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}>
          <Text style={{color: COLORS.navy}}>
            {item.category}
          </Text>

          <Text style={{color: COLORS.red, fontWeight: 'bold'}}>
            {formatCurrency(item.amount)}
          </Text>
        </View>

        <View
          style={{
            height: 7,
            backgroundColor: COLORS.border,
            borderRadius: 10,
            marginTop: 8,
          }}>
          <View
            style={{
              height: 7,
              width: `${totalExpense > 0 ? (item.amount / totalExpense) * 100 : 0}%`,
              backgroundColor: COLORS.primary,
              borderRadius: 10,
            }}
          />
        </View>
      </View>
    ))
  )}
</View>

</View>
      </ScrollView>
    </SafeAreaView>
  );
}

export default AnalyticsScreen;