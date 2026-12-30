import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResolvedSafeInsets } from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { CartItem } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface SaveToCartModalProps {
  visible: boolean;
  cartItems: ReadonlyArray<CartItem>;
  saving: boolean;
  defaultLabel: string;
  onClose: () => void;
  onConfirm: (label: string, catatan: string) => Promise<void>;
}

const TABLE_PRESETS = [
  'Meja 1',
  'Meja 2',
  'Meja 3',
  'Meja 4',
  'Meja 5',
  'Bungkus',
] as const;

export default function SaveToCartModal({
  visible,
  cartItems,
  saving,
  defaultLabel,
  onClose,
  onConfirm,
}: Readonly<SaveToCartModalProps>) {
  const insets = useResolvedSafeInsets();
  const [label, setLabel] = useState(defaultLabel);
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    if (visible) {
      setLabel(defaultLabel);
      setCatatan('');
    }
  }, [defaultLabel, visible]);

  const total = cartItems.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => {
        if (!saving) {
          onClose();
        }
      }}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: Colors.surface }}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 12}
      >
        <View
          className="flex-1 bg-slate-50"
          style={{ paddingTop: insets.top }}
        >
          <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm">
            <View>
              <Text
                className="text-xl font-bold text-slate-900"
                style={{ fontFamily: Fonts.bold }}
              >
                Simpan ke Cart
              </Text>
              <Text
                className="text-xs text-slate-400"
                style={{ fontFamily: Fonts.medium }}
              >
                Simpan sebagai transaksi belum dibayar
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={saving}
              className="p-2 bg-slate-100 rounded-full"
            >
              <MaterialIcons
                name="close"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            className="flex-1 p-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 mb-5 flex-row items-center justify-between">
              <View>
                <Text
                  className="text-[10px] uppercase text-amber-800 font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Total Tagihan ({totalQty} Item)
                </Text>
                <Text
                  className="text-2xl font-bold text-slate-900 mt-0.5"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {formatRupiah(total)}
                </Text>
              </View>
              <View className="h-11 w-11 rounded-2xl bg-amber-100 items-center justify-center">
                <MaterialIcons
                  name="pending-actions"
                  size={24}
                  color={Colors.primaryDark}
                />
              </View>
            </View>

            <View className="mb-5">
              <Text
                className="text-slate-700 font-bold text-sm mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Nama Pelanggan / Nomor Meja
              </Text>
              <View className="flex-row flex-wrap gap-2 mb-3">
                {TABLE_PRESETS.map((preset) => {
                  const isActive = label.trim() === preset;
                  return (
                    <TouchableOpacity
                      key={preset}
                      disabled={saving}
                      onPress={() => setLabel(preset)}
                      className={`px-3.5 py-2 rounded-full border ${
                        isActive
                          ? 'bg-primary border-primary'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs ${
                          isActive ? 'text-white' : 'text-slate-700'
                        }`}
                        style={{
                          fontFamily: isActive ? Fonts.bold : Fonts.medium,
                        }}
                      >
                        {preset}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="Contoh: Meja 2 / Pak Budi"
                  value={label}
                  onChangeText={setLabel}
                  editable={!saving}
                  maxLength={40}
                  className="text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-6">
              <Text
                className="text-slate-700 font-bold text-sm mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Catatan Pesanan (Opsional)
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="Contoh: Pisah kuah, tidak pakai daun bawang"
                  value={catatan}
                  onChangeText={setCatatan}
                  editable={!saving}
                  maxLength={120}
                  className="text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>
          </ScrollView>

          <View
            className="px-4 pt-4 bg-white border-t border-slate-100"
            style={{ paddingBottom: Math.max(insets.bottom + 12, 24) }}
          >
            <TouchableOpacity
              disabled={saving || cartItems.length === 0}
              onPress={() => {
                void onConfirm(label.trim() || defaultLabel, catatan.trim());
              }}
              className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-sm ${
                saving || cartItems.length === 0 ? 'bg-slate-300' : 'bg-primary'
              }`}
            >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons
                    name="add-shopping-cart"
                    size={22}
                    color="white"
                  />
                  <Text
                    className="text-white font-bold text-base"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    SIMPAN KE CART
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
