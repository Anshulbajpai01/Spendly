import React, {useEffect, useState} from 'react';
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
import {
  verifyPIN,
  getPINLockRemainingSeconds,
} from '../database/pinService';

interface Props {
  onUnlock: () => void;
  onForgotPIN: () => void;
}

const PinLockScreen = ({onUnlock, onForgotPIN}: Props) => {
  const [pin, setPin] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    const checkLockout = async () => {
      try {
        const remaining = await getPINLockRemainingSeconds();
        setRemainingSeconds(remaining);
      } catch (error) {
        console.error('Lockout check failed:', error);
      }
    };

    checkLockout();
  }, []);

  useEffect(() => {
    if (remainingSeconds <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds(previous => Math.max(0, previous - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds]);

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;

    return `${String(minutes).padStart(2, '0')}:${String(
      remaining,
    ).padStart(2, '0')}`;
  };

  const handleUnlock = async () => {
    if (remainingSeconds > 0 || verifying) {
      return;
    }

    if (!/^\d{6}$/.test(pin)) {
      Alert.alert('Invalid PIN', 'Please enter your 6-digit PIN.');
      return;
    }

    try {
      setVerifying(true);

      const isValid = await verifyPIN(pin);

      if (isValid) {
        setPin('');
        onUnlock();
        return;
      }

      const remaining = await getPINLockRemainingSeconds();

      setPin('');

      if (remaining > 0) {
        setRemainingSeconds(remaining);
        return;
      }

      Alert.alert('Incorrect PIN', 'Please check your PIN and try again.');
    } catch (error) {
      console.error('PIN verification failed:', error);
      Alert.alert('Error', 'Unable to verify PIN. Please try again.');
    } finally {
      setVerifying(false);
    }
  };

  const handleForgotPIN = () => {
    Alert.alert(
      'Reset Spendly?',
      'Forgot your PIN? You can reset the app, but this will permanently delete ALL your local financial data, including transactions, budgets, savings goals and opening balance.\n\nThis action cannot be undone. Make sure you have a backup if you need your existing data.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete All Data',
          style: 'destructive',
          onPress: onForgotPIN,
        },
      ],
    );
  };

  const isLocked = remainingSeconds > 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>Spendly</Text>

        <Text style={styles.heading}>Welcome Back!</Text>

        <Text style={styles.subtitle}>
          Enter your 6-digit PIN to access your finances.
        </Text>

        <View style={styles.card}>
          <Text style={styles.label}>Enter Your PIN</Text>

          <TextInput
            style={styles.input}
            placeholder="******"
            placeholderTextColor={COLORS.muted}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
            value={pin}
            onChangeText={setPin}
            onSubmitEditing={handleUnlock}
            editable={!verifying && !isLocked}
            autoFocus={!isLocked}
          />

          {isLocked ? (
            <View style={styles.lockoutBox}>
              <Text style={styles.lockoutTitle}>
                Too many incorrect attempts
              </Text>

              <Text style={styles.lockoutTimer}>
                Try again in {formatTime(remainingSeconds)}
              </Text>
            </View>
          ) : (
            <Text style={styles.note}>
              Your financial information is protected.
            </Text>
          )}
        </View>

        <TouchableOpacity
          style={[
            styles.button,
            isLocked && styles.disabledButton,
          ]}
          onPress={handleUnlock}
          disabled={verifying || isLocked}>
          {verifying ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>
              {isLocked ? 'Please Wait...' : 'Unlock Spendly'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.forgotButton}
          onPress={handleForgotPIN}
          disabled={verifying}>
          <Text style={styles.forgotText}>Forgot PIN?</Text>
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
    marginBottom: 12,
  },
  input: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.navy,
    paddingVertical: 12,
    letterSpacing: 8,
    textAlign: 'center',
  },
  note: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 15,
    textAlign: 'center',
  },
  lockoutBox: {
    backgroundColor: '#FFF0F0',
    borderRadius: 12,
    padding: 14,
    marginTop: 15,
    alignItems: 'center',
  },
  lockoutTitle: {
    color: '#D94B5B',
    fontSize: 13,
    fontWeight: '700',
  },
  lockoutTimer: {
    color: '#D94B5B',
    fontSize: 22,
    fontWeight: '800',
    marginTop: 8,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingVertical: 17,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 25,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
  },
  forgotButton: {
    alignItems: 'center',
    padding: 18,
    marginTop: 8,
  },
  forgotText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '700',
  },
});

export default PinLockScreen;