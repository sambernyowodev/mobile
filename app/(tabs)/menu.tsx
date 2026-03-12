import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Colors } from '../../constants/Colors';

// Dummy data
const MENU_ITEMS = [
  { id: 1, nama: 'Bakso Biasa', harga: 15000, kategori: 'Bakso', aktif: true },
  { id: 2, nama: 'Bakso Urat', harga: 20000, kategori: 'Bakso', aktif: true },
  { id: 3, nama: 'Bakso Telur', harga: 18000, kategori: 'Bakso', aktif: true },
  { id: 5, nama: 'Es Teh', harga: 5000, kategori: 'Minuman', aktif: true },
  { id: 6, nama: 'Teh Hangat', harga: 4000, kategori: 'Minuman', aktif: true },
];

export default function MenuScreen() {
  const [search, setSearch] = useState('');
  
  // Group by category
  const groupedMenu = MENU_ITEMS.reduce((acc, item) => {
    if (!acc[item.kategori]) acc[item.kategori] = [];
    acc[item.kategori].push(item);
    return acc;
  }, {} as Record<string, typeof MENU_ITEMS>);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.surface }}>
      <View className="flex h-full w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        {/* Header */}
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>Daftar Menu</Text>
          <TouchableOpacity className="flex-row items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full">
            <MaterialIcons name="add" size={18} color={Colors.primary} />
            <Text className="text-primary font-bold text-sm" style={{ fontFamily: 'Inter_600SemiBold' }}>Tambah</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View className="bg-white p-4 pt-2 border-b border-slate-100">
          <View className="flex-row items-center bg-slate-100 rounded-xl px-3 py-2">
            <MaterialIcons name="search" size={20} color={Colors.textSecondary} />
            <TextInput 
              placeholder="Cari menu..." 
              className="flex-1 ml-2 font-medium text-slate-900"
              style={{ fontFamily: 'Inter_500Medium' }}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>

        {/* Menu List */}
        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          {Object.entries(groupedMenu).map(([kategori, items]) => (
            <View key={kategori} className="mb-6">
              <Text className="text-slate-500 font-bold mb-3 uppercase tracking-wider text-xs" style={{ fontFamily: 'Inter_700Bold' }}>
                {kategori}
              </Text>
              <View className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                {items.map((item, index) => (
                  <View 
                    key={item.id} 
                    className={`flex-row items-center justify-between p-4 ${index !== items.length - 1 ? 'border-b border-slate-100' : ''}`}
                  >
                    <View className="flex-row items-center gap-3">
                      <View className="h-10 w-10 bg-primary/10 rounded-lg items-center justify-center">
                        <MaterialIcons name={item.kategori === 'Minuman' ? 'local-drink' : 'fastfood'} size={20} color={Colors.primary} />
                      </View>
                      <View>
                        <Text className="text-slate-900 font-bold text-base" style={{ fontFamily: 'Inter_700Bold' }}>{item.nama}</Text>
                        <Text className="text-primary font-bold text-sm" style={{ fontFamily: 'Inter_600SemiBold' }}>Rp {item.harga.toLocaleString('id-ID')}</Text>
                      </View>
                    </View>
                    <View className="flex-row items-center gap-2">
                      <View className="bg-emerald-100 px-2 py-1 rounded">
                         <Text className="text-emerald-700 text-[10px] uppercase font-bold" style={{ fontFamily: 'Inter_700Bold' }}>Aktif</Text>
                      </View>
                      <TouchableOpacity className="p-2">
                         <MaterialIcons name="more-vert" size={20} color={Colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
