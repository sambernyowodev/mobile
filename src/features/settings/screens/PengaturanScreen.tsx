import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import {
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import warungSplashEmblem from '@assets/splash-icon.png';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';
import ChangePasswordModal from '@/features/settings/components/ChangePasswordModal';
import PosOperationalModal from '@/features/settings/components/PosOperationalModal';
import StoreProfileModal from '@/features/settings/components/StoreProfileModal';
import UserProfileModal from '@/features/settings/components/UserProfileModal';
import { useStoreProfile } from '@/features/settings/hooks/useStoreProfile';
import { usePosPreferences } from '@/services/pos-preferences.service';
import { formatRupiah } from '@/utils/format';

export default function PengaturanScreen() {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const isOwner = user?.role === 'owner';
  const {
    storeProfile,
    submitting: storeSubmitting,
    refreshStoreProfile,
    updateStoreProfile,
  } = useStoreProfile();
  const { preferences, updatePreferences } = usePosPreferences();

  const [storeModalVisible, setStoreModalVisible] = useState(false);
  const [userModalVisible, setUserModalVisible] = useState(false);
  const [posModalVisible, setPosModalVisible] = useState(false);
  const [passwordModalVisible, setPasswordModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const handlePullRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshStoreProfile();
    } finally {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Keluar', 'Yakin ingin keluar dari sesi akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => {
          void logout();
        },
      },
    ]);
  };

  const activeMethodsLabel = [
    'Tunai',
    ...(preferences.enableQris ? ['QRIS'] : []),
    ...(preferences.enableTransfer ? ['Transfer'] : []),
  ].join(', ');

  return (
    <SafeScreen backgroundColor={Colors.surface}>
      <View className="flex-1 w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        <View className="bg-white p-4 border-b border-slate-100">
          <Text
            className="text-xl font-bold text-slate-900"
            style={{ fontFamily: Fonts.bold }}
          >
            Pengaturan Warung & Akun
          </Text>
        </View>

        <ScrollView
          className="flex-1 p-4"
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                void handlePullRefresh();
              }}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
          {/* 1. Profil Akun Pengguna Login (Bisa Edit Nama, Email, No HP) */}
          <View className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm mb-5">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="person" size={18} color={Colors.primary} />
                <Text
                  className="text-xs font-bold uppercase tracking-wider text-slate-500"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Profil Pengguna Login
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setUserModalVisible(true)}
                className="bg-primary/10 px-3 py-1.5 rounded-full flex-row items-center gap-1"
              >
                <MaterialIcons name="edit" size={14} color={Colors.primary} />
                <Text
                  className="text-primary text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Edit Profil
                </Text>
              </TouchableOpacity>
            </View>

            <View className="flex-row items-center gap-4">
              <View className="h-14 w-14 bg-primary/10 rounded-2xl items-center justify-center">
                <MaterialIcons
                  name="account-circle"
                  size={32}
                  color={Colors.primary}
                />
              </View>
              <View className="flex-1">
                <View className="flex-row items-center gap-2">
                  <Text
                    className="text-base font-bold text-slate-900 shrink"
                    style={{ fontFamily: Fonts.bold }}
                    numberOfLines={1}
                  >
                    {user?.nama ?? 'Pengguna'}
                  </Text>
                  <View className="bg-amber-50 border border-amber-200/70 px-2 py-0.5 rounded-full">
                    <Text
                      className="text-primaryDark font-bold text-[10px] uppercase"
                      style={{ fontFamily: Fonts.bold }}
                    >
                      {user?.role ?? 'staf'}
                    </Text>
                  </View>
                </View>

                <Text
                  className="text-slate-400 text-xs mt-0.5"
                  style={{ fontFamily: Fonts.medium }}
                >
                  @{user?.username ?? 'staf'}
                </Text>
              </View>
            </View>

            <View className="mt-4 pt-3 border-t border-slate-100 gap-2">
              <View className="flex-row items-center gap-2.5">
                <MaterialIcons
                  name="mail-outline"
                  size={15}
                  color={Colors.textSecondary}
                />
                <Text
                  className={`text-xs flex-1 ${
                    user?.email ? 'text-slate-700' : 'text-slate-400 italic'
                  }`}
                  style={{ fontFamily: Fonts.medium }}
                  numberOfLines={1}
                >
                  {user?.email ?? 'Belum ada email (ketuk Edit Profil)'}
                </Text>
              </View>

              <View className="flex-row items-center gap-2.5">
                <MaterialIcons
                  name="phone-android"
                  size={15}
                  color={Colors.textSecondary}
                />
                <Text
                  className={`text-xs flex-1 ${
                    user?.no_hp ? 'text-slate-700' : 'text-slate-400 italic'
                  }`}
                  style={{ fontFamily: Fonts.medium }}
                  numberOfLines={1}
                >
                  {user?.no_hp ?? 'Belum ada nomor HP (ketuk Edit Profil)'}
                </Text>
              </View>
            </View>
          </View>

          {/* 2. Profil Outlet Warung Bakso */}
          <View className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm mb-5">
            <View className="flex-row items-center justify-between mb-4">
              <View className="flex-row items-center gap-2">
                <MaterialIcons
                  name="storefront"
                  size={18}
                  color={Colors.primary}
                />
                <Text
                  className="text-xs font-bold uppercase tracking-wider text-slate-500"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Profil Toko Bakso
                </Text>
              </View>

              {isOwner ? (
                <TouchableOpacity
                  onPress={() => setStoreModalVisible(true)}
                  className="bg-primary/10 px-3 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <MaterialIcons name="edit" size={14} color={Colors.primary} />
                  <Text
                    className="text-primary text-xs font-bold"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    Ubah Toko
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            <View className="flex-row items-center gap-4">
              <View className="h-16 w-16 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden items-center justify-center">
                {storeProfile.logo_url ? (
                  <Image
                    source={{ uri: storeProfile.logo_url }}
                    className="h-full w-full"
                    resizeMode="cover"
                  />
                ) : (
                  <Image
                    source={warungSplashEmblem}
                    className="h-14 w-14"
                    resizeMode="contain"
                  />
                )}
              </View>

              <View className="flex-1">
                <Text
                  className="text-base font-bold text-slate-900"
                  style={{ fontFamily: Fonts.bold }}
                  numberOfLines={2}
                >
                  {storeProfile.nama_toko}
                </Text>
                <View className="flex-row items-start gap-1 mt-1">
                  <MaterialIcons
                    name="location-on"
                    size={14}
                    color={Colors.textSecondary}
                    style={{ marginTop: 1 }}
                  />
                  <Text
                    className="text-xs text-slate-500 flex-1"
                    style={{ fontFamily: Fonts.medium }}
                    numberOfLines={2}
                  >
                    {storeProfile.alamat}
                  </Text>
                </View>
                {storeProfile.no_hp_toko ? (
                  <View className="flex-row items-center gap-1 mt-1">
                    <MaterialIcons
                      name="call"
                      size={13}
                      color={Colors.textSecondary}
                    />
                    <Text
                      className="text-xs text-slate-500"
                      style={{ fontFamily: Fonts.medium }}
                    >
                      {storeProfile.no_hp_toko}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>
          </View>

          {/* 3. Pengaturan Operasional Warung & Keamanan */}
          <Text
            className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 ml-2"
            style={{ fontFamily: Fonts.bold }}
          >
            Operasional Kasir & Keamanan
          </Text>

          <View className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden mb-6">
            <TouchableOpacity
              onPress={() => setPosModalVisible(true)}
              className="flex-row items-center justify-between p-4 border-b border-slate-50"
            >
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="bg-amber-50 p-2.5 rounded-xl">
                  <MaterialIcons
                    name="point-of-sale"
                    size={20}
                    color={Colors.primary}
                  />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-slate-800 font-bold text-sm"
                    style={{ fontFamily: Fonts.semiBold }}
                  >
                    Target Omzet, Pembayaran & Struk
                  </Text>
                  <Text
                    className="text-slate-400 text-xs mt-0.5"
                    style={{ fontFamily: Fonts.regular }}
                    numberOfLines={1}
                  >
                    Target {formatRupiah(preferences.targetHarian)} •{' '}
                    {activeMethodsLabel}
                  </Text>
                </View>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPasswordModalVisible(true)}
              className="flex-row items-center justify-between p-4 border-b border-slate-50"
            >
              <View className="flex-row items-center gap-3 flex-1 pr-2">
                <View className="bg-emerald-50 p-2.5 rounded-xl">
                  <MaterialIcons
                    name="lock-reset"
                    size={20}
                    color={Colors.success}
                  />
                </View>
                <View className="flex-1">
                  <Text
                    className="text-slate-800 font-bold text-sm"
                    style={{ fontFamily: Fonts.semiBold }}
                  >
                    Ubah Password Login
                  </Text>
                  <Text
                    className="text-slate-400 text-xs mt-0.5"
                    style={{ fontFamily: Fonts.regular }}
                  >
                    Perbarui kata sandi akun @{user?.username ?? 'staf'}
                  </Text>
                </View>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleLogout}
              className="flex-row items-center justify-between p-4"
            >
              <View className="flex-row items-center gap-3">
                <View className="bg-rose-50 p-2.5 rounded-xl">
                  <MaterialIcons
                    name="logout"
                    size={20}
                    color={Colors.danger}
                  />
                </View>
                <Text
                  className="text-rose-600 font-bold text-sm"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  Keluar Akun
                </Text>
              </View>
              <MaterialIcons
                name="chevron-right"
                size={20}
                color={Colors.danger}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>

      <UserProfileModal
        visible={userModalVisible}
        user={user}
        onClose={() => setUserModalVisible(false)}
        onSubmit={updateProfile}
      />

      <PosOperationalModal
        visible={posModalVisible}
        preferences={preferences}
        onClose={() => setPosModalVisible(false)}
        onSave={updatePreferences}
      />

      <ChangePasswordModal
        visible={passwordModalVisible}
        onClose={() => setPasswordModalVisible(false)}
        onSubmit={changePassword}
      />

      {isOwner ? (
        <StoreProfileModal
          visible={storeModalVisible}
          submitting={storeSubmitting}
          initialProfile={storeProfile}
          onClose={() => setStoreModalVisible(false)}
          onSubmit={updateStoreProfile}
        />
      ) : null}
    </SafeScreen>
  );
}
