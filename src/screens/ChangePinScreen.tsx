import React, {useState} from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';

import {COLORS} from '../constants/theme';
import {verifyPIN, savePIN} from '../database/pinService';

interface Props {
  onClose: () => void;
}

const ChangePinScreen = ({onClose}: Props) => {
  const [currentPIN, setCurrentPIN] = useState('');
  const [newPIN, setNewPIN] = useState('');
  const [confirmPIN, setConfirmPIN] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChangePIN = async () => {
    if (!/^\d{6}$/.test(currentPIN)) {
      Alert.alert('Invalid PIN', 'Enter your current 6-digit PIN.');
      return;
    }

    if (!/^\d{6}$/.test(newPIN)) {
      Alert.alert('Invalid PIN', 'New PIN must contain 6 digits.');
      return;
    }

    if (newPIN !== confirmPIN) {
      Alert.alert('PIN Mismatch', 'New PINs do not match.');
      return;
    }

    if (currentPIN === newPIN) {
      Alert.alert('Same PIN', 'Choose a different PIN.');
      return;
    }

    try {
      setSaving(true);

      const isValid = await verifyPIN(currentPIN);

      if (!isValid) {
        Alert.alert('Incorrect PIN', 'Your current PIN is incorrect.');
        return;
      }

      await savePIN(newPIN);

      Alert.alert('Success', 'Your PIN has been changed successfully.', [
        {
          text: 'OK',
          onPress: onClose,
        },
      ]);
    } catch (error) {
      console.error('PIN change failed:', error);
      Alert.alert('Error', 'Unable to change your PIN. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>Spendly</Text>

        <Text style={styles.heading}>Change PIN</Text>

        <Text style={styles.subtitle}>
          Update your security PIN to protect your financial information.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Current PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter current PIN"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            value={currentPIN}
            onChangeText={setCurrentPIN}
          />

          <View style={styles.divider} />

          <Text style={styles.label}>New PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter new PIN"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            value={newPIN}
            onChangeText={setNewPIN}
          />

          <View style={styles.divider} />

          <Text style={styles.label}>Confirm New PIN</Text>
          <TextInput
            style={styles.input}
            placeholder="Re-enter new PIN"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            value={confirmPIN}
            onChangeText={setConfirmPIN}
          />
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleChangePIN}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Update PIN →</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={onClose}
          disabled={saving}>
          <Text style={styles.cancelText}>Cancel</Text>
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
    marginBottom: 30,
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
    marginBottom: 25,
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
    marginBottom: 8,
  },
  input: {
    fontSize: 18,
    color: COLORS.navy,
    paddingVertical: 10,
    letterSpacing: 5,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 14,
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
  cancelButton: {
    alignItems: 'center',
    padding: 15,
    marginTop: 5,
  },
  cancelText: {
    color: COLORS.muted,
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ChangePinScreen;