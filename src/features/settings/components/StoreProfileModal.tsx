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
import warungSplashEmblem from '@assets/splash-icon.png';
import { useResolvedSafeInsets } from '@/components/layout/SafeScreen';
import { IMAGE_CONSTRAINTS } from '@/constants/media';
import { Colors, Fonts } from '@/constants/theme';
import { ImagePickSource, StorageService } from '@/services/storage.service';
import { UpdateStoreProfileInput } from '@/services/store.service';
import { StoreProfile } from '@/types/models';

interface StoreProfileModalProps {
  visible: boolean;
  submitting: boolean;
  initialProfile: StoreProfile;
  onClose: () => void;
  onSubmit: (input: UpdateStoreProfileInput) => Promise<void>;
}

export default function StoreProfileModal({
  visible,
  submitting,
  initialProfile,
  onClose,
  onSubmit,
}: Readonly<StoreProfileModalProps>) {
  const insets = useResolvedSafeInsets();
  const [namaToko, setNamaToko] = useState(initialProfile.nama_toko);
  const [alamat, setAlamat] = useState(initialProfile.alamat);
  const [noHpToko, setNoHpToko] = useState(initialProfile.no_hp_toko ?? '');
  const [logoUri, setLogoUri] = useState<string | null>(
    initialProfile.logo_url
  );

  useEffect(() => {
    if (visible) {
      setNamaToko(initialProfile.nama_toko);
      setAlamat(initialProfile.alamat);
      setNoHpToko(initialProfile.no_hp_toko ?? '');
      setLogoUri(initialProfile.logo_url);
    }
  }, [initialProfile, visible]);

  const handlePickLogo = async (source: ImagePickSource) => {
    try {
      const uri = await StorageService.pickValidatedImage('store_logo', source);
      if (uri) {
        setLogoUri(uri);
      }
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal memilih gambar logo.';
      Alert.alert('Gambar Tidak Sesuai', msg);
    }
  };

  const handleSave = async () => {
    if (!namaToko.trim() || !alamat.trim()) {
      Alert.alert('Validasi', 'Nama toko dan alamat toko wajib diisi.');
      return;
    }

    try {
      await onSubmit({
        namaToko: namaToko.trim(),
        alamat: alamat.trim(),
        noHpToko: noHpToko.trim(),
        logoUri,
      });
      onClose();
      Alert.alert(
        'Profil Toko Diperbarui',
        'Nama, alamat, dan logo warung berhasil disimpan ke Supabase Cloud.'
      );
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Gagal memperbarui profil toko.';
      Alert.alert('Gagal Menyimpan', msg);
    }
  };

  const isDisabled = submitting || !namaToko.trim() || !alamat.trim();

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
          <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm">
            <Text
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Edit Profil Toko Bakso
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
            <View className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm mb-5 items-center">
              <View className="h-24 w-24 rounded-3xl bg-slate-100 border-2 border-primary/20 overflow-hidden items-center justify-center mb-3">
                {logoUri ? (
                  <Image
                    source={{ uri: logoUri }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Image
                    source={warungSplashEmblem}
                    className="h-20 w-20"
                    resizeMode="contain"
                  />
                )}
              </View>

              <View className="flex-row items-center gap-2 mt-1">
                <TouchableOpacity
                  disabled={submitting}
                  onPress={() => {
                    void handlePickLogo('library');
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
                    void handlePickLogo('camera');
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

                {logoUri ? (
                  <TouchableOpacity
                    disabled={submitting}
                    onPress={() => setLogoUri(null)}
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
                className="text-slate-400 text-[11px] text-center mt-3"
                style={{ fontFamily: Fonts.medium }}
              >
                {IMAGE_CONSTRAINTS.store_logo.labelHint}
              </Text>
            </View>

            <View className="mb-5">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Nama Warung / Toko Bakso
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="Contoh: Bakso Malang Cak Budi"
                  value={namaToko}
                  onChangeText={setNamaToko}
                  editable={!submitting}
                  maxLength={60}
                  className="text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-5">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                No. Telepon / WhatsApp Warung (Opsional)
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="Contoh: 0812-3456-7890"
                  value={noHpToko}
                  onChangeText={setNoHpToko}
                  editable={!submitting}
                  keyboardType="phone-pad"
                  maxLength={20}
                  className="text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-8">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Alamat Lengkap Outlet
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm">
                <TextInput
                  placeholder="Contoh: Jl. Merdeka No. 45, Kota Malang"
                  value={alamat}
                  onChangeText={setAlamat}
                  editable={!submitting}
                  multiline
                  numberOfLines={3}
                  maxLength={160}
                  textAlignVertical="top"
                  className="text-slate-900 font-medium min-h-[72px]"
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
              disabled={isDisabled}
              onPress={() => {
                void handleSave();
              }}
              className={`w-full py-4 rounded-2xl flex-row items-center justify-center shadow-sm ${
                isDisabled ? 'bg-slate-300' : 'bg-primary'
              }`}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons name="save" size={22} color="white" />
                  <Text
                    className="text-white font-bold text-base ml-2"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    SIMPAN PROFIL TOKO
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
