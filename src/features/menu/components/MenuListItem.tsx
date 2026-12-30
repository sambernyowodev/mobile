import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';
import { Menu } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface MenuListItemProps {
  item: Menu;
  isLast: boolean;
  onEdit: (item: Menu) => void;
  onDelete: (id: number) => void;
  onToggle: (id: number, currentAktif: boolean) => void;
}

export default function MenuListItem({
  item,
  isLast,
  onEdit,
  onDelete,
  onToggle,
}: Readonly<MenuListItemProps>) {
  const { user } = useAuth();
  const isAktif = item.aktif;
  const isOwner = user?.role === 'owner';

  const handleDelete = () => {
    Alert.alert('Hapus Menu', `Yakin ingin menghapus ${item.nama}?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: () => onDelete(item.id),
      },
    ]);
  };

  return (
    <View
      className={`flex-row items-center justify-between p-4 ${
        isLast ? '' : 'border-b border-slate-100'
      }`}
    >
      <View className="flex-row items-center gap-3 flex-1 pr-2">
        <View className="h-12 w-12 bg-slate-100 rounded-xl items-center justify-center overflow-hidden border border-slate-200">
          {item.gambar_url ? (
            <Image source={{ uri: item.gambar_url }} className="h-full w-full" />
          ) : (
            <MaterialIcons
              name={item.kategori === 'Minuman' ? 'local-drink' : 'fastfood'}
              size={24}
              color={isAktif ? Colors.primary : Colors.textSecondary}
            />
          )}
        </View>
        <View className="flex-1">
          <Text
            className={`font-bold text-base ${
              isAktif ? 'text-slate-900' : 'text-slate-400'
            }`}
            style={{ fontFamily: Fonts.bold }}
            numberOfLines={1}
          >
            {item.nama}
          </Text>
          <Text
            className={`font-bold text-sm ${
              isAktif ? 'text-primary' : 'text-slate-300'
            }`}
            style={{ fontFamily: Fonts.semiBold }}
          >
            {formatRupiah(item.harga)}
          </Text>
        </View>
      </View>

      <View className="flex-row items-center gap-1">
        <TouchableOpacity
          onPress={() => onToggle(item.id, item.aktif)}
          className={`${
            isAktif ? 'bg-emerald-100' : 'bg-rose-100'
          } px-2.5 py-1 rounded-lg`}
        >
          <Text
            className={`${
              isAktif ? 'text-emerald-700' : 'text-rose-700'
            } text-[10px] uppercase font-bold`}
            style={{ fontFamily: Fonts.bold }}
          >
            {isAktif ? 'Tersedia' : 'Habis'}
          </Text>
        </TouchableOpacity>

        {isOwner ? (
          <>
            <TouchableOpacity onPress={() => onEdit(item)} className="p-2">
              <MaterialIcons name="edit" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity onPress={handleDelete} className="p-2">
              <MaterialIcons
                name="delete-outline"
                size={20}
                color={Colors.danger}
              />
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    </View>
  );
}
