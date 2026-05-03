import React, { useState, useEffect } from 'react';
import { 
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity, TextInput, 
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StatusBar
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
};

const API_URL = 'http://192.168.1.76:3000/api/user/profile';

export default function ProfileScreen({ navigation }: any) {
  const [userId, setUserId] = useState('');
  const [name, setName] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const userStr = await AsyncStorage.getItem('user_data');
    if (userStr) {
      const user = JSON.parse(userStr);
      setUserId(user.id);
      setName(user.name || '');
      setRestaurantName(user.restaurantName || '');
      setPhone(user.phone || '');
      setAddress(user.address || 'No location set');
    }
  };

  const handleUpdateProfile = async () => {
    setIsSaving(true);
    try {
      const response = await fetch(API_URL, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, name, restaurantName, phone }),
      });

      if (!response.ok) throw new Error('Failed to update profile');
      const data = await response.json();
      await AsyncStorage.setItem('user_data', JSON.stringify(data.user));
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Could not save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await AsyncStorage.clear();
    navigation.getParent()?.replace('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.subHeader}>Manage your account and preferences</Text>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Personal Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Enter your name" placeholderTextColor={COLORS.textHint} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Restaurant Name</Text>
              <TextInput style={styles.input} value={restaurantName} onChangeText={setRestaurantName} placeholder="E.g. Haadi Bistro" placeholderTextColor={COLORS.textHint} />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="98XXXXXXXX" placeholderTextColor={COLORS.textHint} />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Delivery Location</Text>
            <View style={styles.locationBox}>
              <Ionicons name="location" size={24} color={COLORS.zomato} style={{marginRight: 12}} />
              <Text style={styles.addressText} numberOfLines={2}>{address}</Text>
            </View>
            <TouchableOpacity style={styles.locationBtn} onPress={() => navigation.getParent()?.navigate('Setup')}>
              <Text style={styles.locationBtnText}>Update Map Location</Text>
              <Ionicons name="map-outline" size={16} color={COLORS.zomato} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateProfile} disabled={isSaving}>
            {isSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Changes</Text>}
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.zomato} style={{marginRight: 8}} />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: { 
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + 10 : 10,
    paddingHorizontal: 20, paddingBottom: 16, backgroundColor: COLORS.card, 
    borderBottomWidth: 1, borderBottomColor: COLORS.border 
  },
  headerTitle: { fontSize: 28, fontWeight: '900', color: COLORS.zomato, letterSpacing: -0.6 },
  subHeader: { fontSize: 13, fontWeight: '500', color: COLORS.textHint, marginTop: 2 },
  content: { padding: 16, paddingBottom: 100 },
  
  section: { backgroundColor: COLORS.card, padding: 20, borderRadius: 16, marginBottom: 16, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 20, letterSpacing: -0.3 },
  
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 14, fontSize: 15, fontWeight: '600', color: COLORS.text },
  
  locationBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.background, padding: 16, borderRadius: 12, marginBottom: 16 },
  addressText: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '600', lineHeight: 20 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.zomatoLight, padding: 14, borderRadius: 12, gap: 6 },
  locationBtnText: { color: COLORS.zomato, fontWeight: '800', fontSize: 14 },
  
  saveBtn: { backgroundColor: COLORS.zomato, padding: 16, borderRadius: 14, alignItems: 'center', marginBottom: 16, elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8, shadowOffset: {width:0, height:4} },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  
  logoutBtn: { flexDirection: 'row', justifyContent: 'center', backgroundColor: COLORS.zomatoLight, padding: 16, borderRadius: 14, alignItems: 'center' },
  logoutText: { color: COLORS.zomato, fontWeight: '800', fontSize: 16 },
});