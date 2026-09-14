import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Modal,
  Alert,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { productsApi } from '../api/products';
import { useCartStore } from '../store/cartStore';
import { Product } from '../types';

export const POSScreen = ({ navigation }: any) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  const { items, addItem, updateQuantity, getItemsCount, getTotal } = useCartStore();

  const loadProducts = async () => {
    setLoading(true);
    const list = await productsApi.getPickerProducts();
    setProducts(list);
    setFiltered(list);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSearch = (text: string) => {
    setSearch(text);
    if (!text.trim()) {
      setFiltered(products);
      return;
    }
    const q = text.toLowerCase();
    const res = products.filter(
      p => p.name.toLowerCase().includes(q) || (p.barcode && p.barcode.toLowerCase().includes(q))
    );
    setFiltered(res);
  };

  const handleBarcodeScanned = async ({ data }: { data: string }) => {
    setCameraOpen(false);
    // Find in local products list
    const found = products.find(p => p.barcode === data || p.sku === data);
    if (found) {
      addItem(found);
      Alert.alert('Item Added', `Added ${found.name} to cart.`);
    } else {
      // Lookup from server API
      const fetched = await productsApi.scanBarcode(data);
      if (fetched) {
        addItem(fetched);
        Alert.alert('Item Added', `Added ${fetched.name} to cart.`);
      } else {
        Alert.alert('Not Found', `No product registered with barcode: ${data}`);
      }
    }
  };

  const openScanner = async () => {
    if (!permission?.granted) {
      const { granted } = await requestPermission();
      if (!granted) {
        Alert.alert('Permission Denied', 'Camera access is required to scan barcodes.');
        return;
      }
    }
    setCameraOpen(true);
  };

  return (
    <View style={styles.container}>
      {/* Search Bar + Barcode Scanner Trigger */}
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons name="magnify" size={20} color={Colors.textMuted} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={handleSearch}
            placeholder="Search items by name or SKU..."
            placeholderTextColor={Colors.textMuted}
          />
          {search ? (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <MaterialCommunityIcons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <TouchableOpacity style={styles.scanBtn} onPress={openScanner}>
          <MaterialCommunityIcons name="barcode-scan" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Product Grid */}
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id.toString()}
          numColumns={2}
          contentContainerStyle={styles.gridContent}
          renderItem={({ item }) => {
            const inCart = items.find(ci => ci.product.id === item.id);
            return (
              <TouchableOpacity
                style={[styles.productCard, inCart && styles.productCardActive]}
                onPress={() => addItem(item)}
              >
                <View style={styles.cardHeader}>
                  <Text style={styles.productPrice}>Rs {item.sellingPrice}</Text>
                  {inCart ? (
                    <View style={styles.qtyBadge}>
                      <Text style={styles.qtyBadgeText}>{inCart.quantity}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.productName} numberOfLines={2}>
                  {item.name}
                </Text>
                {item.barcode ? (
                  <Text style={styles.productBarcode} numberOfLines={1}>
                    #{item.barcode}
                  </Text>
                ) : null}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No matching products found.</Text>
          }
        />
      )}

      {/* Cart Bottom Bar */}
      {getItemsCount() > 0 ? (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartItemsText}>{getItemsCount()} items in cart</Text>
            <Text style={styles.cartTotalText}>Total: Rs {getTotal().toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={() => navigation.navigate('Checkout')}
          >
            <Text style={styles.checkoutBtnText}>Checkout</Text>
            <MaterialCommunityIcons name="arrow-right" size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      ) : null}

      {/* Camera Barcode Scanner Modal */}
      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <View style={styles.cameraContainer}>
          <CameraView
            style={StyleSheet.absoluteFillObject}
            facing="back"
            barcodeScannerSettings={{
              barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'],
            }}
            onBarcodeScanned={handleBarcodeScanned}
          />
          <View style={styles.scannerOverlay}>
            <Text style={styles.scanInstruction}>Point camera at product barcode</Text>
            <View style={styles.scanTargetBox} />
            <TouchableOpacity style={styles.closeScanBtn} onPress={() => setCameraOpen(false)}>
              <MaterialCommunityIcons name="close" size={24} color="#FFFFFF" />
              <Text style={styles.closeScanText}>Close Camera</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchRow: {
    flexDirection: 'row',
    padding: 14,
    gap: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    paddingHorizontal: 10,
  },
  searchInput: {
    flex: 1,
    height: 42,
    fontSize: 14,
    color: Colors.text,
    marginLeft: 6,
  },
  scanBtn: {
    backgroundColor: Colors.primary,
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridContent: {
    padding: 10,
    paddingBottom: 90,
  },
  productCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    margin: 6,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    minHeight: 110,
    justifyContent: 'space-between',
  },
  productCardActive: {
    borderColor: Colors.primary,
    borderWidth: 1.5,
    backgroundColor: '#F8FAFF',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primary,
  },
  qtyBadge: {
    backgroundColor: Colors.primary,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  productName: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text,
    marginVertical: 4,
  },
  productBarcode: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: 14,
    marginTop: 40,
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  cartItemsText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  cartTotalText: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  checkoutBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkoutBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
  },
  scannerOverlay: {
    flex: 1,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 60,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  scanInstruction: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
  },
  scanTargetBox: {
    width: 240,
    height: 240,
    borderWidth: 2,
    borderColor: '#4ADE80',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  closeScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.7)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 25,
  },
  closeScanText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
