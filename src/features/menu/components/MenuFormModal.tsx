import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
import { IMAGE_CONSTRAINTS } from '@/constants/media';
import { Colors, Fonts } from '@/constants/theme';
import { UpsertMenuInput } from '@/services/menu.service';
import { ImagePickSource, StorageService } from '@/services/storage.service';
import { Menu } from '@/types/models';

interface MenuFormModalProps {
  visible: boolean;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (input: UpsertMenuInput) => Promise<void>;
  initialData?: Menu | null;
}

const CATEGORIES = ['Bakso', 'Mie', 'Minuman', 'Gorengan', 'Lainnya'] as const;

export default function MenuFormModal({
  visible,
  submitting,
  onClose,
  onSubmit,
  initialData,
}: Readonly<MenuFormModalProps>) {
  const insets = useResolvedSafeInsets();
  const [nama, setNama] = useState('');
  const [harga, setHarga] = useState('');
  const [kategori, setKategori] = useState('Bakso');
  const [gambarUri, setGambarUri] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setNama(initialData.nama);
      setHarga(String(initialData.harga));
      setKategori(initialData.kategori);
      setGambarUri(initialData.gambar_url);
    } else {
      setNama('');
      setHarga('');
      setKategori('Bakso');
      setGambarUri(null);
    }
  }, [initialData, visible]);

  const handlePickImage = async (source: ImagePickSource) => {
    try {
      const uri = await StorageService.pickValidatedImage('menu_photo', source);
      if (uri) {
        setGambarUri(uri);
      }
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal memilih foto menu.';
      Alert.alert('Gambar Tidak Sesuai', msg);
    }
  };

  const handleHargaChange = (value: string) => {
    const digitsOnly = value.replaceAll(/\D/g, '');
    setHarga(digitsOnly);
  };

  const handleSave = async () => {
    const trimmedNama = nama.trim();
    const parsedHarga = Number.parseInt(harga, 10);

    if (!trimmedNama || Number.isNaN(parsedHarga) || parsedHarga < 0) {
      Alert.alert('Validasi', 'Nama menu dan harga yang valid wajib diisi.');
      return;
    }

    try {
      await onSubmit({
        id: initialData?.id,
        nama: trimmedNama,
        harga: parsedHarga,
        kategori,
        gambarUri,
      });
      onClose();
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal menyimpan menu.';
      Alert.alert('Gagal Menyimpan', msg);
    }
  };

  const isDisabled = submitting || !nama.trim() || !harga;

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
              {initialData ? 'Edit Menu' : 'Tambah Menu'}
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
            className="flex-1 p-4"
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="mb-6 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm items-center">
              <TouchableOpacity
                onPress={() => {
                  void handlePickImage('library');
                }}
                disabled={submitting}
                className="h-32 w-32 bg-slate-100 rounded-2xl border-2 border-dashed border-slate-300 items-center justify-center overflow-hidden"
              >
                {gambarUri ? (
                  <Image
                    source={{ uri: gambarUri }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="items-center">
                    <MaterialIcons
                      name="add-a-photo"
                      size={32}
                      color={Colors.textSecondary}
                    />
                    <Text className="text-slate-400 text-[10px] mt-1 font-bold">
                      PILIH FOTO
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <View className="flex-row items-center gap-2 mt-3">
                <TouchableOpacity
                  disabled={submitting}
                  onPress={() => {
                    void handlePickImage('library');
                  }}
                  className="bg-primary/10 px-3.5 py-2 rounded-xl flex-row items-center gap-1.5"
                >
                  <MaterialIcons
                    name="photo-library"
                    size={16}
                    color={Colors.primary}
                  />
                  <Text
                    className="text-primary text-xs font-bold"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    Galeri
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={submitting}
                  onPress={() => {
                    void handlePickImage('camera');
                  }}
                  className="bg-slate-100 px-3.5 py-2 rounded-xl flex-row items-center gap-1.5"
                >
                  <MaterialIcons
                    name="photo-camera"
                    size={16}
                    color={Colors.text}
                  />
                  <Text
                    className="text-slate-700 text-xs font-bold"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    Kamera
                  </Text>
                </TouchableOpacity>

                {gambarUri ? (
                  <TouchableOpacity
                    onPress={() => setGambarUri(null)}
                    disabled={submitting}
                    className="bg-rose-50 px-3 py-2 rounded-xl"
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={16}
                      color={Colors.danger}
                    />
                  </TouchableOpacity>
                ) : null}
              </View>

              <Text
                className="text-slate-400 text-[11px] text-center mt-2.5"
                style={{ fontFamily: Fonts.medium }}
              >
                {IMAGE_CONSTRAINTS.menu_photo.labelHint}
              </Text>
            </View>

            <View className="mb-6">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Nama Menu
              </Text>
              <View className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="Contoh: Bakso Mercon"
                  value={nama}
                  onChangeText={setNama}
                  editable={!submitting}
                  className="text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-6">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Harga (Rp)
              </Text>
              <View className="bg-white border border-slate-200 rounded-xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="15000"
                  keyboardType="numeric"
                  value={harga}
                  onChangeText={handleHargaChange}
                  editable={!submitting}
                  className="text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-10">
              <Text
                className="text-slate-700 font-bold mb-3 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Kategori
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const isSelected = kategori === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      onPress={() => setKategori(cat)}
                      disabled={submitting}
                      className={`px-4 py-2 rounded-full border ${
                        isSelected
                          ? 'bg-primary border-primary'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      <Text
                        className={`font-semibold text-sm ${
                          isSelected ? 'text-white' : 'text-slate-600'
                        }`}
                        style={{
                          fontFamily: isSelected ? Fonts.bold : Fonts.medium,
                        }}
                      >
                        {cat}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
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
              disabled={isDisabled}
              className={`w-full py-4 rounded-xl flex-row items-center justify-center shadow-sm ${
                isDisabled ? 'bg-slate-300' : 'bg-primary'
              }`}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons name="check" size={24} color="white" />
                  <Text
                    className="text-white font-bold text-lg ml-2"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    SIMPAN MENU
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
