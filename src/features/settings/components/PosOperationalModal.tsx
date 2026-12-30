import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResolvedSafeInsets } from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { PosPreferences } from '@/types/models';

interface PosOperationalModalProps {
  visible: boolean;
  preferences: PosPreferences;
  onClose: () => void;
  onSave: (patch: Partial<PosPreferences>) => Promise<void>;
}

const TARGET_PRESETS = [500_000, 1_000_000, 2_000_000, 3_000_000] as const;

export default function PosOperationalModal({
  visible,
  preferences,
  onClose,
  onSave,
}: Readonly<PosOperationalModalProps>) {
  const insets = useResolvedSafeInsets();
  const [enableQris, setEnableQris] = useState(preferences.enableQris);
  const [enableTransfer, setEnableTransfer] = useState(
    preferences.enableTransfer
  );
  const [showKasirOnReceipt, setShowKasirOnReceipt] = useState(
    preferences.showKasirOnReceipt
  );
  const [targetStr, setTargetStr] = useState(String(preferences.targetHarian));
  const [footerStruk, setFooterStruk] = useState(preferences.footerStruk);
  const [notesText, setNotesText] = useState(
    preferences.quickNotes.join(', ')
  );

  useEffect(() => {
    if (visible) {
      setEnableQris(preferences.enableQris);
      setEnableTransfer(preferences.enableTransfer);
      setShowKasirOnReceipt(preferences.showKasirOnReceipt);
      setTargetStr(String(preferences.targetHarian));
      setFooterStruk(preferences.footerStruk);
      setNotesText(preferences.quickNotes.join(', '));
    }
  }, [preferences, visible]);

  const handleTargetChange = (val: string) => {
    setTargetStr(val.replaceAll(/\D/g, ''));
  };

  const handleSave = async () => {
    const parsedTarget = Number.parseInt(targetStr || '0', 10);
    const parsedNotes = notesText
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    await onSave({
      enableQris,
      enableTransfer,
      showKasirOnReceipt,
      targetHarian: Number.isNaN(parsedTarget) ? 0 : parsedTarget,
      footerStruk:
        footerStruk.trim() ||
        'Terima kasih telah menikmati Bakso kami! Selamat menikmati.',
      quickNotes:
        parsedNotes.length > 0 ? parsedNotes : preferences.quickNotes,
    });
    onClose();
    Alert.alert(
      'Pengaturan Tersimpan',
      'Konfigurasi operasional kasir dan struk warung telah diperbarui.'
    );
  };

  const numericTarget = Number.parseInt(targetStr || '0', 10);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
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
            <Text
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Pengaturan Kasir & Struk
            </Text>
            <TouchableOpacity
              onPress={onClose}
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
            {/* 1. Target Penjualan Harian */}
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-4">
              <Text
                className="text-slate-900 font-bold text-sm mb-1"
                style={{ fontFamily: Fonts.bold }}
              >
                Target Omzet Harian Warung (Rp)
              </Text>
              <Text
                className="text-slate-400 text-xs mb-3"
                style={{ fontFamily: Fonts.regular }}
              >
                Ditampilkan sebagai indikator capaian omzet harian di Beranda.
              </Text>

              <View className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 flex-row items-center mb-3">
                <Text
                  className="text-slate-400 font-bold mr-2"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Rp
                </Text>
                <TextInput
                  keyboardType="numeric"
                  value={
                    numericTarget > 0
                      ? numericTarget.toLocaleString('id-ID')
                      : ''
                  }
                  placeholder="1.000.000"
                  onChangeText={handleTargetChange}
                  className="flex-1 text-slate-900 font-bold text-base"
                  style={{ fontFamily: Fonts.bold }}
                />
              </View>

              <View className="flex-row flex-wrap gap-2">
                {TARGET_PRESETS.map((val) => {
                  const isSelected = numericTarget === val;
                  return (
                    <TouchableOpacity
                      key={val}
                      onPress={() => setTargetStr(String(val))}
                      className={`px-3 py-1.5 rounded-full border ${
                        isSelected
                          ? 'bg-primary border-primary'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`text-xs ${
                          isSelected ? 'text-white' : 'text-slate-600'
                        }`}
                        style={{ fontFamily: Fonts.bold }}
                      >
                        {val >= 1_000_000
                          ? `${val / 1_000_000} Juta`
                          : `${val / 1_000}rb`}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* 2. Metode Pembayaran Kasir */}
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-4">
              <Text
                className="text-slate-900 font-bold text-sm mb-3"
                style={{ fontFamily: Fonts.bold }}
              >
                Metode Pembayaran di Kasir
              </Text>

              <View className="flex-row items-center justify-between py-2.5 border-b border-slate-50">
                <View className="flex-1 pr-3">
                  <Text
                    className="text-slate-800 text-sm font-bold"
                    style={{ fontFamily: Fonts.semiBold }}
                  >
                    Pembayaran QRIS
                  </Text>
                  <Text
                    className="text-slate-400 text-xs"
                    style={{ fontFamily: Fonts.regular }}
                  >
                    Tampilkan opsi QRIS saat checkout pesanan
                  </Text>
                </View>
                <Switch
                  value={enableQris}
                  onValueChange={setEnableQris}
                  trackColor={{ false: '#E2E8F0', true: '#FDBA74' }}
                  thumbColor={enableQris ? Colors.primary : '#94A3B8'}
                />
              </View>

              <View className="flex-row items-center justify-between py-2.5">
                <View className="flex-1 pr-3">
                  <Text
                    className="text-slate-800 text-sm font-bold"
                    style={{ fontFamily: Fonts.semiBold }}
                  >
                    Transfer Bank
                  </Text>
                  <Text
                    className="text-slate-400 text-xs"
                    style={{ fontFamily: Fonts.regular }}
                  >
                    Tampilkan opsi Transfer Bank saat checkout
                  </Text>
                </View>
                <Switch
                  value={enableTransfer}
                  onValueChange={setEnableTransfer}
                  trackColor={{ false: '#E2E8F0', true: '#FDBA74' }}
                  thumbColor={enableTransfer ? Colors.primary : '#94A3B8'}
                />
              </View>
            </View>

            {/* 3. Catatan Cepat Pesanan Bakso */}
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-4">
              <Text
                className="text-slate-900 font-bold text-sm mb-1"
                style={{ fontFamily: Fonts.bold }}
              >
                Tombol Catatan Cepat Pesanan
              </Text>
              <Text
                className="text-slate-400 text-xs mb-3"
                style={{ fontFamily: Fonts.regular }}
              >
                Pisahkan dengan koma (muncul sebagai tombol cepat di Kasir).
              </Text>
              <View className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
                <TextInput
                  value={notesText}
                  onChangeText={setNotesText}
                  placeholder="Makan di Tempat, Bungkus, Pisah Kuah, Pedas"
                  className="text-slate-900 text-sm"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            {/* 4. Format Struk & Pesan Kaki Nota */}
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-8">
              <Text
                className="text-slate-900 font-bold text-sm mb-2"
                style={{ fontFamily: Fonts.bold }}
              >
                Format Struk & Bagikan WhatsApp
              </Text>

              <View className="flex-row items-center justify-between py-2 mb-3 border-b border-slate-50">
                <Text
                  className="text-slate-700 text-xs font-bold"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  Tampilkan Nama Kasir pada Struk
                </Text>
                <Switch
                  value={showKasirOnReceipt}
                  onValueChange={setShowKasirOnReceipt}
                  trackColor={{ false: '#E2E8F0', true: '#FDBA74' }}
                  thumbColor={showKasirOnReceipt ? Colors.primary : '#94A3B8'}
                />
              </View>

              <Text
                className="text-slate-600 text-xs font-bold mb-1.5"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Pesan Kaki Struk (Footer Nota)
              </Text>
              <View className="bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3">
                <TextInput
                  value={footerStruk}
                  onChangeText={setFooterStruk}
                  multiline
                  numberOfLines={2}
                  maxLength={140}
                  placeholder="Terima kasih telah menikmati Bakso kami!"
                  className="text-slate-900 text-sm min-h-[52px]"
                  style={{ fontFamily: Fonts.medium }}
                  textAlignVertical="top"
                />
              </View>
            </View>
          </ScrollView>

          <View
            className="px-4 pt-4 bg-white border-t border-slate-100"
            style={{ paddingBottom: Math.max(insets.bottom + 12, 24) }}
          >
            <TouchableOpacity
              onPress={() => {
                void handleSave();
              }}
              className="w-full py-4 rounded-2xl bg-primary flex-row items-center justify-center gap-2 shadow-sm"
            >
              <MaterialIcons name="check" size={20} color="white" />
              <Text
                className="text-white font-bold text-base"
                style={{ fontFamily: Fonts.bold }}
              >
                SIMPAN PENGATURAN KASIR
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
