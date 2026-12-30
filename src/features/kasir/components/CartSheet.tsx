import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import React, { useCallback, useMemo } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResolvedSafeInsets } from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { CartItem } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface CartSheetProps {
  sheetRef: React.RefObject<BottomSheet | null>;
  cartItems: CartItem[];
  onClose: () => void;
  onPay: () => void;
  onSaveToCart: () => void;
  onClearCart: () => void;
  onUpdateQty: (id: number, delta: number) => void;
}

export default function CartSheet({
  sheetRef,
  cartItems,
  onClose,
  onPay,
  onSaveToCart,
  onClearCart,
  onUpdateQty,
}: Readonly<CartSheetProps>) {
  const insets = useResolvedSafeInsets();
  const snapPoints = useMemo(() => ['58%', '88%'], []);

  const total = cartItems.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={0}
        opacity={0.5}
      />
    ),
    []
  );

  const handleConfirmClear = () => {
    Alert.alert('Kosongkan Keranjang', 'Hapus seluruh pesanan dari keranjang?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Kosongkan',
        style: 'destructive',
        onPress: () => {
          onClearCart();
          sheetRef.current?.close();
        },
      },
    ]);
  };

  return (
    <BottomSheet
      ref={sheetRef}
      index={-1}
      snapPoints={snapPoints}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      handleIndicatorStyle={{ backgroundColor: Colors.border, width: 40 }}
      backgroundStyle={{ backgroundColor: Colors.surface, borderRadius: 32 }}
    >
      <View className="flex-1 px-4 pb-4">
        <View className="flex-row items-center justify-between pb-4 pt-2 border-b border-slate-50">
          <View>
            <Text
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Pesanan Anda
            </Text>
            <Text
              className="text-slate-500 text-xs font-medium"
              style={{ fontFamily: Fonts.medium }}
            >
              Total {totalQty} item di keranjang
            </Text>
          </View>

          <View className="flex-row items-center gap-2">
            {cartItems.length > 0 ? (
              <TouchableOpacity
                onPress={handleConfirmClear}
                className="px-3 py-1.5 bg-rose-50 rounded-full flex-row items-center gap-1"
              >
                <MaterialIcons
                  name="delete-sweep"
                  size={16}
                  color={Colors.danger}
                />
                <Text
                  className="text-rose-600 text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Reset
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              onPress={() => {
                sheetRef.current?.close();
                onClose();
              }}
              className="p-2 bg-slate-100 rounded-full"
            >
              <MaterialIcons
                name="keyboard-arrow-down"
                size={24}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {cartItems.length === 0 ? (
          <View className="flex-1 items-center justify-center pt-10">
            <View className="h-20 w-20 bg-slate-50 rounded-full items-center justify-center mb-4">
              <MaterialIcons
                name="shopping-basket"
                size={40}
                color={Colors.border}
              />
            </View>
            <Text
              className="text-slate-400 font-bold text-base"
              style={{ fontFamily: Fonts.bold }}
            >
              Keranjang Kosong
            </Text>
          </View>
        ) : (
          <ScrollView className="flex-1 pt-2" showsVerticalScrollIndicator={false}>
            {cartItems.map((item, index) => (
              <View
                key={item.id}
                className={`flex-row items-center py-4 ${
                  index === cartItems.length - 1 ? '' : 'border-b border-slate-50'
                }`}
              >
                <View className="h-14 w-14 bg-slate-50 rounded-2xl items-center justify-center overflow-hidden border border-slate-100">
                  {item.gambar_url ? (
                    <Image
                      source={{ uri: item.gambar_url }}
                      className="h-full w-full"
                    />
                  ) : (
                    <MaterialIcons
                      name="fastfood"
                      size={26}
                      color={Colors.border}
                    />
                  )}
                </View>

                <View className="flex-1 px-3">
                  <Text
                    className="text-slate-900 font-bold text-base"
                    style={{ fontFamily: Fonts.bold }}
                    numberOfLines={1}
                  >
                    {item.nama}
                  </Text>
                  <Text
                    className="text-slate-500 text-xs mt-0.5"
                    style={{ fontFamily: Fonts.medium }}
                  >
                    {formatRupiah(item.harga)} x {item.qty}
                  </Text>
                  <Text
                    className="text-primary font-bold text-sm mt-0.5"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {formatRupiah(item.harga * item.qty)}
                  </Text>
                </View>

                <View className="flex-row items-center bg-slate-100 rounded-2xl p-1">
                  <TouchableOpacity
                    onPress={() => onUpdateQty(item.id, -1)}
                    className="h-8 w-8 bg-white rounded-xl items-center justify-center shadow-sm"
                  >
                    <MaterialIcons name="remove" size={18} color={Colors.text} />
                  </TouchableOpacity>
                  <Text
                    className="w-8 text-center font-bold text-slate-900"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {item.qty}
                  </Text>
                  <TouchableOpacity
                    onPress={() => onUpdateQty(item.id, 1)}
                    className="h-8 w-8 bg-white rounded-xl items-center justify-center shadow-sm"
                  >
                    <MaterialIcons
                      name="add"
                      size={18}
                      color={Colors.primary}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </ScrollView>
        )}

        {cartItems.length > 0 ? (
          <View
            className="pt-5 border-t border-slate-100"
            style={{ paddingBottom: Math.max(insets.bottom, 12) }}
          >
            <View className="flex-row items-center justify-between mb-5">
              <View>
                <Text
                  className="text-slate-500 font-bold uppercase tracking-tighter text-[10px]"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Total Bayar
                </Text>
                <Text
                  className="text-slate-900 font-bold text-3xl"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {formatRupiah(total)}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-2.5">
              <TouchableOpacity
                onPress={onSaveToCart}
                activeOpacity={0.8}
                className="flex-1 py-4 rounded-2xl flex-row items-center justify-center gap-2 bg-amber-50 border border-amber-300"
              >
                <MaterialIcons
                  name="add-shopping-cart"
                  size={20}
                  color={Colors.primaryDark}
                />
                <Text
                  className="text-amber-900 font-bold text-sm"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Simpan Cart
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={onPay}
                activeOpacity={0.8}
                className="flex-1 py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-lg shadow-primary/30"
                style={{ backgroundColor: Colors.primary }}
              >
                <MaterialIcons name="payment" size={20} color="white" />
                <Text
                  className="text-white font-bold text-sm"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Bayar Sekarang
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>
    </BottomSheet>
  );
}
