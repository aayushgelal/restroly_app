import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView,
  TextInput, RefreshControl, Platform, StatusBar, ScrollView, Image
} from 'react-native';
import { useCartStore } from '../store/useCartStore';
import { useDataStore } from '../store/useDataStore';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  zomato: '#E23744',
  zomatoLight: '#FFF0F1',
  zomatoMid: '#FFD1D5',
  background: '#F5F5F7',
  card: '#FFFFFF',
  text: '#1F2937',
  textMuted: '#6B7280',
  textHint: '#9CA3AF',
  border: '#E5E7EB',
};

const API_URL = 'http://192.168.1.76:3000/api/products';

export default function HomeScreen({ navigation }: any) {
  const { products, categories, setProducts } = useDataStore();
  const cartItems = useCartStore((state) => state.items);
  const { addToCart, decreaseQuantity, getTotalItems, getTotalPrice } = useCartStore();

  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (products.length === 0) fetchCatalog();
  }, []);

  const fetchCatalog = async () => {
    setRefreshing(true);
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      const uniqueCats = ['All', ...Array.from(new Set(data.map((i: any) => i.category.name)))];
      setProducts(data, uniqueCats as string[]);
    } catch (error) {
      console.log(error);
    } finally {
      setRefreshing(false);
    }
  };

  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().replace(/\s+/g, '').includes(
      searchQuery.toLowerCase().replace(/\s+/g, '')
    );
    const matchesCategory = activeCategory === 'All' || p.category.name === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const renderProduct = ({ item }: { item: any }) => {
    const quantity = cartItems.find(c => c.id === item.id)?.quantity || 0;
    return (
      <View style={styles.productCard}>
        <View style={styles.imageBox}>
          {/* UPDATED: Check for item.image instead of just showing the first letter */}
          {item.image ? (
            <Image source={{ uri: item.image }} style={styles.productImage} resizeMode="cover" />
          ) : (
            <Text style={styles.imgText}>{item.name[0]}</Text>
          )}
        </View>
        <Text style={styles.pName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.pUnit}>per {item.unit}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.pPrice}>Rs.{item.price}</Text>
          {quantity === 0 ? (
            <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
              <Text style={styles.addText}>ADD</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.qtyRow}>
              <TouchableOpacity onPress={() => decreaseQuantity(item.id)}>
                <Ionicons name="remove-circle" size={22} color={COLORS.zomato} />
              </TouchableOpacity>
              <Text style={styles.qtyNum}>{quantity}</Text>
              <TouchableOpacity onPress={() => addToCart(item)}>
                <Ionicons name="add-circle" size={22} color={COLORS.zomato} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        {/* App Name */}
        <Text style={styles.appName}>Restroly</Text>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textHint} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search items, categories…"
            placeholderTextColor={COLORS.textHint}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textHint} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchCatalog} tintColor={COLORS.zomato} />}
        ListHeaderComponent={
          <>
            {/* Category Chips */}
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={categories}
              keyExtractor={i => i}
              contentContainerStyle={styles.catsContainer}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.catChip, activeCategory === item && styles.catChipActive]}
                  onPress={() => setActiveCategory(item)}
                >
                  <Text style={[styles.catText, activeCategory === item && styles.catTextActive]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              )}
            />

            {/* Frequently Bought */}
            {searchQuery === '' && activeCategory === 'All' && (
              <View style={styles.freqSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Frequently Bought</Text>
                  <Text style={styles.sectionLink}>See all</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {products.slice(0, 5).map(p => (
                    <TouchableOpacity key={p.id} style={styles.freqItem} onPress={() => addToCart(p)}>
                      <View style={styles.freqCircle}>
                        {/* UPDATED: Add image logic to the frequently bought section too */}
                        {p.image ? (
                          <Image source={{ uri: p.image }} style={styles.freqImage} resizeMode="cover" />
                        ) : (
                          <Text style={styles.freqLetter}>{p.name[0]}</Text>
                        )}
                      </View>
                      <Text style={styles.freqName} numberOfLines={1}>{p.name}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            )}

            {/* Grid Header */}
            <View style={styles.gridHeader}>
              <Text style={styles.gridTitle}>All Products</Text>
              <Text style={styles.gridCount}>{filteredProducts.length} items</Text>
            </View>
          </>
        }
      />

      {/* Floating Cart — only show when at least 1 item in cart */}
      {getTotalItems() > 0 && (
        <View style={styles.floatingCart}>
          <View>
            <Text style={styles.cartLabel}>
              {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} in cart
            </Text>
            <Text style={styles.cartPrice}>Rs. {getTotalPrice()}</Text>
          </View>
          <TouchableOpacity style={styles.viewCartBtn} onPress={() => navigation.navigate('Cart')}>
            <Text style={styles.viewCartText}>View Cart</Text>
            <Ionicons name="arrow-forward" size={14} color={COLORS.zomato} />
          </TouchableOpacity>
        </View>
      )}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  /* ── Header ── */
  header: {
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 10 : 10,
    paddingHorizontal: 16,
    paddingBottom: 14,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  appName: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.zomato,
    letterSpacing: -0.6,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
    color: COLORS.text,
  },

  /* ── List ── */
  listContent: {
    padding: 8,
    paddingBottom: 110,
  },

  /* ── Categories ── */
  catsContainer: {
    paddingHorizontal: 8,
    paddingVertical: 14,
    gap: 8,
  },
  catChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginRight: 8,
  },
  catChipActive: {
    backgroundColor: COLORS.zomato,
    borderColor: COLORS.zomato,
  },
  catText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textMuted,
    letterSpacing: 0.1,
  },
  catTextActive: {
    color: '#fff',
  },

  /* ── Frequently Bought ── */
  freqSection: {
    marginHorizontal: 8,
    marginBottom: 8,
    backgroundColor: COLORS.zomatoLight,
    borderRadius: 14,
    padding: 14,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  sectionLink: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.zomato,
  },
  freqItem: {
    alignItems: 'center',
    width: 60,
    marginRight: 12,
  },
  freqCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.zomatoMid,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden', // Added to keep image inside borders
  },
  freqLetter: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.zomato,
  },
  freqName: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 5,
    textAlign: 'center',
  },
  freqImage: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
  },

  /* ── Grid Header ── */
  gridHeader: {
    paddingHorizontal: 8,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  gridTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  gridCount: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.textHint,
  },

  /* ── Product Card ── */
  productCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    margin: 6,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageBox: {
    height: 80,
    backgroundColor: COLORS.background,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    overflow: 'hidden', // Keeps the image within the rounded corners
  },
  imgText: {
    fontSize: 28,
    fontWeight: '800',
    color: '#D1D5DB',
  },
  productImage: {
    width: '100%',
    height: '100%',
    borderRadius: 10,
  },
  pName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    letterSpacing: -0.2,
    marginBottom: 2,
  },
  pUnit: {
    fontSize: 10.5,
    fontWeight: '500',
    color: COLORS.textHint,
    marginBottom: 10,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pPrice: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },

  /* ── ADD Button (solid red, small) ── */
  addBtn: {
    backgroundColor: COLORS.zomato,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
  },
  addText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* ── Qty Row ── */
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  qtyNum: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.zomato,
    minWidth: 16,
    textAlign: 'center',
  },

  /* ── Floating Cart ── */
  floatingCart: {
    position: 'absolute',
    bottom: 20,
    left: 14,
    right: 14,
    backgroundColor: COLORS.zomato,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.zomato,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
  },
  cartLabel: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 11,
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  cartPrice: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 1,
  },
  viewCartBtn: {
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  viewCartText: {
    color: COLORS.zomato,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: -0.1,
  },
});
