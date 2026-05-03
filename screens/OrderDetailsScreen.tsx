import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  zomato: '#E23744', background: '#F5F5F7', card: '#FFFFFF', text: '#1F2937',
  textMuted: '#6B7280', textHint: '#9CA3AF', border: '#E5E7EB',
};

export default function OrderDetailsScreen({ route, navigation }: any) {
  const { order } = route.params;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: COLORS.zomato }]}>Order Details</Text>
        <View style={{ width: 24 }} /> {/* Spacer to center title */}
      </View>

      <View style={styles.customerCard}>
        <Text style={styles.shopName}>{order.customer.restaurantName || order.customer.name}</Text>
        <Text style={styles.orderId}>Order #{order.id.slice(-6).toUpperCase()}</Text>
      </View>

      {/* Items List */}
      <FlatList
        data={order.items}
        keyExtractor={i => i.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={<Text style={styles.sectionTitle}>Items to Deliver</Text>}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <View style={styles.qtyBox}>
              <Text style={styles.qtyText}>{item.quantity}x</Text>
            </View>
            <View style={styles.itemInfo}>
              <Text style={styles.itemName}>{item.product.name}</Text>
              <Text style={styles.itemCalc}>Rs. {item.priceAtPurchase} each</Text>
            </View>
            <Text style={styles.itemTotal}>Rs. {item.quantity * item.priceAtPurchase}</Text>
          </View>
        )}
        ListFooterComponent={
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalValue}>Rs. {order.totalAmount}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 10 : 10,
    paddingHorizontal: 16, paddingBottom: 16, backgroundColor: COLORS.card, 
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderBottomWidth: 1, borderBottomColor: COLORS.border 
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  
  customerCard: { backgroundColor: COLORS.card, padding: 20, borderBottomWidth: 1, borderColor: COLORS.border },
  shopName: { fontSize: 22, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  orderId: { fontSize: 14, fontWeight: '600', color: COLORS.textMuted, marginTop: 4 },

  listContent: { padding: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.textMuted, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 16 },
  
  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  qtyBox: { backgroundColor: COLORS.background, width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  qtyText: { fontSize: 16, fontWeight: '900', color: COLORS.zomato },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 2 },
  itemCalc: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  itemTotal: { fontSize: 16, fontWeight: '900', color: COLORS.text },

  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16, paddingTop: 16, borderTopWidth: 2, borderColor: COLORS.border },
  totalLabel: { fontSize: 18, fontWeight: '800', color: COLORS.textMuted },
  totalValue: { fontSize: 24, fontWeight: '900', color: COLORS.zomato, letterSpacing: -0.5 }
});