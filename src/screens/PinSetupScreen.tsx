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
import {savePIN} from '../database/pinService';

interface Props {
  onComplete: () => void;
}

const PinSetupScreen = ({onComplete}: Props) => {
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [saving, setSaving] = useState(false);

  const handleContinue = async () => {
    if (!/^\d{6}$/.test(pin)) {
      Alert.alert('Invalid PIN', 'Please enter a 6-digit PIN.');
      return;
    }

    if (pin !== confirmPin) {
      Alert.alert('PIN Mismatch', 'Both PINs must match.');
      return;
    }

    try {
      setSaving(true);

      await savePIN(pin);

      onComplete();
    } catch (error) {
      console.error('PIN setup failed:', error);
      Alert.alert('Error', 'Unable to save your PIN securely.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>Spendly</Text>

        <Text style={styles.heading}>Secure your Spendly</Text>

        <Text style={styles.subtitle}>
          Create a 6-digit PIN to protect your financial information.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Create PIN</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter 6-digit PIN"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            value={pin}
            onChangeText={setPin}
          />

          <View style={styles.divider} />

          <Text style={styles.label}>Confirm PIN</Text>

          <TextInput
            style={styles.input}
            placeholder="Re-enter PIN"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            value={confirmPin}
            onChangeText={setConfirmPin}
          />

          <Text style={styles.note}>
            Your PIN will be stored securely on this device.
          </Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleContinue}
          disabled={saving}>
          {saving ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Create PIN →</Text>
          )}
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
    marginBottom: 10,
  },
  input: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.navy,
    paddingVertical: 12,
    letterSpacing: 5,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 18,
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

export default PinSetupScreen;