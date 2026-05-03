import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, 
  Platform, StatusBar, ScrollView, Switch
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// Exact same color palette
const COLORS = {
  zomato: '#E23744',
  zomatoLight: '#FFF0F1',
  background: '#F5F5F7',
  card: '#FFFFFF',
  text: '#1F2937',
  textMuted: '#6B7280',
  textHint: '#9CA3AF',
  border: '#E5E7EB',
  success: '#10B981',
  successLight: '#DEF7EC',
  warning: '#F59E0B'
};

export default function DriverProfileScreen({ navigation }: any) {
  const [driverName, setDriverName] = useState('Driver');
  const [driverPhone, setDriverPhone] = useState('');
  const [isOnline, setIsOnline] = useState(true); // Mock status toggle

  useEffect(() => {
    AsyncStorage.getItem('user_data').then(data => {
      if(data) {
        const user = JSON.parse(data);
        setDriverName(user.name || 'Driver');
        setDriverPhone(user.phone || 'No phone added');
      }
    });
  }, []);

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.getParent()?.replace('Login');
  };

  const renderMenuItem = (icon: any, title: string, subtitle?: string) => (
    <TouchableOpacity style={styles.menuItem}>
      <View style={styles.menuIconBox}>
        <Ionicons name={icon} size={20} color={COLORS.textMuted} />
      </View>
      <View style={styles.menuTextContainer}>
        <Text style={styles.menuTitle}>{title}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textHint} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Premium Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile<Text style={{color: COLORS.zomato}}>.</Text></Text>
        <View style={styles.statusToggle}>
          <Text style={styles.statusText}>{isOnline ? 'Online' : 'Offline'}</Text>
          <Switch 
            value={isOnline} 
            onValueChange={setIsOnline} 
            trackColor={{ false: COLORS.border, true: COLORS.successLight }}
            thumbColor={isOnline ? COLORS.success : '#f4f3f4'}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Main Identity Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarLetter}>{driverName.charAt(0).toUpperCase()}</Text>
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
            </View>
          </View>
          
          <Text style={styles.name}>{driverName}</Text>
          <Text style={styles.phone}>{driverPhone}</Text>
          
          <View style={styles.pillContainer}>
            <View style={styles.pill}>
              <Text style={styles.pillText}>ID: RESTRO-D829</Text>
            </View>
          </View>
        </View>

        {/* Quick Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Ionicons name="star" size={24} color={COLORS.warning} />
            <Text style={styles.statValue}>4.9</Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="bicycle" size={24} color={COLORS.zomato} />
            <Text style={styles.statValue}>842</Text>
            <Text style={styles.statLabel}>Deliveries</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="time" size={24} color={COLORS.success} />
            <Text style={styles.statValue}>1.2y</Text>
            <Text style={styles.statLabel}>Tenure</Text>
          </View>
        </View>

        {/* Settings Menu */}
        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.menuContainer}>
          {renderMenuItem("bicycle-outline", "Vehicle Details", "Honda Dio (BA 20 PA 1234)")}
          {renderMenuItem("wallet-outline", "Earnings & Payouts", "Manage bank details")}
          {renderMenuItem("headset-outline", "Driver Support", "Help with active orders")}
          {renderMenuItem("settings-outline", "App Settings", "Language, Notifications")}
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={COLORS.zomato} style={{marginRight: 8}} />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>App Version 1.0.2</Text>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  
  header: { 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 10 : 10,
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: COLORS.card,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderBottomWidth: 1, borderBottomColor: COLORS.border 
  },
  headerTitle: { fontSize: 28, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  statusToggle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusText: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  
  content: { padding: 16, paddingBottom: 40 },
  
  // Profile Card
  profileCard: { backgroundColor: COLORS.card, borderRadius: 20, padding: 24, alignItems: 'center', marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatarLetter: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.text, color: '#fff', fontSize: 36, fontWeight: '900', textAlign: 'center', lineHeight: 80, overflow: 'hidden' },
  verifiedBadge: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#fff', borderRadius: 12, padding: 2 },
  name: { fontSize: 24, fontWeight: '900', color: COLORS.text, letterSpacing: -0.5 },
  phone: { fontSize: 14, color: COLORS.textMuted, fontWeight: '500', marginTop: 4, marginBottom: 16 },
  pillContainer: { flexDirection: 'row', gap: 8 },
  pill: { backgroundColor: COLORS.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border },
  pillText: { fontSize: 11, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 0.5 },

  // Stats Row
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, marginBottom: 24 },
  statBox: { flex: 1, backgroundColor: COLORS.card, padding: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  statValue: { fontSize: 20, fontWeight: '900', color: COLORS.text, marginTop: 8, marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },

  // Settings Menu
  sectionTitle: { fontSize: 18, fontWeight: '900', color: COLORS.text, marginLeft: 4, marginBottom: 12, letterSpacing: -0.3 },
  menuContainer: { backgroundColor: COLORS.card, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', marginBottom: 24 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.background },
  menuIconBox: { width: 40, height: 40, borderRadius: 10, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuTextContainer: { flex: 1 },
  menuTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 2 },
  menuSubtitle: { fontSize: 12, color: COLORS.textMuted, fontWeight: '500' },

  // Logout
  logoutBtn: { flexDirection: 'row', justifyContent: 'center', backgroundColor: COLORS.zomatoLight, padding: 16, borderRadius: 16, alignItems: 'center' },
  logoutText: { color: COLORS.zomato, fontWeight: '900', fontSize: 16 },
  
  versionText: { textAlign: 'center', marginTop: 24, fontSize: 12, fontWeight: '600', color: COLORS.textHint }
});