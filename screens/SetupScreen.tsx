import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, Alert, Keyboard, Platform, StatusBar 
} from 'react-native';
import PagerView from 'react-native-pager-view';
import MapView from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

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

export default function SetupScreen({ navigation }: any) {
  const pagerRef = useRef<PagerView>(null);
  const mapRef = useRef<MapView>(null);
  const [step, setStep] = useState(0);
  const [mapType, setMapType] = useState<'standard' | 'satellite'>('standard');

  const [phone, setPhone] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [address, setAddress] = useState('Move map to pinpoint your shop');
  const [region, setRegion] = useState({ latitude: 27.7172, longitude: 85.3240, latitudeDelta: 0.005, longitudeDelta: 0.005 });
  const [pref, setPref] = useState('DAILY');

  useEffect(() => {
    if (searchQuery.trim().length > 2) {
      const delaySearch = setTimeout(() => fetchPlaces(searchQuery.replace(/\s+/g, '')), 500);
      return () => clearTimeout(delaySearch);
    } else { setSuggestions([]); }
  }, [searchQuery]);

  const saveProfile = async () => {
    if (!phone || !address) return Alert.alert("Error", "Please provide a phone number and pinpoint your location.");
    try {
      const userStr = await AsyncStorage.getItem('user_data');
      if (!userStr) return;
      const user = JSON.parse(userStr);
      
      const response = await fetch('http://192.168.1.76:3000/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, phone, address, latitude: region.latitude, longitude: region.longitude, deliveryPreference: pref }),
      });

      if (!response.ok) throw new Error('Failed to save profile');
      const data = await response.json();
      await AsyncStorage.setItem('user_data', JSON.stringify(data.user));
      navigation.replace('CustomerTabs');
    } catch (error: any) {
      Alert.alert("Save Failed", "Could not connect to server.");
    }
  };

  const fetchPlaces = async (text: string) => {
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text)}&countrycodes=np&format=json&limit=5`);
      setSuggestions(await res.json());
    } catch (e) { console.log(e); }
  };

  const handleLocateMe = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return Alert.alert('Permission Denied', 'Allow location access.');
    let location = await Location.getCurrentPositionAsync({});
    mapRef.current?.animateToRegion({ ...region, latitude: location.coords.latitude, longitude: location.coords.longitude }, 1000);
  };

  const handleSelectPlace = (place: any) => {
    Keyboard.dismiss(); setSuggestions([]); setSearchQuery('');
    mapRef.current?.animateToRegion({ ...region, latitude: parseFloat(place.lat), longitude: parseFloat(place.lon) }, 1000);
  };

  const handleRegionChangeComplete = async (newRegion: any) => {
    setRegion(newRegion);
    try {
      let result = await Location.reverseGeocodeAsync({ latitude: newRegion.latitude, longitude: newRegion.longitude });
      if (result.length > 0) {
        const item = result[0];
        setAddress(`${item.name || ''}, ${item.street || ''}, ${item.city || ''}`.replace(/^, /, '').replace(/, ,/g, ',') || 'Location pinned');
      }
    } catch (e) {}
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.appName}>Setup<Text style={{color: COLORS.zomato}}>.</Text></Text>
        <View style={styles.stepBadge}>
          <Text style={styles.stepText}>Step {step + 1} of 3</Text>
        </View>
      </View>

      <PagerView style={styles.pager} initialPage={0} ref={pagerRef} scrollEnabled={false} onPageSelected={(e) => setStep(e.nativeEvent.position)}>
        
        {/* STEP 1: CONTACT */}
        <View key="1" style={styles.contentPadding}>
          <Text style={styles.cardTitle}>Primary Contact</Text>
          <Text style={styles.cardSub}>We'll use this to coordinate deliveries.</Text>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Phone Number</Text>
            <TextInput style={styles.input} placeholder="e.g. 9800000000" placeholderTextColor={COLORS.textHint} keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
          </View>
          <TouchableOpacity style={styles.primaryBtn} onPress={() => pagerRef.current?.setPage(1)}>
            <Text style={styles.primaryBtnText}>Continue to Map</Text>
            <Ionicons name="arrow-forward" size={18} color="#fff" style={{marginLeft: 8}} />
          </TouchableOpacity>
        </View>

        {/* STEP 2: MAP */}
        <View key="2" style={styles.mapCard}>
          <MapView ref={mapRef} style={styles.fullMap} mapType={mapType} initialRegion={region} onRegionChangeComplete={handleRegionChangeComplete} />

          <View style={styles.rightControls}>
            <TouchableOpacity style={styles.mapControlBtn} onPress={() => setMapType(mapType === 'standard' ? 'satellite' : 'standard')}>
              <Ionicons name={mapType === 'standard' ? "earth" : "map"} size={24} color={COLORS.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.mapControlBtn} onPress={handleLocateMe}>
              <Ionicons name="locate" size={24} color={COLORS.zomato} />
            </TouchableOpacity>
          </View>

          <View style={styles.fixedPinContainer} pointerEvents="none">
             <Ionicons name="location" size={54} color={COLORS.zomato} />
             <View style={styles.pinShadow} />
          </View>

          <View style={styles.searchWrapper}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color={COLORS.textHint} />
              <TextInput style={styles.searchInput} placeholder="Search shop area..." placeholderTextColor={COLORS.textHint} value={searchQuery} onChangeText={setSearchQuery} />
            </View>
            {suggestions.length > 0 && (
              <View style={styles.suggestionBox}>
                {suggestions.map((item, i) => (
                  <TouchableOpacity key={i} style={styles.suggestionItem} onPress={() => handleSelectPlace(item)}>
                    <Ionicons name="location-outline" size={16} color={COLORS.textMuted} style={{marginRight: 8}} />
                    <Text style={styles.suggestionText} numberOfLines={1}>{item.display_name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          <View style={styles.addressOverlay}>
            <Text style={styles.addressLabel}>CONFIRM PINNED LOCATION</Text>
            <TextInput style={styles.addressEditableInput} value={address} onChangeText={setAddress} multiline />
            <TouchableOpacity style={styles.confirmMapBtn} onPress={() => pagerRef.current?.setPage(2)}>
              <Text style={styles.primaryBtnText}>Confirm Location</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* STEP 3: SCHEDULE */}
        <View key="3" style={styles.contentPadding}>
          <Text style={styles.cardTitle}>Delivery Routine</Text>
          <Text style={styles.cardSub}>How often do you usually restock?</Text>
          <View style={styles.optionsGrid}>
            {['DAILY', 'WEEKLY', 'CUSTOM'].map(o => (
              <TouchableOpacity key={o} style={[styles.optionBtn, pref === o && styles.optionSelected]} onPress={() => setPref(o)}>
                <Text style={[styles.optionText, pref === o && styles.optionTextSelected]}>{o}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={[styles.primaryBtn, {marginTop: 20}]} onPress={saveProfile}>
            <Text style={styles.primaryBtnText}>Complete Setup</Text>
            <Ionicons name="checkmark-circle" size={20} color="#fff" style={{marginLeft: 8}} />
          </TouchableOpacity>
        </View>
      </PagerView>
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
  appName: { fontSize: 26, fontWeight: '900', color: COLORS.zomato, letterSpacing: -0.6 },
  stepBadge: { backgroundColor: COLORS.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
  stepText: { fontSize: 13, fontWeight: '800', color: COLORS.textMuted },
  
  pager: { flex: 1 },
  contentPadding: { padding: 24 },
  cardTitle: { fontSize: 28, fontWeight: '900', color: COLORS.zomato, letterSpacing: -0.5, marginBottom: 8 },
  cardSub: { fontSize: 15, color: COLORS.textMuted, fontWeight: '500', marginBottom: 32 },
  
  inputGroup: { marginBottom: 32 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 16, fontSize: 16, fontWeight: '600', color: COLORS.text },
  
  primaryBtn: { flexDirection: 'row', backgroundColor: COLORS.zomato, padding: 18, borderRadius: 14, alignItems: 'center', justifyContent: 'center', elevation: 4, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: {width:0, height:4} },
  primaryBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },

  mapCard: { flex: 1 },
  fullMap: { ...StyleSheet.absoluteFillObject },
  
  rightControls: { position: 'absolute', right: 16, top: 80, gap: 12, zIndex: 25 },
  mapControlBtn: { backgroundColor: COLORS.card, padding: 12, borderRadius: 14, elevation: 6, shadowOpacity: 0.15, shadowRadius: 10, alignItems: 'center' },

  fixedPinContainer: { position: 'absolute', top: '50%', left: '50%', marginLeft: -27, marginTop: -54, alignItems: 'center', zIndex: 10 },
  pinShadow: { width: 10, height: 4, backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 5, marginTop: -4 },

  searchWrapper: { position: 'absolute', top: 16, left: 16, right: 16, zIndex: 30 },
  searchContainer: { backgroundColor: COLORS.card, borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, elevation: 6, shadowOpacity: 0.1, shadowRadius: 10 },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 15, fontWeight: '500', color: COLORS.text },
  suggestionBox: { backgroundColor: COLORS.card, borderRadius: 14, marginTop: 8, overflow: 'hidden', elevation: 6 },
  suggestionItem: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: COLORS.background },
  suggestionText: { fontSize: 14, color: COLORS.text, fontWeight: '500', flex: 1 },

  addressOverlay: { position: 'absolute', bottom: 30, left: 16, right: 16, backgroundColor: COLORS.card, padding: 20, borderRadius: 20, elevation: 8, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12 },
  addressLabel: { fontSize: 11, color: COLORS.textHint, fontWeight: '800', marginBottom: 8, letterSpacing: 0.5 },
  addressEditableInput: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 20, padding: 0 },
  confirmMapBtn: { backgroundColor: COLORS.zomato, padding: 16, borderRadius: 14, alignItems: 'center' },

  optionsGrid: { gap: 12 },
  optionBtn: { padding: 18, borderRadius: 14, backgroundColor: COLORS.card, borderWidth: 1.5, borderColor: COLORS.border, alignItems: 'center' },
  optionSelected: { backgroundColor: COLORS.zomatoLight, borderColor: COLORS.zomato },
  optionText: { fontWeight: '700', fontSize: 15, color: COLORS.textMuted },
  optionTextSelected: { color: COLORS.zomato, fontWeight: '800' }
});