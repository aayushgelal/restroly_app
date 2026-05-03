import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, SafeAreaView
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../App';

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

const COLORS = {
  primary: '#E23744', background: '#F5F5F7', card: '#FFFFFF', textDark: '#111827', textMuted: '#6B7280', textHint: '#9CA3AF', border: '#E5E7EB',
};

const API_URL = 'http://192.168.1.76:3000/api/auth/login'; 

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) return Alert.alert('Missing Fields', 'Please enter your email and password.');
    setIsLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (!response.ok) throw new Error(data.error || 'Login failed');

      await AsyncStorage.setItem('access_token', data.session.access_token);
      await AsyncStorage.setItem('user_data', JSON.stringify(data.user));

      const user = data.user;
      
      if (user && user.role === 'DRIVER') {
        navigation.replace('DriverTabs'); // Updated to use your new DriverTabs
      } else if (!user.address || user.address.trim() === '' || user.address === 'Pinpoint your location on the map') {
        navigation.replace('Setup');
      } else {
        navigation.replace('CustomerTabs');
      }
    } catch (error: any) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Restroly<Text style={{color: COLORS.primary}}>.</Text></Text>
          <Text style={styles.subtitle}>B2B Restaurant Supply</Text>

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
              placeholder="••••••••"
              placeholderTextColor={COLORS.textHint}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity style={styles.primaryBtn} onPress={handleLogin} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryBtnText}>Sign In</Text>}
          </TouchableOpacity>

          {/* Navigation to Signup */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to Restroly? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Signup' as any)}>
              <Text style={styles.footerLink}>Register your shop</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  keyboardView: { flex: 1, justifyContent: 'center' },
  formContainer: { paddingHorizontal: 24, paddingBottom: 40 },
  title: { fontSize: 42, fontWeight: '900', color: COLORS.primary, textAlign: 'center', letterSpacing: -1 },
  subtitle: { fontSize: 16, color: COLORS.textMuted, textAlign: 'center', marginBottom: 48, fontWeight: '600' },
  
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 12, fontWeight: '800', color: COLORS.textMuted, marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, borderRadius: 14, padding: 16, fontSize: 16, fontWeight: '600', color: COLORS.textDark },
  
  primaryBtn: { backgroundColor: COLORS.primary, padding: 18, borderRadius: 14, alignItems: 'center', marginTop: 12, elevation: 4, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 8, shadowOffset: {width:0, height:4} },
  primaryBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 32 },
  footerText: { color: COLORS.textMuted, fontSize: 14, fontWeight: '600' },
  footerLink: { color: COLORS.primary, fontSize: 14, fontWeight: '800' },
});