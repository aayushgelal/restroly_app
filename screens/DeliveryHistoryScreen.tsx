import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, FlatList, SafeAreaView, 
  Platform, StatusBar, RefreshControl, ActivityIndicator, TouchableOpacity 
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const COLORS = { 
  zomato: '#E23744', background: '#F5F5F7', card: '#FFFFFF', 
  text: '#1F2937', textMuted: '#6B7280', border: '#E5E7EB', success: '#10B981' 
};

const API_URL = 'http://192.168.1.76:3000/api/orders';

// PASS NAVIGATION PROP HERE
export default function DriverHistoryScreen({ navigation }: any) {
  const [orders, setOrders] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);

  useEffect(() => { 
    fetchHistory(); 
  }, []);

  const fetchHistory = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user_data');
      if (!userStr) return;
      const driverId = JSON.parse(userStr).id;
      
      const res = await fetch(`${API_URL}/driver/${driverId}/history`); 
      if (res.ok) setOrders(await res.json());
    } catch (e) { 
      console.log("Error fetching history:", e); 
    } finally {
      setInitialLoad(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  const renderItem = ({ item }: { item: any }) => (
    // CARD IS NOW CLICKABLE
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.8}
      onPress={() => navigation.navigate('OrderDetails', { order: item })}
    >
      <View style={styles.headerRow}>
        <Text style={styles.shopName}>{item.customer.restaurantName || item.customer.name}</Text>
        <View style={styles.statusPill}>
          <Text style={styles.statusText}>Delivered</Text>
        </View>
      </View>
      <Text style={styles.date}>
        {new Date(item.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </Text>
      
      <View style={styles.footerRow}>
        <View>
          <Text style={styles.orderId}>Order #{item.id.slice(-6).toUpperCase()}</Text>
          <Text style={styles.total}>Rs. {item.totalAmount}</Text>
        </View>
        
        {/* Helper visual indicator that the card is tappable */}
        <View style={styles.detailsBtn}>
          <Text style={styles.detailsText}>View Items</Text>
          <Ionicons name="arrow-forward" size={14} color={COLORS.textMuted} />
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>History<Text style={{color: COLORS.zomato}}>.</Text></Text>
        <Text style={styles.subHeader}>Your completed deliveries</Text>
      </View>

      {initialLoad ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.zomato} />
        </View>
      ) : (
        <FlatList 
          data={orders} 
          renderItem={renderItem} 
          keyExtractor={i => i.id} 
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={handleRefresh} 
              tintColor={COLORS.zomato} 
              colors={[COLORS.zomato]} 
            />
          }
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Ionicons name="receipt-outline" size={64} color={COLORS.border} />
              <Text style={styles.emptyText}>No deliveries completed yet.</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 100 },
  
  header: { 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 10 : 10, 
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: COLORS.card, 
    borderBottomWidth: 1, borderColor: COLORS.border 
  },
  title: { fontSize: 28, fontWeight: '900', color: COLORS.zomato, letterSpacing: -0.5 },
  subHeader: { fontSize: 13, fontWeight: '600', color: COLORS.textMuted, marginTop: 4 },
  
  listContent: { padding: 16, paddingBottom: 40 },
  
  card: { backgroundColor: COLORS.card, padding: 16, borderRadius: 16, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shopName: { fontSize: 17, fontWeight: '800', color: COLORS.text, flex: 1 },
  
  statusPill: { backgroundColor: '#DEF7EC', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { color: COLORS.success, fontWeight: '800', fontSize: 11 },
  
  date: { fontSize: 13, color: COLORS.textMuted, marginTop: 6, fontWeight: '500' },
  
  footerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderColor: COLORS.background },
  orderId: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  total: { fontSize: 18, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },

  // New Details button styling
  detailsBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: COLORS.background, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  detailsText: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  
  emptyText: { marginTop: 16, fontSize: 15, fontWeight: '600', color: COLORS.textMuted }
});