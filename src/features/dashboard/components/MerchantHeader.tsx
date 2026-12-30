import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import warungSplashEmblem from '@assets/splash-icon.png';
import { Colors, Fonts } from '@/constants/theme';
import { StoreProfile, UserProfile } from '@/types/models';

interface MerchantHeaderProps {
  storeProfile: StoreProfile;
  user: UserProfile | null;
  onPressStoreSettings: () => void;
}

export default function MerchantHeader({
  storeProfile,
  user,
  onPressStoreSettings,
}: Readonly<MerchantHeaderProps>) {
  const isOwner = user?.role === 'owner';

  return (
    <View className="bg-white px-4 pt-3 pb-3 border-b border-slate-100">
      <View className="flex-row items-center justify-between">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPressStoreSettings}
          className="flex-row items-center gap-3 flex-1 pr-2"
        >
          <View className="h-12 w-12 rounded-2xl bg-amber-50 border border-amber-200/70 overflow-hidden items-center justify-center">
            {storeProfile.logo_url ? (
              <Image
                source={{ uri: storeProfile.logo_url }}
                className="h-full w-full"
                resizeMode="cover"
              />
            ) : (
              <Image
                source={warungSplashEmblem}
                className="h-10 w-10"
                resizeMode="contain"
              />
            )}
          </View>

          <View className="flex-1">
            <View className="flex-row items-center gap-1.5">
              <Text
                className="text-slate-900 text-base font-bold shrink"
                style={{ fontFamily: Fonts.bold }}
                numberOfLines={1}
              >
                {storeProfile.nama_toko}
              </Text>
              {isOwner ? (
                <MaterialIcons
                  name="edit"
                  size={14}
                  color={Colors.textSecondary}
                />
              ) : null}
            </View>
            <View className="flex-row items-center gap-1 mt-0.5">
              <MaterialIcons
                name="location-on"
                size={12}
                color={Colors.textSecondary}
              />
              <Text
                className="text-slate-500 text-[11px] flex-1"
                style={{ fontFamily: Fonts.medium }}
                numberOfLines={1}
              >
                {storeProfile.alamat}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        <View className="items-end">
          <View className="bg-emerald-50 border border-emerald-200/80 px-2.5 py-1 rounded-full flex-row items-center gap-1.5">
            <View className="h-2 w-2 rounded-full bg-emerald-500" />
            <Text
              className="text-emerald-700 text-[10px] font-bold uppercase"
              style={{ fontFamily: Fonts.bold }}
            >
              Buka • Live
            </Text>
          </View>
          <Text
            className="text-[10px] text-slate-400 mt-1"
            style={{ fontFamily: Fonts.medium }}
            numberOfLines={1}
          >
            {user?.nama ?? 'Kasir'} ({user?.role ?? 'staf'})
          </Text>
        </View>
      </View>
    </View>
  );
}
