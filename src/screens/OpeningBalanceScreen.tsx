import React, {useState} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';

import {COLORS} from '../constants/theme';
import {setOpeningBalance} from '../database/settingsService';

interface Props {
  onComplete: () => void;
}

const OpeningBalanceScreen = ({onComplete}: Props) => {
  const [amount, setAmount] = useState('');
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    const balance = Number(amount);

    if (amount.trim() === '' || !Number.isFinite(balance) || balance < 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid opening balance.');
      return;
    }

    try {
      setSaving(true);

      await setOpeningBalance(balance);

      onComplete();
    } catch (error) {
      Alert.alert('Error', 'Unable to save opening balance.');
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>Spendly</Text>

        <Text style={styles.heading}>Let's set up your balance</Text>

        <Text style={styles.subtitle}>
          Enter the amount you currently have. This will be your starting
          balance.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Opening Balance</Text>

          <View style={styles.inputContainer}>
            <Text style={styles.currency}>₹</Text>

            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={COLORS.muted}
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
          </View>

          <Text style={styles.note}>
            You can start with ₹0 if you prefer.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          disabled={saving}>
          <Text style={styles.buttonText}>
            {saving ? 'Saving...' : 'Continue →'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
  },
  logo: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 35,
  },
  heading: {
    fontSize: 25,
    fontWeight: '800',
    color: COLORS.navy,
  },
  subtitle: {
    fontSize: 14,
    color: COLORS.muted,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 30,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 22,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.navy,
    marginBottom: 15,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
  },
  currency: {
    fontSize: 27,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 27,
    fontWeight: '700',
    color: COLORS.navy,
  },
  note: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 15,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 25,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
});

export default OpeningBalanceScreen;