import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '../theme/colors';
import { productsApi } from '../api/products';
import { Product } from '../types';

export const CatalogScreen = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      const [pList, cList] = await Promise.all([
        productsApi.getAllProducts(),
        productsApi.getCategories(),
      ]);
      setProducts(pList);
      setFiltered(pList);
      setCategories([{ id: 0, name: 'All' }, ...cList]);
    } catch (e) {
      console.warn('Catalog load error', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    filterItems(text, activeCategory);
  };

  const handleCategorySelect = (catName: string) => {
    setActiveCategory(catName);
    filterItems(search, catName);
  };

  const filterItems = (searchText: string, category: string) => {
    let result = products;
    if (category !== 'All') {
      result = result.filter(p => p.categoryName === category);
    }
    if (searchText.trim()) {
      const q = searchText.toLowerCase();
      result = result.filter(
        p => p.name.toLowerCase().includes(q) || (p.barcode && p.barcode.toLowerCase().includes(q))
      );
    }
    setFiltered(result);
  };

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchBar}>
        <MaterialCommunityIcons name="magnify" size={20} color={Colors.textMuted} />
        <TextInput
          style={styles.input}
          value={search}
          onChangeText={handleSearch}
          placeholder="Search products by title, SKU, barcode..."
          placeholderTextColor={Colors.textMuted}
        />
      </View>

      {/* Category Pills */}
      {categories.length > 1 ? (
        <View style={styles.categoriesWrapper}>
          <FlatList
            horizontal
            showsHorizontalScrollIndicator={false}
            data={categories}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={styles.catList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.catPill, activeCategory === item.name && styles.catPillActive]}
                onPress={() => handleCategorySelect(item.name)}
              >
                <Text style={[styles.catText, activeCategory === item.name && styles.catTextActive]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      ) : null}

      {/* Products List */}
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={item => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  Unit: {item.unit || 'Piece'} {item.barcode ? `· Barcode: ${item.barcode}` : ''}
                </Text>
              </View>
              <View style={styles.priceCol}>
                <Text style={styles.sellingPrice}>Rs {item.sellingPrice}</Text>
                {item.costPrice ? (
                  <Text style={styles.costPrice}>Cost: Rs {item.costPrice}</Text>
                ) : null}
              </View>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No products found.</Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    margin: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  input: {
    flex: 1,
    height: 44,
    fontSize: 14,
    color: Colors.text,
    marginLeft: 8,
  },
  categoriesWrapper: {
    marginBottom: 8,
  },
  catList: {
    paddingHorizontal: 14,
    gap: 8,
  },
  catPill: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  catPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  catTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 30,
  },
  itemCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.text,
  },
  itemMeta: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },
  priceCol: {
    alignItems: 'flex-end',
  },
  sellingPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.primary,
  },
  costPrice: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 40,
  },
});
