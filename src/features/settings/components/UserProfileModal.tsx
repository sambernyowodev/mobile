import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { UpdateOwnProfileInput } from '@/services/auth.service';
import { UserProfile } from '@/types/models';

interface UserProfileModalProps {
  visible: boolean;
  user: UserProfile | null;
  onClose: () => void;
  onSubmit: (input: UpdateOwnProfileInput) => Promise<void>;
}

const SIMPLE_EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function UserProfileModal({
  visible,
  user,
  onClose,
  onSubmit,
}: Readonly<UserProfileModalProps>) {
  const insets = useResolvedSafeInsets();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [noHp, setNoHp] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible && user) {
      setNama(user.nama);
      setEmail(user.email ?? '');
      setNoHp(user.no_hp ?? '');
    }
  }, [user, visible]);

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replaceAll(/[^\d+\-\s]/g, '');
    setNoHp(cleaned);
  };

  const handleSave = async () => {
    const trimmedNama = nama.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedPhone = noHp.trim();

    if (!trimmedNama) {
      Alert.alert('Validasi', 'Nama lengkap wajib diisi.');
      return;
    }

    if (trimmedEmail && !SIMPLE_EMAIL_REGEX.test(trimmedEmail)) {
      Alert.alert('Validasi', 'Format alamat email tidak valid.');
      return;
    }

    if (trimmedPhone && trimmedPhone.replaceAll(/\D/g, '').length < 9) {
      Alert.alert('Validasi', 'Nomor HP minimal terdiri dari 9 digit angka.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        nama: trimmedNama,
        email: trimmedEmail,
        noHp: trimmedPhone,
      });
      onClose();
      Alert.alert('Berhasil', 'Profil akun Anda telah diperbarui.');
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal memperbarui profil.';
      Alert.alert('Gagal Menyimpan', msg);
    } finally {
      setSubmitting(false);
    }
  };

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
              Edit Profil Akun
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
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-5 flex-row items-center gap-3">
              <View className="h-12 w-12 rounded-full bg-primary/10 items-center justify-center">
                <MaterialIcons name="badge" size={24} color={Colors.primary} />
              </View>
              <View className="flex-1">
                <Text
                  className="text-xs text-slate-400"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Username Login
                </Text>
                <Text
                  className="text-sm font-bold text-slate-900"
                  style={{ fontFamily: Fonts.bold }}
                >
                  @{user?.username ?? 'staf'} ({user?.role?.toUpperCase() ?? 'STAF'})
                </Text>
              </View>
            </View>

            <View className="mb-5">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Nama Lengkap
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm flex-row items-center">
                <MaterialIcons
                  name="person-outline"
                  size={20}
                  color={Colors.textSecondary}
                />
                <TextInput
                  placeholder="Nama kasir / pemilik"
                  value={nama}
                  onChangeText={setNama}
                  editable={!submitting}
                  maxLength={60}
                  className="flex-1 ml-3 text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-5">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Alamat Email
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm flex-row items-center">
                <MaterialIcons
                  name="mail-outline"
                  size={20}
                  color={Colors.textSecondary}
                />
                <TextInput
                  placeholder="contoh@email.com"
                  value={email}
                  onChangeText={setEmail}
                  editable={!submitting}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  maxLength={80}
                  className="flex-1 ml-3 text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
              </View>
            </View>

            <View className="mb-8">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                No. HP / WhatsApp
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 shadow-sm flex-row items-center">
                <MaterialIcons
                  name="phone-android"
                  size={20}
                  color={Colors.textSecondary}
                />
                <TextInput
                  placeholder="0812xxxxxxxx"
                  value={noHp}
                  onChangeText={handlePhoneChange}
                  editable={!submitting}
                  keyboardType="phone-pad"
                  maxLength={20}
                  className="flex-1 ml-3 text-slate-900 font-medium"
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
              disabled={submitting || !nama.trim()}
              onPress={() => {
                void handleSave();
              }}
              className={`w-full py-4 rounded-2xl flex-row items-center justify-center shadow-sm ${
                submitting || !nama.trim() ? 'bg-slate-300' : 'bg-primary'
              }`}
            >
              {submitting ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons name="save" size={20} color="white" />
                  <Text
                    className="text-white font-bold text-base ml-2"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    SIMPAN PROFIL AKUN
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
