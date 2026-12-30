import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useState } from 'react';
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
import { UpdateCartOrderInput } from '@/services/cart-order.service';
import { CartItem, Menu, PendingCartOrder } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface EditCartOrderModalProps {
  order: PendingCartOrder | null;
  activeMenus: ReadonlyArray<Menu>;
  saving: boolean;
  onClose: () => void;
  onSave: (input: UpdateCartOrderInput) => Promise<void>;
  onDeleteOrder: (id: number) => void;
}

export default function EditCartOrderModal({
  order,
  activeMenus,
  saving,
  onClose,
  onSave,
  onDeleteOrder,
}: Readonly<EditCartOrderModalProps>) {
  const insets = useResolvedSafeInsets();
  const [label, setLabel] = useState('');
  const [catatan, setCatatan] = useState('');
  const [items, setItems] = useState<CartItem[]>([]);
  const [showAddCatalog, setShowAddCatalog] = useState(false);
  const [menuSearch, setMenuSearch] = useState('');

  useEffect(() => {
    if (order) {
      setLabel(order.label);
      setCatatan(order.catatan ?? '');
      setItems(order.items);
      setShowAddCatalog(false);
      setMenuSearch('');
    }
  }, [order]);

  const filteredCatalog = useMemo(() => {
    const kw = menuSearch.trim().toLowerCase();
    if (!kw) {
      return activeMenus;
    }
    return activeMenus.filter(
      (m) =>
        m.nama.toLowerCase().includes(kw) ||
        m.kategori.toLowerCase().includes(kw)
    );
  }, [activeMenus, menuSearch]);

  if (!order) {
    return null;
  }

  const handleUpdateQty = (id: number, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleAddMenu = (menu: Menu) => {
    setItems((prev) => {
      const exists = prev.find((i) => i.id === menu.id);
      if (exists) {
        return prev.map((i) =>
          i.id === menu.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: menu.id,
          nama: menu.nama,
          harga: menu.harga,
          qty: 1,
          gambar_url: menu.gambar_url,
        },
      ];
    });
  };

  const total = items.reduce((sum, item) => sum + item.harga * item.qty, 0);

  const handleConfirmSave = async () => {
    if (items.length === 0) {
      Alert.alert(
        'Item Kosong',
        'Semua item telah dihapus. Hapus transaksi cart ini?',
        [
          { text: 'Batal', style: 'cancel' },
          {
            text: 'Hapus Cart',
            style: 'destructive',
            onPress: () => {
              onClose();
              onDeleteOrder(order.id);
            },
          },
        ]
      );
      return;
    }

    try {
      await onSave({
        id: order.id,
        label: label.trim() || order.label,
        catatan: catatan.trim() || null,
        items,
      });
      onClose();
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal memperbarui cart.';
      Alert.alert('Gagal Menyimpan', msg);
    }
  };

  return (
    <Modal
      visible={Boolean(order)}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => {
        if (!saving) {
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
            <View>
              <Text
                className="text-xl font-bold text-slate-900"
                style={{ fontFamily: Fonts.bold }}
              >
                Edit Pesanan Cart
              </Text>
              <Text
                className="text-xs text-slate-400"
                style={{ fontFamily: Fonts.medium }}
              >
                Ubah jumlah, hapus, atau tambah menu
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={saving}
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
            {/* Info Label & Catatan */}
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-4 gap-3">
              <View>
                <Text
                  className="text-slate-600 text-xs font-bold mb-1.5"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  Nama Pelanggan / Meja
                </Text>
                <View className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                  <TextInput
                    value={label}
                    onChangeText={setLabel}
                    editable={!saving}
                    placeholder="Meja 1"
                    className="text-slate-900 font-medium text-sm"
                    style={{ fontFamily: Fonts.medium }}
                  />
                </View>
              </View>

              <View>
                <Text
                  className="text-slate-600 text-xs font-bold mb-1.5"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  Catatan Pesanan
                </Text>
                <View className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5">
                  <TextInput
                    value={catatan}
                    onChangeText={setCatatan}
                    editable={!saving}
                    placeholder="Catatan opsional..."
                    className="text-slate-900 font-medium text-sm"
                    style={{ fontFamily: Fonts.medium }}
                  />
                </View>
              </View>
            </View>

            {/* Daftar Item Saat Ini */}
            <View className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm mb-4">
              <View className="flex-row items-center justify-between mb-3">
                <Text
                  className="text-slate-900 font-bold text-sm"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Item Pesanan ({items.length})
                </Text>
                <TouchableOpacity
                  onPress={() => setShowAddCatalog((prev) => !prev)}
                  className="bg-primary/10 px-3 py-1.5 rounded-full flex-row items-center gap-1"
                >
                  <MaterialIcons
                    name={showAddCatalog ? 'close' : 'add'}
                    size={16}
                    color={Colors.primary}
                  />
                  <Text
                    className="text-primary text-xs font-bold"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {showAddCatalog ? 'Tutup Menu' : 'Tambah Menu'}
                  </Text>
                </TouchableOpacity>
              </View>

              {items.length === 0 ? (
                <Text
                  className="text-center text-slate-400 text-xs py-4 italic"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Belum ada item. Tambahkan menu di bawah atau simpan untuk menghapus cart.
                </Text>
              ) : (
                items.map((item, idx) => (
                  <View
                    key={item.id}
                    className={`flex-row items-center justify-between py-3 ${
                      idx === items.length - 1 ? '' : 'border-b border-slate-100'
                    }`}
                  >
                    <View className="flex-1 pr-2">
                      <Text
                        className="text-slate-900 font-bold text-sm"
                        style={{ fontFamily: Fonts.bold }}
                        numberOfLines={1}
                      >
                        {item.nama}
                      </Text>
                      <Text
                        className="text-primary text-xs font-bold mt-0.5"
                        style={{ fontFamily: Fonts.semiBold }}
                      >
                        {formatRupiah(item.harga)} • Sub:{' '}
                        {formatRupiah(item.harga * item.qty)}
                      </Text>
                    </View>

                    <View className="flex-row items-center bg-slate-100 rounded-xl p-1">
                      <TouchableOpacity
                        disabled={saving}
                        onPress={() => handleUpdateQty(item.id, -1)}
                        className="h-7 w-7 bg-white rounded-lg items-center justify-center shadow-sm"
                      >
                        <MaterialIcons
                          name={item.qty === 1 ? 'delete-outline' : 'remove'}
                          size={16}
                          color={item.qty === 1 ? Colors.danger : Colors.text}
                        />
                      </TouchableOpacity>
                      <Text
                        className="w-7 text-center font-bold text-slate-900 text-sm"
                        style={{ fontFamily: Fonts.bold }}
                      >
                        {item.qty}
                      </Text>
                      <TouchableOpacity
                        disabled={saving}
                        onPress={() => handleUpdateQty(item.id, 1)}
                        className="h-7 w-7 bg-white rounded-lg items-center justify-center shadow-sm"
                      >
                        <MaterialIcons
                          name="add"
                          size={16}
                          color={Colors.primary}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
              )}
            </View>

            {/* Katalog Tambah Menu Cepat */}
            {showAddCatalog ? (
              <View className="bg-white p-4 rounded-3xl border border-primary/20 shadow-sm mb-8">
                <Text
                  className="text-slate-900 font-bold text-sm mb-2.5"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Pilih Menu Tambahan
                </Text>

                <View className="bg-slate-100 rounded-xl px-3 py-2 flex-row items-center mb-3">
                  <MaterialIcons
                    name="search"
                    size={18}
                    color={Colors.textSecondary}
                  />
                  <TextInput
                    placeholder="Cari menu..."
                    value={menuSearch}
                    onChangeText={setMenuSearch}
                    className="flex-1 ml-2 text-slate-900 text-xs"
                    style={{ fontFamily: Fonts.medium }}
                  />
                </View>

                {filteredCatalog.map((menu) => (
                  <TouchableOpacity
                    key={menu.id}
                    onPress={() => handleAddMenu(menu)}
                    className="flex-row items-center justify-between py-2.5 border-b border-slate-50"
                  >
                    <View className="flex-1 pr-2">
                      <Text
                        className="text-slate-800 font-bold text-xs"
                        style={{ fontFamily: Fonts.semiBold }}
                      >
                        {menu.nama}
                      </Text>
                      <Text
                        className="text-slate-400 text-[11px]"
                        style={{ fontFamily: Fonts.regular }}
                      >
                        {menu.kategori} • {formatRupiah(menu.harga)}
                      </Text>
                    </View>
                    <View className="bg-primary/10 px-2.5 py-1 rounded-lg flex-row items-center gap-0.5">
                      <MaterialIcons
                        name="add"
                        size={14}
                        color={Colors.primary}
                      />
                      <Text
                        className="text-primary text-xs font-bold"
                        style={{ fontFamily: Fonts.bold }}
                      >
                        Tambah
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
          </ScrollView>

          <View
            className="px-4 pt-4 bg-white border-t border-slate-100"
            style={{ paddingBottom: Math.max(insets.bottom + 12, 24) }}
          >
            <View className="flex-row items-center justify-between mb-3">
              <Text
                className="text-slate-500 text-xs font-bold uppercase"
                style={{ fontFamily: Fonts.bold }}
              >
                Total Terbaru
              </Text>
              <Text
                className="text-slate-900 text-xl font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(total)}
              </Text>
            </View>

            <TouchableOpacity
              disabled={saving}
              onPress={() => {
                void handleConfirmSave();
              }}
              className={`w-full py-4 rounded-2xl flex-row items-center justify-center gap-2 shadow-sm ${
                saving ? 'bg-slate-300' : 'bg-primary'
              }`}
            >
              {saving ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <MaterialIcons name="save" size={20} color="white" />
                  <Text
                    className="text-white font-bold text-base"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    SIMPAN PERUBAHAN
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
