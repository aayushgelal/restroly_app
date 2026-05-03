import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons'; // Native Expo icons

// Screens
import LoginScreen from './screens/LoginScreen';
import SetupScreen from './screens/SetupScreen';
import DriverScreen from './screens/DriverScreen';
import HomeScreen from './screens/HomeScreen';
import CartScreen from './screens/CartScreen';
import OrdersScreen from './screens/OrdersScreen';
import ProfileScreen from './screens/ProfileScreen';
import { Platform } from 'react-native';
import SignupScreen from './screens/SignupScreen';
import OrderDetailsScreen from './screens/OrderDetailsScreen';
import DriverHistoryScreen from './screens/DeliveryHistoryScreen';
import DriverProfileScreen from './screens/DriverProfileScreen';

const tabBarStyle = { 
  paddingBottom: Platform.OS === 'ios' ? 20 : 50, 
  height: Platform.OS === 'ios' ? 85 : 90, 
  backgroundColor: '#fff',
  borderTopWidth: 1,
  borderTopColor: '#E5E7EB'
};
// 1. Define Tab Navigator (For Customers)
const Tab = createBottomTabNavigator();

const DriverTab = createBottomTabNavigator();

// 1. The Driver's Custom Bottom Nav Bar
function DriverTabs() {
  return (
    <DriverTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#E23744', // Zomato Red
        tabBarInactiveTintColor: '#9CA3AF',
        tabBarStyle: {
          paddingBottom: Platform.OS === 'ios' ? 20 : 10,
          height: Platform.OS === 'ios' ? 85 : 70,
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E7EB',
        },
      }}
    >
      <DriverTab.Screen 
        name="Active" 
        component={DriverScreen} 
        options={{ tabBarIcon: ({ color }) => <Ionicons name="bicycle" size={24} color={color} /> }} 
      />
      <DriverTab.Screen 
        name="Delivered" 
        component={DriverHistoryScreen} 
        options={{ tabBarIcon: ({ color }) => <Ionicons name="checkmark-done-circle" size={24} color={color} /> }} 
      />
      <DriverTab.Screen 
        name="Profile" 
        component={DriverProfileScreen} 
        options={{ tabBarIcon: ({ color }) => <Ionicons name="person" size={24} color={color} /> }} 
      />
    </DriverTab.Navigator>
  );
}

function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#E23744', // Zomato Red
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: tabBarStyle,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'help-outline';

          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Cart') iconName = focused ? 'cart' : 'cart-outline';
          else if (route.name === 'Orders') iconName = focused ? 'receipt' : 'receipt-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// 2. Define Root Stack (Wraps Auth, Setup, Driver, and Tabs)
export type RootStackParamList = {
  Login: undefined;
  Setup: undefined;
  CustomerTabs: undefined; // The new main destination for customers
  DriverHome: undefined;
  Signup: undefined;
  DriverTabs: undefined;
  OrderDetails: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Setup" component={SetupScreen} />
        {/* We route customers to the Tabs now, not the raw Home screen */}
        <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
        <Stack.Screen name="Signup" component={SignupScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="DriverTabs" component={DriverTabs} />
        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}