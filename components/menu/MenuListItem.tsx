import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

interface MenuListItemProps {
  item: {
    id: number;
    nama: string;
    harga: number;
    kategori: string;
    aktif: number;
  };
  isLast: boolean;
  onEdit: (item: any) => void;
  onToggle: (id: number, currentAktif: number) => void;
}

export default function MenuListItem({ item, isLast, onEdit, onToggle }: MenuListItemProps) {
  const isAktif = item.aktif === 1;

  return (
    <View 
      className={`flex-row items-center justify-between p-4 ${!isLast ? 'border-b border-slate-100' : ''}`}
    >
      <View className="flex-row items-center gap-3">
        <View className={`h-10 w-10 ${isAktif ? 'bg-primary/10' : 'bg-slate-100'} rounded-lg items-center justify-center`}>
          <MaterialIcons 
            name={item.kategori === 'Minuman' ? 'local-drink' : 'fastfood'} 
            size={20} 
            color={isAktif ? Colors.primary : Colors.textSecondary} 
          />
        </View>
        <View>
          <Text 
            className={`font-bold text-base ${isAktif ? 'text-slate-900' : 'text-slate-400'}`} 
            style={{ fontFamily: 'Inter_700Bold' }}
          >
            {item.nama}
          </Text>
          <Text 
            className={`font-bold text-sm ${isAktif ? 'text-primary' : 'text-slate-300'}`} 
            style={{ fontFamily: 'Inter_600SemiBold' }}
          >
            Rp {item.harga.toLocaleString('id-ID')}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        <TouchableOpacity 
          onPress={() => onToggle(item.id, item.aktif)}
          className={`${isAktif ? 'bg-emerald-100' : 'bg-slate-200'} px-2 py-1 rounded`}
        >
           <Text 
            className={`${isAktif ? 'text-emerald-700' : 'text-slate-500'} text-[10px] uppercase font-bold`} 
            style={{ fontFamily: 'Inter_700Bold' }}
          >
            {isAktif ? 'Aktif' : 'Nonaktif'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onEdit(item)} className="p-2">
           <MaterialIcons name="edit" size={20} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
