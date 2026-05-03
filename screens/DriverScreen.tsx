import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, SafeAreaView, TouchableOpacity,
  Platform, StatusBar, Linking, Modal, TextInput, Alert, RefreshControl,
  ActivityIndicator, KeyboardAvoidingView, Keyboard
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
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
  success: '#10B981',
  successLight: '#DEF7EC',
};

const API_URL = 'http://192.168.1.76:3000/api/orders';

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371;
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

export default function DriverScreen({ navigation }: any) {
  const [orders, setOrders] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [driverId, setDriverId] = useState('');
  const [driverLocation, setDriverLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [otpInput, setOtpInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => { initializeDriver(); }, []);

  const initializeDriver = async () => {
    try {
      const userStr = await AsyncStorage.getItem('user_data');
      if (userStr) setDriverId(JSON.parse(userStr).id);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        setDriverLocation({ lat: loc.coords.latitude, lng: loc.coords.longitude });
      }
      await fetchActiveOrders();
    } catch (e) {
      console.log(e);
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchActiveOrders = async () => {
    try {
      const res = await fetch(`${API_URL}/driver/active`);
      if (res.ok) setOrders(await res.json());
    } catch (e) { console.log(e); }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchActiveOrders();
    setRefreshing(false);
  };

  const openNativeMaps = (lat: number, lng: number, name: string) => {
    const url = Platform.OS === 'ios'
      ? `maps://app?daddr=${lat},${lng}&q=${name}`
      : `https://maps.google.com/?q=${lat},${lng}(${name})`;
    Linking.openURL(url);
  };

  const handleVerifyOTP = async () => {
    if (otpInput.length !== 4) return Alert.alert('Error', 'Enter a 4-digit OTP.');
    setIsVerifying(true);
    Keyboard.dismiss();
    try {
      const res = await fetch(`${API_URL}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: selectedOrder.id, otp: otpInput, driverId }),
      });
      const data = await res.json();
      if (res.ok) {
        Alert.alert('Success!', 'Delivery Verified.');
        setSelectedOrder(null);
        setOtpInput('');
        fetchActiveOrders();
      } else {
        Alert.alert('Verification Failed', data.error);
      }
    } catch {
      Alert.alert('Error', 'Network request failed.');
    } finally {
      setIsVerifying(false);
    }
  };

  const remainingCount = orders.filter(o => o.status !== 'DELIVERED').length;

  const renderOrder = ({ item }: { item: any }) => {
    const destLat = item.customer.latitude || 27.7172;
    const destLng = item.customer.longitude || 85.3240;
    const distanceText = driverLocation
      ? `${calculateDistance(driverLocation.lat, driverLocation.lng, destLat, destLng)} km`
      : '—';

    return (
      <View style={styles.orderCard}>
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <Text style={styles.shopName} numberOfLines={1}>
              {item.customer.restaurantName || item.customer.name}
            </Text>
            <Text style={styles.orderId}>#{item.id.slice(-6).toUpperCase()}</Text>
          </View>
          <View style={styles.distanceBadge}>
            <Ionicons name="navigate" size={11} color={COLORS.textMuted} style={{ marginRight: 4 }} />
            <Text style={styles.distanceText}>{distanceText}</Text>
          </View>
        </View>

        {/* Map */}
        <TouchableOpacity
          style={styles.mapContainer}
          onPress={() => openNativeMaps(destLat, destLng, item.customer.restaurantName)}
          activeOpacity={0.85}
        >
          <MapView
            style={styles.map}
            pitchEnabled={false} rotateEnabled={false}
            scrollEnabled={false} zoomEnabled={false}
            initialRegion={{ latitude: destLat, longitude: destLng, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
          >
            <Marker coordinate={{ latitude: destLat, longitude: destLng }}>
              <Ionicons name="location" size={32} color={COLORS.zomato} />
            </Marker>
          </MapView>
          <View style={styles.mapOverlay}>
            <Ionicons name="map" size={12} color="#fff" />
            <Text style={styles.mapOverlayText}>Tap for Directions</Text>
          </View>
        </TouchableOpacity>

        {/* Info Row */}
        <View style={styles.infoRow}>
          <View style={{ flex: 1, marginRight: 12 }}>
            <View style={styles.addressRow}>
              <Ionicons name="location-outline" size={13} color={COLORS.textHint} style={{ marginTop: 1 }} />
              <Text style={styles.infoText} numberOfLines={2}>{item.customer.address}</Text>
            </View>
            <Text style={styles.orderAmount}>Rs. {item.totalAmount}</Text>
          </View>
          <TouchableOpacity
            style={styles.viewItemsBtn}
            onPress={() => navigation.navigate('OrderDetails', { order: item })}
          >
            <Ionicons name="bag-outline" size={14} color={COLORS.textMuted} />
            <Text style={styles.viewItemsText}>{item.items?.length ?? 0} Items</Text>
            <Ionicons name="chevron-forward" size={13} color={COLORS.textHint} />
          </TouchableOpacity>
        </View>

        {/* Divider */}
        <View style={styles.cardDivider} />

        {/* Action Row */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.callBtn}
            onPress={() => Linking.openURL(`tel:${item.customer.phone}`)}
          >
            <Ionicons name="call-outline" size={16} color={COLORS.text} />
            <Text style={styles.callText}>Call</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dropBtn}
            onPress={() => setSelectedOrder(item)}
          >
            <Ionicons name="shield-checkmark" size={15} color="#fff" />
            <Text style={styles.dropText}>Complete Drop-Off</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (initialLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={COLORS.zomato} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.appName}>Restroly</Text>
          <Text style={styles.headerTitle}>
            Active Orders<Text style={{ color: COLORS.zomato }}>.</Text>
          </Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countNum}>{remainingCount}</Text>
          <Text style={styles.countLabel}>pending</Text>
        </View>
      </View>

      <FlatList
        data={orders}
        renderItem={renderOrder}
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
          !refreshing ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconRing}>
                <Ionicons name="bicycle-outline" size={36} color={COLORS.zomato} />
              </View>
              <Text style={styles.emptyTitle}>All Clear!</Text>
              <Text style={styles.emptyText}>No active deliveries right now.</Text>
            </View>
          ) : null
        }
      />

      {/* OTP Modal */}
      <Modal visible={!!selectedOrder} transparent animationType="fade">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalBg}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalIconRing}>
              <Ionicons name="lock-closed" size={22} color={COLORS.zomato} />
            </View>
            <Text style={styles.modalTitle}>Verify Drop-Off</Text>
            <Text style={styles.modalSub}>
              Get the OTP from{' '}
              <Text style={{ fontWeight: '800', color: COLORS.text }}>
                {selectedOrder?.customer.name}
              </Text>{' '}
              to confirm delivery.
            </Text>
            <TextInput
              style={styles.otpInput}
              placeholder="0 0 0 0"
              placeholderTextColor={COLORS.zomatoMid}
              keyboardType="number-pad"
              maxLength={4}
              value={otpInput}
              onChangeText={setOtpInput}
              autoFocus
            />
            <TouchableOpacity style={styles.verifyBtn} onPress={handleVerifyOTP} disabled={isVerifying}>
              {isVerifying
                ? <ActivityIndicator color="#fff" />
                : <Text style={styles.verifyText}>Verify & Complete</Text>
              }
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => { setSelectedOrder(null); setOtpInput(''); Keyboard.dismiss(); }}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },

  header: {
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 10 : 10,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  appName: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.zomato,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.zomato,
    letterSpacing: -0.5,
  },
  countBadge: {
    backgroundColor: COLORS.zomatoLight,
    borderWidth: 1.5,
    borderColor: COLORS.zomatoMid,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignItems: 'center',
  },
  countNum: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.zomato,
    letterSpacing: -0.5,
  },
  countLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.zomato,
    letterSpacing: 0.3,
    textTransform: 'uppercase',
  },

  listContent: { padding: 16, paddingBottom: 40 },

  orderCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 14,
  },
  shopName: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
  },
  orderId: {
    fontSize: 11.5,
    fontWeight: '600',
    color: COLORS.textHint,
    marginTop: 3,
    letterSpacing: 0.5,
  },
  distanceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.success,
    letterSpacing: -0.2,
  },

  mapContainer: {
    height: 130,
    width: '100%',
    position: 'relative',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  map: { ...StyleSheet.absoluteFillObject },
  mapOverlay: {
    position: 'absolute',
    bottom: 10,
    alignSelf: 'center',
    backgroundColor: COLORS.text,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  mapOverlayText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },

  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 12,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    marginBottom: 6,
  },
  infoText: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    fontWeight: '500',
    flex: 1,
    lineHeight: 18,
  },
  orderAmount: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  viewItemsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  viewItemsText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.zomato,
  },

  cardDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },

  actionRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 0.32,
  },
  callText: {
    color: COLORS.text,
    fontWeight: '800',
    fontSize: 13,
  },
  dropBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    backgroundColor: COLORS.success,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 0.68,
  },
  dropText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 13,
    letterSpacing: -0.2,
  },

  emptyState: { alignItems: 'center', justifyContent: 'center', marginTop: 80 },
  emptyIconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.zomatoLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  emptyText: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textHint,
  },

  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.8)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.card,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
  },
  modalIconRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.zomatoLight,
    borderWidth: 2,
    borderColor: COLORS.zomatoMid,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  modalSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 19,
    fontWeight: '500',
  },
  otpInput: {
    width: '100%',
    backgroundColor: COLORS.zomatoLight,
    borderWidth: 2,
    borderColor: COLORS.zomato,
    borderRadius: 14,
    fontSize: 30,
    fontWeight: '900',
    color: COLORS.zomato,
    textAlign: 'center',
    letterSpacing: 18,
    paddingVertical: 14,
    marginBottom: 16,
  },
  verifyBtn: {
    width: '100%',
    backgroundColor: COLORS.zomato,
    padding: 15,
    borderRadius: 14,
    alignItems: 'center',
  },
  verifyText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  cancelBtn: { marginTop: 14, padding: 8 },
  cancelText: { color: COLORS.textHint, fontWeight: '700', fontSize: 14 },
});