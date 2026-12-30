import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import BottomSheet from '@gorhom/bottom-sheet';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';
import CartSheet from '@/features/kasir/components/CartSheet';
import MenuGridCard from '@/features/kasir/components/MenuGridCard';
import PaymentModal, {
  PaymentConfirmationPayload,
} from '@/features/kasir/components/PaymentModal';
import SaveToCartModal from '@/features/kasir/components/SaveToCartModal';
import { useCartOrders } from '@/features/kasir/hooks/useCartOrders';
import { CartItem, useTransactions } from '@/features/kasir/hooks/useTransactions';
import { Menu, useMenu } from '@/features/menu/hooks/useMenu';
import { formatRupiah } from '@/utils/format';

export default function KasirScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [activeKategori, setActiveKategori] = useState('Semua');
  const [searchVisible, setSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { menus, loading: loadingMenu, refreshMenus } = useMenu({
    onlyActive: true,
  });
  const { checkout, loading: loadingCheckout } = useTransactions();
  const {
    orders: pendingOrders,
    saving: savingCart,
    refreshOrders,
    saveToCart,
  } = useCartOrders();

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const sheetRef = useRef<BottomSheet | null>(null);
  const [paymentVisible, setPaymentVisible] = useState(false);
  const [saveCartVisible, setSaveCartVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void refreshMenus();
      void refreshOrders();
    }, [refreshMenus, refreshOrders])
  );

  useEffect(() => {
    if (menus.length === 0) {
      return;
    }
    const activeMenuMap = new Map(menus.map((m) => [m.id, m]));
    setCartItems((prev) =>
      prev
        .filter((item) => activeMenuMap.has(item.id))
        .map((item) => {
          const fresh = activeMenuMap.get(item.id);
          if (!fresh) {
            return item;
          }
          return {
            ...item,
            nama: fresh.nama,
            harga: fresh.harga,
            gambar_url: fresh.gambar_url,
          };
        })
    );
  }, [menus]);

  const categories = useMemo(() => {
    return ['Semua', ...new Set(menus.map((item) => item.kategori))];
  }, [menus]);

  const filteredMenu = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase();
    return menus.filter((item) => {
      const matchCategory =
        activeKategori === 'Semua' || item.kategori === activeKategori;
      if (!matchCategory) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return (
        item.nama.toLowerCase().includes(keyword) ||
        item.kategori.toLowerCase().includes(keyword)
      );
    });
  }, [menus, activeKategori, searchQuery]);

  const cartQtyMap = useMemo(() => {
    return new Map(cartItems.map((item) => [item.id, item.qty]));
  }, [cartItems]);

  const handleAddToCart = (item: Menu) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: item.id,
          nama: item.nama,
          harga: item.harga,
          gambar_url: item.gambar_url,
          qty: 1,
        },
      ];
    });
  };

  const handleUpdateQty = (id: number, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, qty: item.qty + delta } : item
        )
        .filter((item) => item.qty > 0)
    );
  };

  const handleToggleSearch = () => {
    setSearchVisible((prev) => {
      if (prev) {
        setSearchQuery('');
      }
      return !prev;
    });
  };

  const handleSavePendingCart = async (label: string, catatan: string) => {
    try {
      const created = await saveToCart({
        label,
        catatan,
        items: cartItems,
        kasirNama: user?.nama ?? null,
      });

      setSaveCartVisible(false);
      sheetRef.current?.close();
      setCartItems([]);

      Alert.alert(
        'Tersimpan di Cart 🛒',
        `Pesanan "${created.label}" (${formatRupiah(created.total)}) disimpan sebagai transaksi belum dibayar.`,
        [
          { text: 'Lanjut Kasir', style: 'cancel' },
          {
            text: 'Lihat Cart',
            onPress: () => router.push('/cart'),
          },
        ]
      );
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan pesanan ke cart.';
      Alert.alert('Gagal Menyimpan', msg);
    }
  };

  const handlePaymentSuccess = async (payload: PaymentConfirmationPayload) => {
    try {
      const result = await checkout({
        bayar: payload.bayar,
        items: cartItems,
        metodePembayaran: payload.metodePembayaran,
        catatan: payload.catatan,
      });

      setPaymentVisible(false);
      sheetRef.current?.close();
      setCartItems([]);

      Alert.alert(
        'Transaksi Berhasil ✅',
        `Nota: ${result.nomor_nota}\nMetode: ${result.metode_pembayaran.toUpperCase()}\nTotal: ${formatRupiah(result.total)}\nBayar: ${formatRupiah(result.bayar)}\nKembalian: ${formatRupiah(result.kembalian)}`,
        [{ text: 'Transaksi Baru', style: 'default' }]
      );
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Gagal menyimpan transaksi ke server.';
      Alert.alert('Transaksi Gagal', msg);
    }
  };

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.harga * item.qty,
    0
  );
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const pendingCount = pendingOrders.length;

  return (
    <SafeScreen backgroundColor={Colors.surface}>
      <View className="flex-1 w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <View>
            <Text
              className="text-xl font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Kasir
            </Text>
            <View className="flex-row items-center gap-1 mt-0.5">
              <View className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <Text
                className="text-[11px] text-slate-400"
                style={{ fontFamily: Fonts.medium }}
              >
                Stok & harga tersinkronisasi realtime
              </Text>
            </View>
          </View>

          <View className="flex-row items-center gap-2">
            <TouchableOpacity
              onPress={handleToggleSearch}
              className={`p-2 rounded-full ${
                searchVisible ? 'bg-primary/15' : 'bg-slate-100'
              }`}
            >
              <MaterialIcons
                name={searchVisible ? 'close' : 'search'}
                size={22}
                color={searchVisible ? Colors.primary : Colors.textSecondary}
              />
            </TouchableOpacity>

            {/* Ikon Cart: klik untuk melihat seluruh transaksi yang belum dibayar */}
            <TouchableOpacity
              onPress={() => router.push('/cart')}
              className="p-2 rounded-full bg-primary/10 relative"
            >
              <MaterialIcons
                name="shopping-cart"
                size={22}
                color={Colors.primary}
              />
              {pendingCount > 0 ? (
                <View className="absolute -top-1 -right-1 bg-rose-500 rounded-full h-5 min-w-[20px] px-1 items-center justify-center border-2 border-white">
                  <Text className="text-white text-[10px] font-bold">
                    {pendingCount}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
          </View>
        </View>

        {searchVisible ? (
          <View className="bg-white px-4 pb-3 border-b border-slate-100">
            <View className="flex-row items-center bg-slate-100 rounded-xl px-3 py-2">
              <MaterialIcons
                name="search"
                size={18}
                color={Colors.textSecondary}
              />
              <TextInput
                autoFocus
                placeholder="Ketik nama menu..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                className="flex-1 ml-2 text-slate-900 font-medium"
                style={{ fontFamily: Fonts.medium }}
              />
              {searchQuery.length > 0 ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <MaterialIcons
                    name="cancel"
                    size={18}
                    color={Colors.textSecondary}
                  />
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        ) : null}

        <View className="bg-white py-3 border-b border-slate-100">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
          >
            {categories.map((kat) => {
              const isSelected = activeKategori === kat;
              return (
                <TouchableOpacity
                  key={kat}
                  onPress={() => setActiveKategori(kat)}
                  className={`px-4 py-2 rounded-full border ${
                    isSelected
                      ? 'bg-primary border-primary'
                      : 'bg-white border-slate-200'
                  }`}
                >
                  <Text
                    className={`font-semibold text-sm ${
                      isSelected ? 'text-white' : 'text-slate-600'
                    }`}
                    style={{
                      fontFamily: isSelected ? Fonts.bold : Fonts.medium,
                    }}
                  >
                    {kat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {loadingMenu && menus.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16, paddingBottom: 120 }}
          >
            {filteredMenu.length === 0 ? (
              <View className="flex-1 items-center justify-center pt-20">
                <MaterialIcons
                  name="restaurant-menu"
                  size={48}
                  color={Colors.border}
                />
                <Text
                  className="text-slate-400 font-medium mt-3"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Menu tidak ditemukan atau sedang habis
                </Text>
              </View>
            ) : (
              <View className="flex-row flex-wrap justify-between gap-y-4">
                {filteredMenu.map((item) => (
                  <MenuGridCard
                    key={item.id}
                    item={item}
                    qtyInCart={cartQtyMap.get(item.id) ?? 0}
                    onAdd={handleAddToCart}
                    onDecrement={(id) => handleUpdateQty(id, -1)}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        )}

        {cartCount > 0 ? (
          <View className="absolute bottom-4 left-4 right-4 bg-slate-900 rounded-2xl p-3.5 flex-row items-center justify-between shadow-lg z-50">
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => sheetRef.current?.snapToIndex(0)}
              className="flex-row items-center gap-2.5 flex-1 pr-2"
            >
              <View className="bg-primary h-9 w-9 rounded-full items-center justify-center">
                <Text
                  className="text-white font-bold text-sm"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {cartCount}
                </Text>
              </View>
              <View className="flex-1">
                <Text
                  className="text-slate-300 text-[10px]"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Ketuk detail
                </Text>
                <Text
                  className="text-white text-base font-bold"
                  style={{ fontFamily: Fonts.bold }}
                  numberOfLines={1}
                >
                  {formatRupiah(cartTotal)}
                </Text>
              </View>
            </TouchableOpacity>

            <View className="flex-row items-center gap-2">
              <TouchableOpacity
                onPress={() => setSaveCartVisible(true)}
                className="bg-amber-500/20 border border-amber-400/50 px-3 py-2 rounded-xl flex-row items-center gap-1"
              >
                <MaterialIcons
                  name="add-shopping-cart"
                  size={16}
                  color={Colors.secondary}
                />
                <Text
                  className="text-amber-300 font-bold text-xs"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Cart
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setPaymentVisible(true)}
                className="bg-primary px-3.5 py-2 rounded-xl flex-row items-center gap-1"
              >
                <Text
                  className="text-white font-bold text-xs"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Bayar
                </Text>
                <MaterialIcons name="chevron-right" size={18} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </View>

      <CartSheet
        sheetRef={sheetRef}
        cartItems={cartItems}
        onClose={() => sheetRef.current?.close()}
        onClearCart={() => setCartItems([])}
        onUpdateQty={handleUpdateQty}
        onSaveToCart={() => {
          sheetRef.current?.close();
          setTimeout(() => setSaveCartVisible(true), 220);
        }}
        onPay={() => {
          sheetRef.current?.close();
          setTimeout(() => setPaymentVisible(true), 220);
        }}
      />

      <SaveToCartModal
        visible={saveCartVisible}
        cartItems={cartItems}
        saving={savingCart}
        defaultLabel={`Meja ${pendingCount + 1}`}
        onClose={() => setSaveCartVisible(false)}
        onConfirm={handleSavePendingCart}
      />

      <PaymentModal
        visible={paymentVisible}
        totalPesanan={cartTotal}
        submitting={loadingCheckout}
        onClose={() => setPaymentVisible(false)}
        onSuccess={handlePaymentSuccess}
      />
    </SafeScreen>
  );
}
