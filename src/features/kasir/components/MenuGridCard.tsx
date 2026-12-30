import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';
import { Menu } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface MenuGridCardProps {
  item: Menu;
  qtyInCart: number;
  onAdd: (item: Menu) => void;
  onDecrement: (id: number) => void;
}

export default function MenuGridCard({
  item,
  qtyInCart,
  onAdd,
  onDecrement,
}: Readonly<MenuGridCardProps>) {
  return (
    <TouchableOpacity
      onPress={() => onAdd(item)}
      style={{ width: '48%' }}
      className={`bg-white rounded-2xl p-3 border shadow-sm ${
        qtyInCart > 0 ? 'border-primary' : 'border-slate-100'
      }`}
    >
      <View className="h-24 bg-slate-50 rounded-xl mb-3 items-center justify-center overflow-hidden border border-slate-100">
        {item.gambar_url ? (
          <Image source={{ uri: item.gambar_url }} className="h-full w-full" />
        ) : (
          <MaterialIcons
            name={item.kategori === 'Minuman' ? 'local-drink' : 'fastfood'}
            size={32}
            color={Colors.primary}
          />
        )}
      </View>

      <Text
        className="text-slate-900 font-bold mb-1"
        style={{ fontFamily: Fonts.bold }}
        numberOfLines={1}
      >
        {item.nama}
      </Text>

      <View className="flex-row items-center justify-between">
        <Text
          className="text-primary font-bold text-sm"
          style={{ fontFamily: Fonts.bold }}
        >
          {formatRupiah(item.harga)}
        </Text>

        {qtyInCart > 0 ? (
          <TouchableOpacity
            onPress={() => onDecrement(item.id)}
            className="bg-slate-100 rounded-full p-1"
          >
            <MaterialIcons name="remove" size={16} color={Colors.text} />
          </TouchableOpacity>
        ) : null}
      </View>

      {qtyInCart > 0 ? (
        <View className="absolute top-2 right-2 bg-primary rounded-full min-w-[24px] h-6 px-1.5 items-center justify-center shadow-sm">
          <Text
            className="text-white text-xs font-bold"
            style={{ fontFamily: Fonts.bold }}
          >
            {qtyInCart}x
          </Text>
        </View>
      ) : (
        <View className="absolute top-2 right-2 bg-white/90 rounded-full p-0.5">
          <MaterialIcons name="add-circle" size={22} color={Colors.primary} />
        </View>
      )}
    </TouchableOpacity>
  );
}
