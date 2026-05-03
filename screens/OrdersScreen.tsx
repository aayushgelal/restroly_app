import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, SafeAreaView, 
  RefreshControl, Modal, TouchableOpacity, Platform, StatusBar 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDataStore } from '../store/useDataStore'; 
import { Ionicons } from '@expo/vector-icons';

// Exact same color palette as HomeScreen for seamless transitions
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
  success: '#10B981',
  successLight: '#DEF7EC'
};

const API_URL = 'http://192.168.1.76:3000/api/orders/user';

export default function OrdersScreen() {
  const { orders, setOrders } = useDataStore(); 
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null); 

  useEffect(() => {
    if (orders.length === 0) fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setRefreshing(true);
    try {
      const userStr = await AsyncStorage.getItem('user_data');
      if (!userStr) return;
      const response = await fetch(`${API_URL}/${JSON.parse(userStr).id}`);
      const data = await response.json();
      setOrders(data); 
    } catch (error) { 
      console.log(error); 
    } finally { 
      setRefreshing(false); 
    }
  };

  const renderOrderItem = ({ item }: { item: any }) => {
    const isDelivered = item.status === 'DELIVERED';

    return (
      <View style={styles.orderCard}>
        {/* Card Header */}
        <View style={styles.orderHeader}>
          <View>
            <Text style={styles.orderDate}>
              {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </Text>
            <Text style={styles.orderId}>Order #{item.id.slice(-6).toUpperCase()}</Text>
            
            {/* Highlighted OTP shown to the Customer */}
            {item.otp && !isDelivered && (
              <Text style={{ fontSize: 13, fontWeight: '900', color: COLORS.zomato, marginTop: 6, letterSpacing: 1 }}>
                DELIVERY PIN: {item.otp}
              </Text>
            )}
          </View>
          <View style={[styles.statusPill, { backgroundColor: isDelivered ? COLORS.successLight : COLORS.zomatoLight }]}>
            <Text style={[styles.statusText, { color: isDelivered ? COLORS.success : COLORS.zomato }]}>
              {item.status}
            </Text>
          </View>
        </View>

        {/* Item Preview */}
        <View style={styles.itemsList}>
          {item.items.slice(0, 2).map((i: any, idx: number) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemText} numberOfLines={1}>
                <Text style={styles.itemQty}>{i.quantity}x</Text> {i.product.name}
              </Text>
              <Text style={styles.itemPrice}>Rs. {i.priceAtPurchase * i.quantity}</Text>
            </View>
          ))}
          {item.items.length > 2 && (
            <Text style={styles.moreText}>+ {item.items.length - 2} more items</Text>
          )}
        </View>
        
        {/* Card Footer (Total & Explicit Button) */}
        <View style={styles.orderFooter}>
        
          {/* Replaced Long-Press with this explicit button */}
          <TouchableOpacity 
            style={styles.viewBtn} 
            onPress={() => setSelectedOrder(item)}
          >
            <Text style={styles.viewBtnText}>View Receipt</Text>
            <Ionicons name="receipt" size={14} color={COLORS.zomato} style={{ marginLeft: 4 }} />
          </TouchableOpacity>

          <View>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalText}>Rs. {item.totalAmount}</Text>
          </View>
          
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header matched perfectly to HomeScreen */}
      <View style={styles.header}>
        <Text style={styles.appName}>My Orders</Text>
        <Text style={styles.subHeader}>View and track your previous deliveries</Text>
      </View>

      <FlatList
        data={orders}
        renderItem={renderOrderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchOrders} tintColor={COLORS.zomato}/>}
        ListEmptyComponent={
          !refreshing ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={COLORS.border} />
              <Text style={styles.emptyText}>No orders found.</Text>
            </View>
          ) : null
        }
      />

      {/* RECEIPT MODAL */}
      <Modal visible={!!selectedOrder} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Receipt Details</Text>
              <TouchableOpacity onPress={() => setSelectedOrder(null)}>
                <Ionicons name="close-circle" size={26} color={COLORS.textHint} />
              </TouchableOpacity>
            </View>
            
            <FlatList 
              data={selectedOrder?.items}
              keyExtractor={(i) => i.id}
              showsVerticalScrollIndicator={false}
              renderItem={({item}) => (
                <View style={styles.receiptRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.receiptItemName}>{item.product.name}</Text>
                    <Text style={styles.receiptItemUnit}>{item.quantity} x Rs. {item.priceAtPurchase}</Text>
                  </View>
                  <Text style={styles.receiptItemTotal}>Rs. {item.quantity * item.priceAtPurchase}</Text>
                </View>
              )}
            />
            
            <View style={styles.receiptTotalContainer}>
              <Text style={styles.receiptTotalLabel}>Grand Total</Text>
              <Text style={styles.receiptTotalValue}>Rs. {selectedOrder?.totalAmount}</Text>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: COLORS.background 
  },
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
  },
  subHeader: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textHint,
    marginTop: 2,
  },
  listContent: { 
    padding: 12, 
    paddingBottom: 40 
  },
  orderCard: { 
    backgroundColor: COLORS.card, 
    borderRadius: 14, 
    marginBottom: 12, 
    padding: 14, 
    borderWidth: 1, 
    borderColor: COLORS.border 
  },
  orderHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-start', 
    marginBottom: 12 
  },
  orderDate: { 
    fontSize: 15, 
    fontWeight: '800', 
    color: COLORS.text,
    letterSpacing: -0.2
  },
  orderId: { 
    fontSize: 11, 
    fontWeight: '600', 
    color: COLORS.textHint, 
    marginTop: 2 
  },
  statusPill: { 
    paddingHorizontal: 10, 
    paddingVertical: 5, 
    borderRadius: 8 
  },
  statusText: { 
    fontSize: 11, 
    fontWeight: '800', 
    letterSpacing: 0.3 
  },
  itemsList: { 
    paddingVertical: 12, 
    borderTopWidth: 1, 
    borderBottomWidth: 1, 
    borderColor: COLORS.background 
  },
  itemRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    marginBottom: 6 
  },
  itemText: { 
    fontSize: 13, 
    color: COLORS.textMuted, 
    fontWeight: '500',
    flex: 1,
    paddingRight: 10
  },
  itemQty: {
    fontWeight: '800', 
    color: COLORS.text
  },
  itemPrice: { 
    fontSize: 13, 
    fontWeight: '700', 
    color: COLORS.text 
  },
  moreText: { 
    fontSize: 11, 
    color: COLORS.textHint, 
    fontWeight: '600',
    marginTop: 4 
  },
  orderFooter: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'flex-end', 
    marginTop: 12 
  },
  totalLabel: {
    fontSize: 11,
    color: COLORS.textHint,
    fontWeight: '600',
    marginBottom: 2
  },
  totalText: { 
    fontWeight: '800', 
    fontSize: 18, 
    color: COLORS.text,
    letterSpacing: -0.5
  },
  viewBtn: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: COLORS.zomatoLight, 
    paddingHorizontal: 14, 
    paddingVertical: 8, 
    borderRadius: 8 
  },
  viewBtnText: { 
    fontSize: 12, 
    fontWeight: '800', 
    color: COLORS.zomato 
  },
  modalBg: { 
    flex: 1, 
    backgroundColor: 'rgba(31, 41, 55, 0.6)', 
    justifyContent: 'flex-end' 
  },
  modalCard: { 
    backgroundColor: COLORS.card, 
    borderTopLeftRadius: 24, 
    borderTopRightRadius: 24, 
    padding: 20, 
    maxHeight: '85%' 
  },
  modalHeader: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginBottom: 20 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: '800', 
    color: COLORS.text, 
    letterSpacing: -0.5 
  },
  receiptRow: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    paddingVertical: 12, 
    borderBottomWidth: 1, 
    borderColor: COLORS.background 
  },
  receiptItemName: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: COLORS.text 
  },
  receiptItemUnit: { 
    fontSize: 12, 
    fontWeight: '500', 
    color: COLORS.textHint, 
    marginTop: 4 
  },
  receiptItemTotal: { 
    fontSize: 14, 
    fontWeight: '800', 
    color: COLORS.text 
  },
  receiptTotalContainer: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    alignItems: 'center', 
    marginTop: 16, 
    paddingTop: 16, 
    borderTopWidth: 2, 
    borderColor: COLORS.border 
  },
  receiptTotalLabel: { 
    fontSize: 16, 
    fontWeight: '700', 
    color: COLORS.textMuted 
  },
  receiptTotalValue: { 
    fontSize: 22, 
    fontWeight: '800', 
    color: COLORS.zomato, 
    letterSpacing: -0.5 
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60
  },
  emptyText: {
    marginTop: 12,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textHint
  }
});