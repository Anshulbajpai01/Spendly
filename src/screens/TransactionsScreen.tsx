import React, {useEffect, useState} from 'react';


import {

  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {COLORS} from '../constants/theme';
import {
  getTransactions,
  deleteTransaction,
} from '../database/transactionService';

import {Transaction} from '../types/transaction';
import {formatDate} from '../utils/formatDate';
import {formatCurrency} from '../utils/currency';
interface TransactionsScreenProps {
  onClose: () => void;
}

function TransactionsScreen({onClose}: TransactionsScreenProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  const loadTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, []);
  const handleDelete = (id: string) => {
  Alert.alert(
    'Delete Transaction',
    'Are you sure you want to delete this transaction?',
    [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTransaction(id);
            await loadTransactions();
          } catch (error) {
            Alert.alert('Error', 'Unable to delete transaction.');
            console.error(error);
          }
        },
      },
    ],
  );
};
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

        <Text
          style={{
            fontSize: 27,
            fontWeight: 'bold',
            color: COLORS.navy,
            marginTop: 20,
          }}>
          Transactions
        </Text>

        {loading ? (
          <Text>Loading transactions...</Text>
        ) : (
          <View style={{marginTop: 25}}>
  <Text
    style={{
      fontSize: 15,
      color: COLORS.muted,
      marginBottom: 15,
    }}>
    Total Transactions: {transactions.length}
  </Text>

  {transactions.length === 0 ? (
    <Text style={{color: COLORS.muted, textAlign: 'center', marginTop: 30}}>
      No transactions found.
    </Text>
  ) : (
    transactions.map(item => (
      <View
        key={item.id}
        style={{
          backgroundColor: COLORS.white,
          padding: 16,
          borderRadius: 15,
          marginBottom: 12,
        }}>
        <Text style={{fontSize: 16, fontWeight: 'bold', color: COLORS.navy}}>
          {item.title}
        </Text>

        <Text style={{color: COLORS.muted, marginTop: 5}}>
          {item.category} • {formatDate(item.date)}
        </Text>

        <Text
          style={{
            fontSize: 17,
            fontWeight: 'bold',
            color: item.type === 'income' ? COLORS.green : COLORS.red,
            marginTop: 10,
          }}>
          {item.type === 'income' ? '+' : '-'}
          {formatCurrency(item.amount)}
        </Text>

        <TouchableOpacity
          onPress={() => handleDelete(item.id)}
          style={{marginTop: 12}}>
          <Text style={{color: COLORS.red, fontWeight: '600'}}>
            Delete Transaction
          </Text>
        </TouchableOpacity>
      </View>
    ))
  )}
</View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default TransactionsScreen;
