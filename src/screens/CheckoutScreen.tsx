import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { useCartStore } from '../store/cartStore';
import { posApi } from '../api/pos';

export const CheckoutScreen = ({ navigation }: any) => {
  const { items, updateQuantity, clearCart, getSubtotal, getTotal, getDiscountAmount } = useCartStore();
  const [paymentMode, setPaymentMode] = useState<'CASH' | 'CARD' | 'CREDIT'>('CASH');
  const [loading, setLoading] = useState(false);

  const handleCheckout = async () => {
    if (items.length === 0) {
      if (Platform.OS === 'web') {
        window.alert('Please add items to cart before checkout.');
      } else {
        Alert.alert('Empty Cart', 'Please add items before checkout.');
      }
      return;
    }

    setLoading(true);
    try {
      await posApi.processSale(items, null, paymentMode, getDiscountAmount());
      if (Platform.OS === 'web') {
        window.alert('Transaction completed successfully!');
        clearCart();
        navigation.navigate('POS');
      } else {
        Alert.alert('Sale Completed', 'Transaction recorded successfully!', [
          {
            text: 'Print / Done',
            onPress: () => {
              clearCart();
              navigation.navigate('POS');
            },
          },
        ]);
      }
    } catch {
      if (Platform.OS === 'web') {
        window.alert('Sale Error: Could not record sale. Please verify shift is open.');
      } else {
        Alert.alert('Sale Error', 'Could not record sale. Please verify your shift is open.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Cart Item Rows */}
        <Text style={styles.sectionHeader}>Order Items ({items.length})</Text>
        <View style={styles.card}>
          {items.map((item) => (
            <View key={item.product.id} style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemName}>{item.product.name}</Text>
                <Text style={styles.itemRate}>Rs {item.product.sellingPrice} each</Text>
              </View>

              {/* Quantity Changer */}
              <View style={styles.qtyControl}>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQuantity(item.product.id, item.quantity - 1)}
                >
                  <MaterialCommunityIcons name="minus" size={16} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.qtyText}>{item.quantity}</Text>
                <TouchableOpacity
                  style={styles.qtyBtn}
                  onPress={() => updateQuantity(item.product.id, item.quantity + 1)}
                >
                  <MaterialCommunityIcons name="plus" size={16} color={Colors.text} />
                </TouchableOpacity>
              </View>

              <Text style={styles.itemSubtotal}>Rs {item.subtotal}</Text>
            </View>
          ))}
        </View>

        {/* Payment Method Selector */}
        <Text style={styles.sectionHeader}>Payment Mode</Text>
        <View style={styles.paymentGrid}>
          {(['CASH', 'CARD', 'CREDIT'] as const).map((mode) => (
            <TouchableOpacity
              key={mode}
              style={[styles.paymentOption, paymentMode === mode && styles.paymentOptionActive]}
              onPress={() => setPaymentMode(mode)}
            >
              <MaterialCommunityIcons
                name={mode === 'CASH' ? 'cash' : mode === 'CARD' ? 'credit-card' : 'account-cash'}
                size={24}
                color={paymentMode === mode ? Colors.primary : Colors.textSecondary}
              />
              <Text style={[styles.paymentLabel, paymentMode === mode && styles.paymentLabelActive]}>
                {mode}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Summary Breakdown */}
        <Text style={styles.sectionHeader}>Payment Summary</Text>
        <View style={styles.card}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryVal}>Rs {getSubtotal().toFixed(2)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Discount</Text>
            <Text style={[styles.summaryVal, { color: Colors.success }]}>- Rs {getDiscountAmount().toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalVal}>Rs {getTotal().toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      {/* Complete Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.payButton, loading && { opacity: 0.7 }]}
          onPress={handleCheckout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" size="small" />
          ) : (
            <>
              <Text style={styles.payButtonText}>Complete Sale (Rs {getTotal().toFixed(2)})</Text>
              <MaterialCommunityIcons name="check-circle-outline" size={22} color="#FFFFFF" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 100,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 10,
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  itemRate: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 2,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    marginHorizontal: 10,
  },
  qtyBtn: {
    padding: 6,
  },
  qtyText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    paddingHorizontal: 8,
  },
  itemSubtotal: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.text,
    minWidth: 60,
    textAlign: 'right',
  },
  paymentGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  paymentOption: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    gap: 6,
  },
  paymentOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: '#F0F7FF',
  },
  paymentLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  paymentLabelActive: {
    color: Colors.primary,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  summaryVal: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.text,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: 12,
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.primary,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  payButton: {
    backgroundColor: Colors.primary,
    height: 50,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
