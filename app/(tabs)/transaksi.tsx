import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import React, { useState, useRef, useEffect, useMemo } from 'react';
import BottomSheet from '@gorhom/bottom-sheet';
import { Colors } from '../../constants/Colors';
import CartSheet from '../../components/transaksi/CartSheet';
import PaymentModal from '../../components/transaksi/PaymentModal';
import { useMenu } from '../../hooks/useMenu';
import { useTransactions } from '../../hooks/useTransactions';

export default function TransaksiScreen() {
  const [activeKategori, setActiveKategori] = useState('Semua');
  const { menus, loading: loadingMenu, fetchAktif } = useMenu();
  const { checkout, loading: loadingCheckout } = useTransactions();
  
  // Cart State
  const [cartItems, setCartItems] = useState<{id:number, nama:string, harga:number, qty:number}[]>([]);
  const sheetRef = useRef<BottomSheet>(null!);
  const [paymentVisible, setPaymentVisible] = useState(false);

  useEffect(() => {
    fetchAktif();
  }, [fetchAktif]);

  const categories = useMemo(() => {
    const cats = ['Semua', ...new Set(menus.map(item => item.kategori))];
    return cats;
  }, [menus]);

  const filteredMenu = useMemo(() => {
    return activeKategori === 'Semua' 
      ? menus 
      : menus.filter(item => item.kategori === activeKategori);
  }, [menus, activeKategori]);

  const handleAddToCart = (item: any) => {
    setCartItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const handleUpdateQty = (id: number, delta: number) => {
    setCartItems(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = item.qty + delta;
        return newQty > 0 ? { ...item, qty: newQty } : item;
      }
      return item;
    }).filter(item => item.id !== id || (item.qty + delta) > 0));
  };

  const handlePaymentSuccess = async (bayar: number, kembalian: number) => {
    try {
      await checkout(cartTotal, bayar, kembalian, cartItems);
      
      setPaymentVisible(false);
      sheetRef.current?.close();
      setCartItems([]);
      
      Alert.alert(
        "Transaksi Berhasil ✅",
        `Total: Rp ${cartTotal.toLocaleString('id-ID')}\nBayar: Rp ${bayar.toLocaleString('id-ID')}\nKembalian: Rp ${kembalian.toLocaleString('id-ID')}`,
        [{ text: "OK Transaksi Baru", style: "default" }]
      );
    } catch (error) {
      Alert.alert("Error", "Gagal menyimpan transaksi");
    }
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + (item.harga * item.qty), 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.surface }}>
      <View className="flex h-full w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        {/* Header */}
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>Transaksi Baru</Text>
          <TouchableOpacity className="p-2 rounded-full bg-slate-100">
            <MaterialIcons name="search" size={24} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Category Filter */}
        <View className="bg-white py-3 border-b border-slate-100">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}>
            {categories.map((kat) => (
              <TouchableOpacity
                key={kat}
                onPress={() => setActiveKategori(kat)}
                className={`px-4 py-2 rounded-full border ${activeKategori === kat ? 'bg-primary border-primary' : 'bg-white border-slate-200'}`}
              >
                <Text 
                  className={`font-semibold text-sm ${activeKategori === kat ? 'text-white' : 'text-slate-600'}`} 
                  style={{ fontFamily: activeKategori === kat ? 'Inter_700Bold' : 'Inter_500Medium' }}
                >
                  {kat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Menu Grid */}
        {loadingMenu && menus.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 120 }}>
            {filteredMenu.length === 0 ? (
              <View className="flex-1 items-center justify-center pt-20">
                <Text className="text-slate-400 font-medium">Menu tidak tersedia</Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap justify-between gap-y-4">
                {filteredMenu.map((item) => (
                  <TouchableOpacity 
                    key={item.id} 
                    onPress={() => handleAddToCart(item)}
                    style={{ width: '48%' }} 
                    className="bg-white rounded-xl p-3 border border-slate-100 shadow-sm"
                  >
                    <View className="h-24 bg-primary/5 rounded-lg mb-3 items-center justify-center">
                      <MaterialIcons name={item.kategori === 'Minuman' ? 'local-drink' : 'fastfood'} size={32} color={Colors.primary} />
                    </View>
                    <Text className="text-slate-900 font-bold mb-1" style={{ fontFamily: 'Inter_700Bold' }} numberOfLines={1}>{item.nama}</Text>
                    <Text className="text-primary font-bold" style={{ fontFamily: 'Inter_700Bold' }}>Rp {item.harga.toLocaleString('id-ID')}</Text>
                    
                    <View className="absolute top-3 right-3 bg-white/80 rounded-full p-1 opacity-50">
                       <MaterialIcons name="add-circle" size={24} color={Colors.primary} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </ScrollView>
        )}

        {/* Cart Summary Floating Bar */}
        {cartCount > 0 && (
          <View className="absolute bottom-4 left-4 right-4 bg-slate-900 rounded-2xl p-4 flex-row items-center justify-between shadow-lg z-50">
            <View className="flex-row items-center gap-3">
              <View className="bg-primary h-10 w-10 rounded-full items-center justify-center">
                <Text className="text-white font-bold" style={{ fontFamily: 'Inter_700Bold' }}>{cartCount}</Text>
              </View>
              <View>
                <Text className="text-slate-300 text-xs" style={{ fontFamily: 'Inter_500Medium' }}>Total Pesanan</Text>
                <Text className="text-white text-lg font-bold" style={{ fontFamily: 'Inter_700Bold' }}>Rp {cartTotal.toLocaleString('id-ID')}</Text>
              </View>
            </View>
            <TouchableOpacity 
              onPress={() => sheetRef.current?.expand()}
              className="flex-row items-center gap-1 bg-white/10 px-4 py-2 rounded-xl"
            >
              <Text className="text-white font-bold" style={{ fontFamily: 'Inter_600SemiBold' }}>Keranjang</Text>
              <MaterialIcons name="chevron-right" size={20} color="white" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      <CartSheet 
        sheetRef={sheetRef}
        cartItems={cartItems}
        onClose={() => sheetRef.current?.close()}
        onUpdateQty={handleUpdateQty}
        onPay={() => {
          sheetRef.current?.close();
          setTimeout(() => setPaymentVisible(true), 300);
        }}
      />

      <PaymentModal 
        visible={paymentVisible}
        totalPesanan={cartTotal}
        onClose={() => setPaymentVisible(false)}
        onSuccess={handlePaymentSuccess}
      />
    </SafeAreaView>
  );
}
