import { View, Text, ScrollView, TouchableOpacity, TextInput, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useMemo } from 'react';
import { Colors } from '../../constants/Colors';
import { useMenu } from '../../hooks/useMenu';
import MenuListItem from '../../components/menu/MenuListItem';
import MenuFormModal from '../../components/menu/MenuFormModal';

export default function MenuScreen() {
  const { menus, loading, upsertMenu, toggleMenuAktif } = useMenu();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<any>(null);
  
  // Filter and Group by category
  const filteredMenus = useMemo(() => {
    return menus.filter(item => 
      item.nama.toLowerCase().includes(search.toLowerCase()) ||
      item.kategori.toLowerCase().includes(search.toLowerCase())
    );
  }, [menus, search]);

  const groupedMenu = useMemo(() => {
    return filteredMenus.reduce((acc, item) => {
      if (!acc[item.kategori]) acc[item.kategori] = [];
      acc[item.kategori].push(item);
      return acc;
    }, {} as Record<string, typeof menus>);
  }, [filteredMenus]);

  const handleAdd = () => {
    setSelectedMenu(null);
    setModalVisible(true);
  };

  const handleEdit = (item: any) => {
    setSelectedMenu(item);
    setModalVisible(true);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.surface }}>
      <View className="flex h-full w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        {/* Header */}
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>Daftar Menu</Text>
          <TouchableOpacity 
            onPress={handleAdd}
            className="flex-row items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full"
          >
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
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <MaterialIcons name="cancel" size={20} color={Colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Menu List */}
        {loading && menus.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
            {Object.keys(groupedMenu).length === 0 ? (
              <View className="flex-1 items-center justify-center pt-20">
                <MaterialIcons name="search-off" size={64} color={Colors.textSecondary} style={{ opacity: 0.2 }} />
                <Text className="text-slate-400 mt-4 text-center font-medium" style={{ fontFamily: 'Inter_500Medium' }}>
                  Menu tidak ditemukan
                </Text>
              </View>
            ) : (
              Object.entries(groupedMenu).map(([kategori, items]) => (
                <View key={kategori} className="mb-6">
                  <Text className="text-slate-500 font-bold mb-3 uppercase tracking-wider text-xs" style={{ fontFamily: 'Inter_700Bold' }}>
                    {kategori}
                  </Text>
                  <View className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                    {items.map((item, index) => (
                      <MenuListItem 
                        key={item.id}
                        item={item}
                        isLast={index === items.length - 1}
                        onEdit={handleEdit}
                        onToggle={toggleMenuAktif}
                      />
                    ))}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}
      </View>

      <MenuFormModal 
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        initialData={selectedMenu}
        onSubmit={upsertMenu}
      />
    </SafeAreaView>
  );
}
