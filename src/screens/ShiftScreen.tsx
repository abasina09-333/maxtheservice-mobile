import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useShiftStore } from '../store/shiftStore';

export const ShiftScreen = () => {
  const { currentShift, openShift, closeShift, isLoading } = useShiftStore();
  const [openingFloat, setOpeningFloat] = useState('1000');
  const [countedCash, setCountedCash] = useState('');

  const handleOpen = async () => {
    const floatNum = Number(openingFloat);
    if (isNaN(floatNum) || floatNum < 0) {
      Alert.alert('Invalid Float', 'Please enter a valid float amount.');
      return;
    }
    const success = await openShift(floatNum);
    if (success) {
      Alert.alert('Shift Opened', `Till opened with Rs ${floatNum} float.`);
    } else {
      Alert.alert('Error', 'Could not open shift.');
    }
  };

  const handleClose = async () => {
    const cashNum = Number(countedCash);
    if (isNaN(cashNum) || cashNum < 0) {
      Alert.alert('Invalid Count', 'Please enter counted drawer cash.');
      return;
    }
    const success = await closeShift(cashNum);
    if (success) {
      Alert.alert('Shift Closed', 'Shift closed and Z-report generated.');
      setCountedCash('');
    } else {
      Alert.alert('Error', 'Could not close shift.');
    }
  };

  return (
    <View style={styles.container}>
      {/* Current Status Card */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <MaterialCommunityIcons
            name={currentShift ? 'lock-open-outline' : 'lock-outline'}
            size={28}
            color={currentShift ? Colors.success : Colors.warning}
          />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={styles.statusTitle}>
              {currentShift ? 'Shift Currently OPEN' : 'Shift Currently CLOSED'}
            </Text>
            <Text style={styles.statusDesc}>
              {currentShift
                ? `Opened float: Rs ${currentShift.openingFloat}`
                : 'Open the shift with cash drawer float before billing.'}
            </Text>
          </View>
        </View>
      </View>

      {/* Action Card */}
      {!currentShift ? (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Open New Till Shift</Text>
          <Text style={styles.formSub}>Enter starting cash in till drawer (Opening Float):</Text>

          <View style={styles.inputWrap}>
            <Text style={styles.currencyPrefix}>Rs</Text>
            <TextInput
              style={styles.input}
              value={openingFloat}
              onChangeText={setOpeningFloat}
              keyboardType="numeric"
              placeholder="0.00"
            />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleOpen} disabled={isLoading}>
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Open Shift</Text>
            )}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Close Shift & Generate Z-Report</Text>
          <Text style={styles.formSub}>Count all cash physically in drawer and enter below:</Text>

          <View style={styles.inputWrap}>
            <Text style={styles.currencyPrefix}>Rs</Text>
            <TextInput
              style={styles.input}
              value={countedCash}
              onChangeText={setCountedCash}
              keyboardType="numeric"
              placeholder="Total cash counted"
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: Colors.danger }]}
            onPress={handleClose}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Close Shift (Z-Report)</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 16,
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  statusDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
    marginBottom: 4,
  },
  formSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginBottom: 16,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderDark,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: '#F8FAFC',
  },
  currencyPrefix: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginRight: 6,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    height: 48,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
