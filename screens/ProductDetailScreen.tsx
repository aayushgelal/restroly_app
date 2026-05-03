import React from 'react';
import { View, Text, Image, TouchableOpacity, SafeAreaView } from 'react-native';
import { useCart } from '../context/CartContext';

export default function ProductDetailScreen({ navigation }: any) {
  const { addToCart } = ueCart();
  
  // Example Product Data
  const product = { id: '1', name: 'Organic Broccoli', price: 140, unit: 'kg' };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="h-1/2 bg-stone-100 items-center justify-center relative">
        <Text className="text-[120px]">🥦</Text>
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="absolute top-12 left-6 bg-white p-3 rounded-full shadow-lg"
        >
          <ChevronRight className="rotate-180" color="black" />
        </TouchableOpacity>
      </View>

      <View className="flex-1 px-8 pt-8 rounded-t-[48px] -mt-12 bg-white">
        <Text className="text-slate-400 font-bold uppercase tracking-widest text-xs">Vegetables</Text>
        <Text className="text-3xl font-black text-slate-900 mt-2">{product.name}</Text>
        <Text className="text-slate-500 mt-4 leading-6">
          Sourced directly from certified organic farms. Our broccoli is chilled within 2 hours of harvest to maintain crunch and nutrients for your kitchen.
        </Text>

        <View className="mt-8 flex-row items-center justify-between">
          <View>
            <Text className="text-slate-400 font-bold">Price per {product.unit}</Text>
            <Text className="text-3xl font-black text-restroly-red">₹{product.price}</Text>
          </View>
          <View className="flex-row items-center bg-stone-100 rounded-2xl p-2">
            <TouchableOpacity className="h-10 w-10 bg-white rounded-xl items-center justify-center shadow-sm">
               <Text className="text-xl font-bold">-</Text>
            </TouchableOpacity>
            <Text className="mx-4 font-black text-lg">1</Text>
            <TouchableOpacity className="h-10 w-10 bg-white rounded-xl items-center justify-center shadow-sm">
               <Text className="text-xl font-bold">+</Text>
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity 
          onPress={() => {
            addToCart(product);
            navigation.navigate('Cart');
          }}
          className="mt-auto mb-8 bg-restroly-red py-6 rounded-[24px] items-center shadow-xl shadow-red-200"
        >
          <Text className="text-white font-black text-lg uppercase tracking-tight">Add to Kitchen Cart</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}