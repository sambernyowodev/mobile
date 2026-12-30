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

interface ChangePasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (newPassword: string) => Promise<void>;
}

export default function ChangePasswordModal({
  visible,
  onClose,
  onSubmit,
}: Readonly<ChangePasswordModalProps>) {
  const insets = useResolvedSafeInsets();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (visible) {
      setNewPassword('');
      setConfirmPassword('');
      setShowPassword(false);
    }
  }, [visible]);

  const handleSave = async () => {
    if (newPassword.length < 6) {
      Alert.alert('Validasi', 'Password baru minimal terdiri dari 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('Validasi', 'Konfirmasi password tidak cocok.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(newPassword);
      onClose();
      Alert.alert('Berhasil', 'Password login Anda telah diperbarui.');
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal mengubah password.';
      Alert.alert('Gagal', msg);
    } finally {
      setSubmitting(false);
    }
  };

  const isDisabled =
    submitting || newPassword.length < 6 || confirmPassword.length < 6;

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
              Ubah Password Login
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
          >
            <View className="mb-5">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Password Baru
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex-row items-center">
                <MaterialIcons
                  name="lock-outline"
                  size={20}
                  color={Colors.textSecondary}
                />
                <TextInput
                  placeholder="Minimal 6 karakter"
                  secureTextEntry={!showPassword}
                  value={newPassword}
                  onChangeText={setNewPassword}
                  editable={!submitting}
                  className="flex-1 ml-3 text-slate-900 font-medium"
                  style={{ fontFamily: Fonts.medium }}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((prev) => !prev)}
                  className="p-1"
                >
                  <MaterialIcons
                    name={showPassword ? 'visibility-off' : 'visibility'}
                    size={20}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View className="mb-6">
              <Text
                className="text-slate-700 font-bold mb-2 ml-1"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Ulangi Password Baru
              </Text>
              <View className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex-row items-center">
                <MaterialIcons
                  name="lock-reset"
                  size={20}
                  color={Colors.textSecondary}
                />
                <TextInput
                  placeholder="Ketik ulang password baru"
                  secureTextEntry={!showPassword}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  editable={!submitting}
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
                  <MaterialIcons name="key" size={20} color="white" />
                  <Text
                    className="text-white font-bold text-base ml-2"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    SIMPAN PASSWORD BARU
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
