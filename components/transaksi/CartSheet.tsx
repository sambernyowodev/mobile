import React, { useCallback, useMemo, useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import BottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

interface CartItem {
  id: number;
  nama: string;
  harga: number;
  qty: number;
}

interface CartSheetProps {
  sheetRef: React.RefObject<BottomSheet>;
  cartItems: CartItem[];
  onClose: () => void;
  onPay: () => void;
  onUpdateQty: (id: number, delta: number) => void;
}

export default function CartSheet({ sheetRef, cartItems, onClose, onPay, onUpdateQty }: CartSheetProps) {
  const snapPoints = useMemo(() => ['50%', '80%'], []);
  
  const total = cartItems.reduce((sum, item) => sum + (item.harga * item.qty), 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const renderBackdrop = useCallback(
    (props: any) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} opacity={0.5} />
    ),
    []
  );

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={{ backgroundColor: Colors.border, width: 40 }}
      backgroundStyle={{ backgroundColor: Colors.surface, borderRadius: 24 }}
    >
      <View className="flex-1 px-4 pb-4">
        {/* Header */}
        <View className="flex-row items-center justify-between pb-4 border-b border-slate-100">
          <View className="flex-row items-center gap-2">
            <MaterialIcons name="shopping-cart" size={24} color={Colors.text} />
            <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>
              Keranjang <Text className="text-primary">({totalQty})</Text>
            </Text>
          </View>
          <TouchableOpacity onPress={onClose} className="p-2 bg-slate-100 rounded-full">
            <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        {cartItems.length === 0 ? (
          <View className="flex-1 items-center justify-center pt-10">
            <MaterialIcons name="remove-shopping-cart" size={48} color={Colors.border} />
            <Text className="text-slate-500 font-medium mt-4 text-center" style={{ fontFamily: 'Inter_500Medium' }}>
              Keranjang masih kosong.{'\n'}Silakan pilih menu terlebih dahulu.
            </Text>
          </View>
        ) : (
          <ScrollView className="flex-1 pt-4" showsVerticalScrollIndicator={false}>
            {cartItems.map((item) => (
              <View key={item.id} className="flex-row items-center justify-between mb-4 border-b border-slate-50 pb-4">
                <View className="flex-1 pr-4">
                  <Text className="text-slate-900 font-bold text-base" style={{ fontFamily: 'Inter_700Bold' }}>{item.nama}</Text>
                  <Text className="text-primary font-bold mt-1" style={{ fontFamily: 'Inter_600SemiBold' }}>
                    Rp {(item.harga * item.qty).toLocaleString('id-ID')}
                  </Text>
                </View>
                
                {/* Stepper */}
                <View className="flex-row items-center bg-slate-50 rounded-xl border border-slate-100 p-1">
                  <TouchableOpacity 
                    onPress={() => onUpdateQty(item.id, -1)}
                    className="h-8 w-8 bg-white rounded-lg items-center justify-center shadow-sm"
                  >
                    <MaterialIcons name="remove" size={16} color={Colors.text} />
                  </TouchableOpacity>
                  <Text className="w-8 text-center font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>
                    {item.qty}
                  </Text>
                  <TouchableOpacity 
                    onPress={() => onUpdateQty(item.id, 1)}
                    className="h-8 w-8 bg-white rounded-lg items-center justify-center shadow-sm"
                  >
                    <MaterialIcons name="add" size={16} color={Colors.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {/* Footer */}
        {cartItems.length > 0 && (
          <View className="pt-4 border-t border-slate-100 pb-safe">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-slate-500 font-bold text-base" style={{ fontFamily: 'Inter_600SemiBold' }}>Total Pembayaran</Text>
              <Text className="text-slate-900 font-bold text-2xl" style={{ fontFamily: 'Inter_700Bold' }}>
                Rp {total.toLocaleString('id-ID')}
              </Text>
            </View>
            
            <TouchableOpacity 
              onPress={onPay}
              className="w-full py-4 rounded-xl flex-row items-center justify-center gap-2 shadow-sm"
              style={{ backgroundColor: Colors.primary }}
            >
              <MaterialIcons name="payment" size={24} color="white" />
              <Text className="text-white font-bold text-lg tracking-wide" style={{ fontFamily: 'Inter_700Bold' }}>
                LANJUT BAYAR
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </BottomSheet>
  );
}
