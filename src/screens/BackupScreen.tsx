import React, {useState} from 'react';
import {

  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';

import {
  createFullBackup,
  exportTransactionsCSV,
  shareBackupFile,
  shareCSVFile,
  restoreBackup,
} from '../database/backupService';

interface Props {
  onClose: () => void;
  onChangePin: () => void;
  onOpenCalendar: () => void;
}

const BackupScreen: React.FC<Props> = ({
  onClose,
  onChangePin,
  onOpenCalendar,
}) => {
  const [loading, setLoading] = useState(false);

  const handleBackup = async () => {
    try {
      setLoading(true);

      const filePath = await createFullBackup();
      await shareBackupFile(filePath);

      Alert.alert('Backup Created', 'Your Spendly backup was created successfully.');
    } catch (error) {
      Alert.alert('Error', 'Unable to create backup.');
    } finally {
      setLoading(false);
    }
  };

  const handleCSVExport = async () => {
    try {
      setLoading(true);

      const filePath = await exportTransactionsCSV();
      await shareCSVFile(filePath);

      Alert.alert('Export Successful', 'Transactions exported successfully.');
    } catch (error) {
      Alert.alert('Error', 'Unable to export transactions.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = () => {
    Alert.alert(
      'Restore Backup?',
      'Restoring will replace your current financial data. This cannot be undone. Create a backup first if needed.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Continue',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);
              await restoreBackup();

              Alert.alert(
                'Restore Successful',
                'Your Spendly data has been restored.',
              );
            } catch (error: any) {
              if (
                error?.code === 'OPERATION_CANCELED' ||
                error?.code === 'DOCUMENT_PICKER_CANCELED'
              ) {
                return;
              }

              Alert.alert(
                'Restore Failed',
                error?.message || 'Unable to restore backup.',
              );
            } finally {
              setLoading(false);
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView
  style={styles.container}
  edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={onClose}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <Text style={styles.heading}>More Options</Text>
        <Text style={styles.subtitle}>
          Manage your data and account security.
        </Text>

        <View style={styles.card}>
  <Text style={styles.icon}>📅</Text>
  <Text style={styles.cardTitle}>Calendar</Text>
  <Text style={styles.description}>
    View your daily transactions and track your spending by date.
  </Text>

  <TouchableOpacity
    style={styles.primaryButton}
    onPress={onOpenCalendar}>
    <Text style={styles.buttonText}>Open Calendar</Text>
  </TouchableOpacity>
</View>

        <View style={styles.card}>
          <Text style={styles.icon}>🔐</Text>
          <Text style={styles.cardTitle}>Security Settings</Text>
          <Text style={styles.description}>
            Protect your financial information by updating your PIN.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={onChangePin}>
            <Text style={styles.buttonText}>Change PIN</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.icon}>💾</Text>
          <Text style={styles.cardTitle}>Full Data Backup</Text>
          <Text style={styles.description}>
            Create a complete JSON backup of your transactions,
            budgets, savings goals and settings.
          </Text>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleBackup}
            disabled={loading}>
            <Text style={styles.buttonText}>Create & Share Backup</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.icon}>📊</Text>
          <Text style={styles.cardTitle}>Export Transactions</Text>
          <Text style={styles.description}>
            Export your transaction history as a CSV file.
          </Text>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={handleCSVExport}
            disabled={loading}>
            <Text style={styles.buttonText}>Export CSV</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.icon}>🔄</Text>
          <Text style={styles.cardTitle}>Restore Backup</Text>
          <Text style={styles.description}>
            Restore your financial data from a previously created JSON backup.
          </Text>

          <TouchableOpacity
            style={styles.restoreButton}
            onPress={handleRestore}
            disabled={loading}>
            <Text style={styles.buttonText}>Choose Backup & Restore</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6558D3" />
            <Text style={styles.loadingText}>Please wait...</Text>
          </View>
        )}

        <View style={styles.privacyCard}>
          <Text style={styles.privacyTitle}>🔒 Your Privacy Matters</Text>
          <Text style={styles.privacyText}>
            Your financial data stays stored locally on your device.
            Backup and export are initiated manually.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EEF0FF',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    marginBottom: 20,
    paddingVertical: 8,
  },
  backText: {
    color: '#6558D3',
    fontSize: 16,
    fontWeight: '600',
  },
  heading: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#25264B',
  },
  subtitle: {
    fontSize: 14,
    color: '#777995',
    marginTop: 6,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 18,
    elevation: 3,
    shadowColor: '#7777AA',
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  icon: {
    fontSize: 30,
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#25264B',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 21,
    color: '#777995',
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: '#6558D3',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#358F9B',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  restoreButton: {
    backgroundColor: '#D95B78',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    alignItems: 'center',
    marginVertical: 15,
  },
  loadingText: {
    color: '#6558D3',
    marginTop: 8,
  },
  privacyCard: {
    backgroundColor: '#E0E6FF',
    padding: 18,
    borderRadius: 16,
    marginTop: 5,
  },
  privacyTitle: {
    color: '#35366B',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  privacyText: {
    color: '#65688D',
    fontSize: 13,
    lineHeight: 20,
  },
});

export default BackupScreen;
