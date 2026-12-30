import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useState } from 'react';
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
import QuickCashPad from '@/features/kasir/components/QuickCashPad';
import { usePosPreferences } from '@/services/pos-preferences.service';
import { PaymentMethod } from '@/types/models';
import { formatRupiah } from '@/utils/format';

export interface PaymentConfirmationPayload {
  bayar: number;
  kembalian: number;
  metodePembayaran: PaymentMethod;
  catatan: string;
}

interface PaymentModalProps {
  visible: boolean;
  totalPesanan: number;
  initialCatatan?: string;
  submitting: boolean;
  onClose: () => void;
  onSuccess: (payload: PaymentConfirmationPayload) => Promise<void>;
}

interface PaymentMethodOption {
  id: PaymentMethod;
  label: string;
  icon: 'payments' | 'qr-code-scanner' | 'account-balance';
}

const ALL_PAYMENT_METHODS: ReadonlyArray<PaymentMethodOption> = [
  { id: 'tunai', label: 'Tunai', icon: 'payments' },
  { id: 'qris', label: 'QRIS', icon: 'qr-code-scanner' },
  { id: 'transfer', label: 'Transfer', icon: 'account-balance' },
];

export default function PaymentModal({
  visible,
  totalPesanan,
  initialCatatan = '',
  submitting,
  onClose,
  onSuccess,
}: Readonly<PaymentModalProps>) {
  const insets = useResolvedSafeInsets();
  const { preferences } = usePosPreferences();
  const [bayar, setBayar] = useState(0);
  const [metodePembayaran, setMetodePembayaran] =
    useState<PaymentMethod>('tunai');
  const [catatan, setCatatan] = useState('');

  const availableMethods = useMemo(() => {
    return ALL_PAYMENT_METHODS.filter((m) => {
      if (m.id === 'qris') {
        return preferences.enableQris;
      }
      if (m.id === 'transfer') {
        return preferences.enableTransfer;
      }
      return true;
    });
  }, [preferences.enableQris, preferences.enableTransfer]);

  useEffect(() => {
    if (visible) {
      setBayar(0);
      setMetodePembayaran('tunai');
      setCatatan(initialCatatan);
    }
  }, [initialCatatan, visible, totalPesanan]);

  const handleSelectMethod = (method: PaymentMethod) => {
    setMetodePembayaran(method);
    if (method !== 'tunai') {
      setBayar(totalPesanan);
    }
  };

  const handleManualAmountChange = (text: string) => {
    const digits = text.replaceAll(/\D/g, '');
    if (!digits) {
      setBayar(0);
      return;
    }
    const parsed = Number.parseInt(digits, 10);
    if (!Number.isNaN(parsed)) {
      setBayar(parsed);
    }
  };

  const handleToggleQuickNote = (note: string) => {
    setCatatan((prev) => {
      const parts = prev
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
      if (parts.includes(note)) {
        return parts.filter((p) => p !== note).join(', ');
      }
      return [...parts, note].join(', ');
    });
  };

  const kembalian = bayar - totalPesanan;
  const isEnough = totalPesanan > 0 && bayar >= totalPesanan;
  const canConfirm = isEnough && !submitting;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => {
        if (!submitting) {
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
          <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm z-10">
            <Text
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Pembayaran
            </Text>
            <TouchableOpacity
              onPress={onClose}
              disabled={submitting}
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
            className="flex-1 px-4 py-6"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm items-center mb-6">
              <Text
                className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1"
                style={{ fontFamily: Fonts.bold }}
              >
                Total Tagihan
              </Text>
              <Text
                className="text-4xl font-bold text-slate-900"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(totalPesanan)}
              </Text>
            </View>

            <View className="mb-6">
              <Text
                className="text-slate-900 font-bold text-sm mb-3"
                style={{ fontFamily: Fonts.bold }}
              >
                Metode Pembayaran
              </Text>
              <View className="flex-row gap-2">
                {availableMethods.map((option) => {
                  const isActive = metodePembayaran === option.id;
                  return (
                    <TouchableOpacity
                      key={option.id}
                      disabled={submitting}
                      onPress={() => handleSelectMethod(option.id)}
                      className={`flex-1 py-3 rounded-2xl border flex-row items-center justify-center gap-1.5 ${
                        isActive
                          ? 'bg-primary border-primary'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <MaterialIcons
                        name={option.icon}
                        size={18}
                        color={isActive ? 'white' : Colors.textSecondary}
                      />
                      <Text
                        className={`font-bold text-sm ${
                          isActive ? 'text-white' : 'text-slate-700'
                        }`}
                        style={{ fontFamily: Fonts.bold }}
                      >
                        {option.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View className="mb-5">
              <Text
                className="text-slate-900 font-bold text-sm mb-3"
                style={{ fontFamily: Fonts.bold }}
              >
                Uang Diterima
              </Text>
              <View
                className={`bg-white border-2 rounded-2xl px-5 py-4 flex-row items-center justify-between ${
                  isEnough
                    ? 'border-emerald-500 shadow-sm'
                    : 'border-primary/20'
                }`}
              >
                <Text
                  className="text-slate-400 font-bold text-xl"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Rp
                </Text>
                <TextInput
                  keyboardType="numeric"
                  editable={!submitting && metodePembayaran === 'tunai'}
                  value={bayar > 0 ? bayar.toLocaleString('id-ID') : ''}
                  placeholder="0"
                  onChangeText={handleManualAmountChange}
                  className={`flex-1 text-right text-3xl font-bold ml-3 ${
                    isEnough ? 'text-emerald-600' : 'text-primary'
                  }`}
                  style={{ fontFamily: Fonts.bold }}
                />
              </View>
            </View>

            {metodePembayaran === 'tunai' ? (
              <QuickCashPad
                bayar={bayar}
                totalPesanan={totalPesanan}
                disabled={submitting}
                onSetBayar={setBayar}
                onAddBayar={(delta) => setBayar((prev) => prev + delta)}
              />
            ) : null}

            <View className="mb-6">
              <Text
                className="text-slate-700 font-bold text-xs mb-2"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Catatan Pesanan Cepat
              </Text>

              {preferences.quickNotes.length > 0 ? (
                <View className="flex-row flex-wrap gap-1.5 mb-2.5">
                  {preferences.quickNotes.map((note) => {
                    const isPicked = catatan
                      .split(',')
                      .map((s) => s.trim())
                      .includes(note);
                    return (
                      <TouchableOpacity
                        key={note}
                        disabled={submitting}
                        onPress={() => handleToggleQuickNote(note)}
                        className={`px-3 py-1.5 rounded-full border ${
                          isPicked
                            ? 'bg-primary/15 border-primary'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <Text
                          className={`text-xs ${
                            isPicked ? 'text-primary' : 'text-slate-600'
                          }`}
                          style={{
                            fontFamily: isPicked ? Fonts.bold : Fonts.medium,
                          }}
                        >
                          {note}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : null}

              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-2.5">
                <TextInput
                  placeholder="Ketik catatan tambahan..."
                  editable={!submitting}
                  value={catatan}
                  onChangeText={setCatatan}
                  className="text-slate-900 text-sm"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View
              className={`p-5 rounded-3xl border ${
                isEnough
                  ? 'bg-emerald-50 border-emerald-100 shadow-sm'
                  : 'bg-slate-100 border-slate-200'
              }`}
            >
              <View className="flex-row items-center justify-between">
                <Text
                  className={`font-bold uppercase tracking-widest text-[10px] ${
                    isEnough ? 'text-emerald-700' : 'text-slate-500'
                  }`}
                  style={{ fontFamily: Fonts.bold }}
                >
                  {isEnough ? 'Kembalian' : 'Kekurangan'}
                </Text>
                <Text
                  className={`text-2xl font-bold ${
                    isEnough ? 'text-emerald-700' : 'text-rose-500'
                  }`}
                  style={{ fontFamily: Fonts.bold }}
                >
                  {formatRupiah(Math.abs(kembalian))}
                </Text>
              </View>
            </View>
            <View className="h-16" />
          </ScrollView>

          <View
            className="px-4 pt-4 bg-white border-t border-slate-100"
            style={{ paddingBottom: Math.max(insets.bottom + 12, 24) }}
          >
            <TouchableOpacity
              disabled={!canConfirm}
              onPress={() => {
                void onSuccess({
                  bayar,
                  kembalian,
                  metodePembayaran,
                  catatan,
                });
              }}
              activeOpacity={0.8}
              className={`w-full py-5 rounded-3xl flex-row items-center justify-center gap-3 shadow-lg ${
                canConfirm ? 'bg-primary shadow-primary/30' : 'bg-slate-300'
              }`}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons name="check-circle" size={24} color="white" />
                  <Text
                    className="text-white font-bold text-lg tracking-wider"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    KONFIRMASI BAYAR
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
