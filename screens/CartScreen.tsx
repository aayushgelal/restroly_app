import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Alert, ActivityIndicator 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCartStore } from '../store/useCartStore';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';

type CartScreenProps = {
  navigation: any;
};

const COLORS = {
  zomato: '#E23744', background: '#F9FAFB', card: '#FFFFFF', text: '#1F2937', border: '#E5E7EB',
};

// ** UPDATE THIS IP **
const API_URL = 'http://192.168.1.76:3000/api/orders';

export default function CartScreen({ navigation }: CartScreenProps) {
  const { items, getTotalPrice, addToCart, decreaseQuantity, clearCart } = useCartStore();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleCheckout = async () => {
    setIsSubmitting(true);
    try {
      // Get the logged-in user's data from storage
      const userDataString = await AsyncStorage.getItem('user_data');
      if (!userDataString) throw new Error('User not logged in');
      
      const user = JSON.parse(userDataString);

      // Send the order to Next.js
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: user.id,
          items: items,
          totalAmount: getTotalPrice(),
        }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Failed to place order');

      // Success!
      clearCart();
      Alert.alert('Success', 'Your order has been placed!', [
        { text: 'OK', onPress: () => navigation.navigate('Home') }
      ]);

    } catch (error: any) {
      Alert.alert('Checkout Failed', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemDetails}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemPrice}>Rs. {item.price} per {item.unit}</Text>
        <Text style={styles.itemTotal}>Total: Rs. {item.price * item.quantity}</Text>
      </View>
      
      <View style={styles.quantityControls}>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => decreaseQuantity(item.id)}>
          <Text style={styles.qtyText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyNumber}>{item.quantity}</Text>
        <TouchableOpacity style={styles.qtyBtn} onPress={() => addToCart(item)}>
          <Text style={styles.qtyText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Summary</Text>
        <View style={{ width: 50 }} /> {/* Spacer to center title */}
      </View>

      {items.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your cart is empty.</Text>
        </View>
      ) : (
        <>
          <FlatList
            data={items}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
          />
          
          <View style={styles.footer}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalAmount}>Rs. {getTotalPrice()}</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.checkoutBtn} 
              onPress={handleCheckout}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.checkoutBtnText}>Place Order</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, backgroundColor: COLORS.card, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backButton: { fontSize: 16, color: COLORS.zomato, fontWeight: '600' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6B7280' },
  listContainer: { padding: 16 },
  cartItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.card, padding: 16, borderRadius: 12, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  itemDetails: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  itemPrice: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  itemTotal: { fontSize: 14, fontWeight: 'bold', color: COLORS.zomato, marginTop: 4 },
  quantityControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF0F0', borderRadius: 6, borderWidth: 1, borderColor: COLORS.zomato },
  qtyBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  qtyText: { color: COLORS.zomato, fontSize: 18, fontWeight: 'bold' },
  qtyNumber: { color: COLORS.zomato, fontSize: 16, fontWeight: 'bold', paddingHorizontal: 8 },
  footer: { padding: 24, backgroundColor: COLORS.card, borderTopWidth: 1, borderTopColor: COLORS.border },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  totalLabel: { fontSize: 18, fontWeight: '600', color: COLORS.text },
  totalAmount: { fontSize: 20, fontWeight: '900', color: COLORS.text },
  checkoutBtn: { backgroundColor: COLORS.zomato, padding: 16, borderRadius: 8, alignItems: 'center' },
  checkoutBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
});