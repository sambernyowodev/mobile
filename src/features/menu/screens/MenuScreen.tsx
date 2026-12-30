import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';
import MenuFormModal from '@/features/menu/components/MenuFormModal';
import MenuListItem from '@/features/menu/components/MenuListItem';
import { Menu, useMenu } from '@/features/menu/hooks/useMenu';

export default function MenuScreen() {
  const { user } = useAuth();
  const isOwner = user?.role === 'owner';
  const {
    menus,
    loading,
    submitting,
    refreshMenus,
    upsertMenu,
    toggleMenuAktif,
    deleteMenu,
  } = useMenu({ onlyActive: false });

  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handlePullRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshMenus();
    } finally {
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      void refreshMenus();
    }, [refreshMenus])
  );

  const filteredMenus = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) {
      return menus;
    }
    return menus.filter(
      (item) =>
        item.nama.toLowerCase().includes(keyword) ||
        item.kategori.toLowerCase().includes(keyword)
    );
  }, [menus, search]);

  const groupedMenu = useMemo(() => {
    return filteredMenus.reduce<Record<string, Menu[]>>((acc, item) => {
      if (!acc[item.kategori]) {
        acc[item.kategori] = [];
      }
      acc[item.kategori].push(item);
      return acc;
    }, {});
  }, [filteredMenus]);

  const handleAdd = () => {
    setSelectedMenu(null);
    setModalVisible(true);
  };

  const handleEdit = (item: Menu) => {
    setSelectedMenu(item);
    setModalVisible(true);
  };

  const handleToggle = async (id: number, currentAktif: boolean) => {
    try {
      await toggleMenuAktif(id, currentAktif);
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal mengubah status stok.';
      Alert.alert('Gagal', msg);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMenu(id);
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal menghapus menu.';
      Alert.alert('Gagal', msg);
    }
  };

  return (
    <SafeScreen backgroundColor={Colors.surface}>
      <View className="flex-1 w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <View>
            <Text
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Daftar Menu
            </Text>
            {isOwner ? null : (
              <Text
                className="text-[11px] text-slate-400"
                style={{ fontFamily: Fonts.medium }}
              >
                Klik Tersedia/Habis untuk update stok realtime
              </Text>
            )}
          </View>

          {isOwner ? (
            <TouchableOpacity
              onPress={handleAdd}
              className="flex-row items-center gap-1 bg-primary/10 px-3 py-1.5 rounded-full"
            >
              <MaterialIcons name="add" size={18} color={Colors.primary} />
              <Text
                className="text-primary font-bold text-sm"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Tambah
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => {
                void refreshMenus();
              }}
              className="p-2 rounded-full bg-slate-100"
            >
              <MaterialIcons
                name="refresh"
                size={20}
                color={Colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>

        <View className="bg-white p-4 pt-2 border-b border-slate-100">
          <View className="flex-row items-center bg-slate-100 rounded-xl px-3 py-2">
            <MaterialIcons
              name="search"
              size={20}
              color={Colors.textSecondary}
            />
            <TextInput
              placeholder="Cari menu atau kategori..."
              className="flex-1 ml-2 font-medium text-slate-900"
              style={{ fontFamily: Fonts.medium }}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 ? (
              <TouchableOpacity onPress={() => setSearch('')}>
                <MaterialIcons
                  name="cancel"
                  size={20}
                  color={Colors.textSecondary}
                />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        {loading && menus.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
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
            {Object.keys(groupedMenu).length === 0 ? (
              <View className="flex-1 items-center justify-center pt-20">
                <MaterialIcons
                  name="search-off"
                  size={64}
                  color={Colors.textSecondary}
                  style={{ opacity: 0.2 }}
                />
                <Text
                  className="text-slate-400 mt-4 text-center font-medium"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Menu tidak ditemukan
                </Text>
              </View>
            ) : (
              Object.entries(groupedMenu).map(([kategori, items]) => (
                <View key={kategori} className="mb-6">
                  <Text
                    className="text-slate-500 font-bold mb-3 uppercase tracking-wider text-xs"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {kategori}
                  </Text>
                  <View className="bg-white rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                    {items.map((item, index) => (
                      <MenuListItem
                        key={item.id}
                        item={item}
                        isLast={index === items.length - 1}
                        onEdit={handleEdit}
                        onDelete={(id) => {
                          void handleDelete(id);
                        }}
                        onToggle={(id, currentAktif) => {
                          void handleToggle(id, currentAktif);
                        }}
                      />
                    ))}
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}
      </View>

      {isOwner ? (
        <MenuFormModal
          visible={modalVisible}
          submitting={submitting}
          onClose={() => setModalVisible(false)}
          initialData={selectedMenu}
          onSubmit={upsertMenu}
        />
      ) : null}
    </SafeScreen>
  );
}
