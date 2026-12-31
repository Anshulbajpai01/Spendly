import React, {useEffect, useState} from 'react';
import {
  addSavingsGoal,
  getSavingsGoals,
  deleteSavingsGoal,
  updateSavingsGoal,
} from '../database/savingsGoalService';
import {

  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {COLORS} from '../constants/theme';
import {formatCurrency} from '../utils/currency';

interface SavingsGoalsScreenProps {
  onClose: () => void;
}

function SavingsGoalsScreen({onClose}: SavingsGoalsScreenProps) {
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [savedAmount, setSavedAmount] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState('');
const [newSavedAmount, setNewSavedAmount] = useState('');
  const [goals, setGoals] = useState<
  {
    id: string;
    name: string;
    targetAmount: number;
    savedAmount: number;
    createdAt: string;
  }[]
>([]);
const loadGoals = async () => {
  try {
    const data = await getSavingsGoals();
    setGoals(data);
  } catch (error) {
    console.error('Error loading savings goals:', error);
  }
};
const handleUpdateSavings = async () => {
  const amount = Number(newSavedAmount);

  const goal = goals.find(item => item.id === selectedGoalId);

  if (!goal) {
    Alert.alert('Error', 'Please select a goal.');
    return;
  }

  if (goal.savedAmount === goal.targetAmount) {
  Alert.alert('Goal Completed', 'This savings goal is already completed.');
  return;
}

  if (
    newSavedAmount.trim() === '' ||
    !Number.isFinite(amount) ||
    amount < 0 ||
    amount > goal.targetAmount
  ) {
    Alert.alert('Error', 'Enter a valid savings amount.');
    return;
  }

  try {
    await updateSavingsGoal(selectedGoalId, amount);
    await loadGoals();

    setSelectedGoalId('');
    setNewSavedAmount('');

    Alert.alert('Success', 'Savings updated successfully!');
  } catch (error) {
    Alert.alert('Error', 'Unable to update savings.');
    console.error(error);
  }
};
  const handleAddGoal = async () => {
  const target = Number(targetAmount);
  const saved = Number(savedAmount || 0);

  if (!goalName.trim()) {
    Alert.alert('Error', 'Please enter goal name.');
    return;
  }

  if (
  !targetAmount.trim() ||
  !Number.isFinite(target) ||
  target <= 0
) {
  Alert.alert('Error', 'Enter a valid target amount.');
  return;
}

  if (
  !Number.isFinite(saved) ||
  saved < 0 ||
  saved > target
) {
  Alert.alert('Error', 'Enter a valid saved amount.');
  return;
}

  try {
    await addSavingsGoal(goalName, target, saved);
    await loadGoals();
    Alert.alert('Success', 'Savings goal added successfully!');

    setGoalName('');
    setTargetAmount('');
    setSavedAmount('');
  } catch (error) {
    Alert.alert('Error', 'Unable to save savings goal.');
    console.error(error);
  }
};
useEffect(() => {
  loadGoals();
}, []);

  return (
    <SafeAreaView
  style={{flex: 1, backgroundColor: COLORS.background}}
  edges={['top', 'left', 'right']}>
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
<View style={{marginTop: 30}}>
  <Text style={{fontSize: 20, fontWeight: 'bold', color: COLORS.navy}}>
    Your Savings Goals
  </Text>

  <View style={{marginTop: 20, gap: 12}}>
  <Text style={{fontSize: 16, fontWeight: 'bold', color: COLORS.navy}}>
    Update Saved Amount
  </Text>

  <View style={{gap: 10}}>
  {goals.map(goal => (
    <TouchableOpacity
      key={goal.id}
      onPress={() => setSelectedGoalId(goal.id)}
      style={{
        backgroundColor:
          selectedGoalId === goal.id
            ? COLORS.lightPurple
            : COLORS.white,
        borderWidth: 1,
        borderColor:
          selectedGoalId === goal.id
            ? COLORS.primary
            : COLORS.border,
        padding: 14,
        borderRadius: 12,
      }}>
      <Text style={{color: COLORS.navy, fontWeight: 'bold'}}>
        {goal.name}
      </Text>
      <Text style={{color: COLORS.muted, marginTop: 4}}>
        {formatCurrency(goal.savedAmount)} / {formatCurrency(goal.targetAmount)}
      </Text>
    </TouchableOpacity>
  ))}
</View>

  <TextInput
    placeholder="Enter updated saved amount"
    value={newSavedAmount}
    onChangeText={setNewSavedAmount}
    keyboardType="numeric"
    style={styles.input}
  />

  <TouchableOpacity
    onPress={handleUpdateSavings}
    style={{
      backgroundColor: COLORS.green,
      padding: 15,
      borderRadius: 14,
      alignItems: 'center',
    }}>
    <Text style={{color: COLORS.white, fontWeight: 'bold'}}>
      Update Savings
    </Text>
  </TouchableOpacity>
</View>

  {goals.length === 0 ? (
    <Text style={{color: COLORS.muted, marginTop: 12}}>
      No savings goals yet.
    </Text>
  ) : (
    goals.map(goal => {
      const progress = Math.min(
        (goal.savedAmount / goal.targetAmount) * 100,
        100,
      );

      return (
        <View
          key={goal.id}
          style={{
            backgroundColor: COLORS.white,
            padding: 18,
            borderRadius: 16,
            marginTop: 15,
          }}>
          <Text style={{fontSize: 17, fontWeight: 'bold', color: COLORS.navy}}>
            {goal.name}
          </Text>

          <Text style={{color: COLORS.muted, marginTop: 8}}>
            {formatCurrency(goal.savedAmount)} / {formatCurrency(goal.targetAmount)}
          </Text>

          <Text style={{color: COLORS.primary, marginTop: 8}}>
            {progress.toFixed(0)}% completed
          </Text>
          <TouchableOpacity
  onPress={() => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteSavingsGoal(goal.id);
            await loadGoals();
          },
        },
      ],
    );
  }}
  style={{
    backgroundColor: COLORS.lightPink,
    padding: 12,
    borderRadius: 10,
    marginTop: 15,
    alignItems: 'center',
  }}>
  <Text style={{color: COLORS.red, fontWeight: 'bold'}}>
    Delete Goal
  </Text>
</TouchableOpacity>

          <View
            style={{
              height: 8,
              backgroundColor: COLORS.border,
              borderRadius: 10,
              marginTop: 10,
            }}>
            <View
              style={{
                width: `${progress}%`,
                height: 8,
                backgroundColor: COLORS.primary,
                borderRadius: 10,
              }}
            />
          </View>
        </View>
      );
    })
  )}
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
