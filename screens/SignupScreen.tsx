import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, SafeAreaView, ScrollView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';

type SignupScreenProps = {
  navigation: any;
};

const COLORS = {
    primary: '#E23744', background: '#F5F5F7', card: '#FFFFFF', textDark: '#111827', textMuted: '#6B7280', textHint: '#9CA3AF', border: '#E5E7EB',
  };
const API_URL = 'http://192.168.1.76:3000/api/auth/signup'; 

export default function SignupScreen({ navigation }: SignupScreenProps) {
  const [name, setName] = useState('');
  const [restaurantName, setRestaurantName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async () => {
    if (!name || !restaurantName || !email || !password) {
      return Alert.alert('Missing Fields', 'Please fill out all fields to register your restaurant.');
    }
    
    if (password.length < 6) {
      return Alert.alert('Weak Password', 'Password must be at least 6 characters long.');
    }

    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name, restaurantName, role: 'CUSTOMER' }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Signup failed');

      // Save session and move directly to Setup Screen for map pinning
      await AsyncStorage.setItem('access_token', data.session.access_token);
      await AsyncStorage.setItem('user_data', JSON.stringify(data.user));

      navigation.replace('Setup');
      
    } catch (error: any) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <Text style={styles.title}>Join Restroly<Text style={{color: COLORS.primary}}>.</Text></Text>
          <Text style={styles.subtitle}>Create your restaurant account</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Owner's Full Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Ravi Pandey"
              placeholderTextColor={COLORS.textHint}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Restaurant Name</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Haadi Bistro"
              placeholderTextColor={COLORS.textHint}
              value={restaurantName}
              onChangeText={setRestaurantName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email Address</Text>
            <TextInput
              style={styles.input}
              placeholder="owner@restaurant.com"
              placeholderTextColor={COLORS.textHint}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Min. 6 characters"
              placeholderTextColor={COLORS.textHint}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleSignup} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Create Account</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  keyboardView: { flex: 1 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 40, paddingBottom: 40 },
  title: { fontSize: 36, fontWeight: '900', color: COLORS.primary, letterSpacing: -1 },
  subtitle: { fontSize: 16, color: COLORS.textMuted, marginBottom: 40, fontWeight: '600' },
  
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 16, fontSize: 16, fontWeight: '600', color: COLORS.textDark },
  
  primaryBtn: { backgroundColor: COLORS.primary, padding: 18, borderRadius: 14, alignItems: 'center', marginTop: 12, elevation: 4, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: {width:0, height:4} },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  footerLink: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
});