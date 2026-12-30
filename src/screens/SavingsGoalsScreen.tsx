import React, {useState} from 'react';
import {addSavingsGoal} from '../database/savingsGoalService';
import {getSavingsGoals} from '../database/savingsGoalService';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';

import {COLORS} from '../constants/theme';
import {formatCurrency} from '../utils/currency';

interface SavingsGoalsScreenProps {
  onClose: () => void;
}

function SavingsGoalsScreen({onClose}: SavingsGoalsScreenProps) {
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const handleAddGoal = async () => {
  const target = Number(targetAmount);
  const saved = Number(savedAmount || 0);

  if (!goalName.trim()) {
    Alert.alert('Error', 'Please enter goal name.');
    return;
  }

  if (!targetAmount || target <= 0) {
    Alert.alert('Error', 'Enter a valid target amount.');
    return;
  }

  if (saved < 0 || saved > target) {
    Alert.alert('Error', 'Saved amount cannot exceed target amount.');
    return;
  }

  try {
    await addSavingsGoal(goalName, target, saved);

    Alert.alert('Success', 'Savings goal added successfully!');

    setGoalName('');
    setTargetAmount('');
    setSavedAmount('');
  } catch (error) {
    Alert.alert('Error', 'Unable to save savings goal.');
    console.error(error);
  }
};

  return (
    <SafeAreaView style={{flex: 1, backgroundColor: COLORS.background}}>
      <ScrollView contentContainerStyle={{padding: 22}}>
        <TouchableOpacity onPress={onClose}>
          <Text style={{color: COLORS.primary, fontSize: 16}}>← Back</Text>
        </TouchableOpacity>

        <Text style={{fontSize: 27, fontWeight: 'bold', color: COLORS.navy, marginTop: 20}}>
          Savings Goals
        </Text>
        <View style={{marginTop: 25, gap: 15}}>
  <Text style={{fontSize: 16, color: COLORS.navy}}>
    Goal Name
  </Text>

  <TextInput
    placeholder="e.g. Buy a new laptop"
    value={goalName}
    onChangeText={setGoalName}
    style={styles.input}
  />

  <Text style={{fontSize: 16, color: COLORS.navy}}>
    Target Amount (₹)
  </Text>

  <TextInput
    placeholder="Enter target amount"
    value={targetAmount}
    onChangeText={setTargetAmount}
    keyboardType="numeric"
    style={styles.input}
  />

  <Text style={{fontSize: 16, color: COLORS.navy}}>
    Already Saved (₹)
  </Text>

  <TextInput
    placeholder="Enter saved amount"
    value={savedAmount}
    onChangeText={setSavedAmount}
    keyboardType="numeric"
    style={styles.input}
  />
  <TouchableOpacity
  onPress={handleAddGoal}
  style={{
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 10,
  }}>
  <Text style={{color: COLORS.white, fontSize: 16, fontWeight: 'bold'}}>
    Create Savings Goal
  </Text>
</TouchableOpacity>
</View>
      </ScrollView>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  input: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    color: COLORS.navy,
  },
});
export default SavingsGoalsScreen;