import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import EditCartOrderModal from '@/features/kasir/components/EditCartOrderModal';
import PaymentModal, {
  PaymentConfirmationPayload,
} from '@/features/kasir/components/PaymentModal';
import { useCartOrders } from '@/features/kasir/hooks/useCartOrders';
import { useTransactions } from '@/features/kasir/hooks/useTransactions';
import { useMenu } from '@/features/menu/hooks/useMenu';
import { PendingCartOrder } from '@/types/models';
import { formatRupiah, formatTimeWib } from '@/utils/format';

export default function CartScreen() {
  const router = useRouter();
  const {
    orders,
    loading,
    saving,
    refreshOrders,
    updateCartOrder,
    removeCartOrder,
  } = useCartOrders();
  const { menus: activeMenus } = useMenu({ onlyActive: true });
  const { checkout, loading: paying } = useTransactions();

  const [refreshing, setRefreshing] = useState(false);
  const [editingOrder, setEditingOrder] = useState<PendingCartOrder | null>(
    null
  );
  const [payingOrder, setPayingOrder] = useState<PendingCartOrder | null>(null);

  useFocusEffect(
    useCallback(() => {
      void refreshOrders();
    }, [refreshOrders])
  );

  const handlePullRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshOrders();
    } finally {
      setRefreshing(false);
    }
  };

  const executeDeleteOrder = async (id: number) => {
    try {
      await removeCartOrder(id);
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal menghapus pesanan cart.';
      Alert.alert('Gagal', msg);
    }
  };

  const handleDeleteOrder = (order: PendingCartOrder) => {
    Alert.alert(
      'Hapus Transaksi Cart',
      `Yakin ingin menghapus pesanan "${order.label}" (${formatRupiah(order.total)}) yang belum dibayar?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            void executeDeleteOrder(order.id);
          },
        },
      ]
    );
  };

  const handlePaymentSuccess = async (payload: PaymentConfirmationPayload) => {
    if (!payingOrder) {
      return;
    }

    try {
      const result = await checkout({
        bayar: payload.bayar,
        items: payingOrder.items,
        metodePembayaran: payload.metodePembayaran,
        catatan:
          payload.catatan.trim() ||
          payingOrder.catatan ||
          payingOrder.label,
      });

      // Hapus dari daftar cart setelah berhasil tercatat sebagai transaksi resmi
      await removeCartOrder(payingOrder.id);
      setPayingOrder(null);

      Alert.alert(
        'Pembayaran Berhasil ✅',
        `Pesanan "${payingOrder.label}" telah lunas dan masuk ke riwayat transaksi.\n\nNota: ${result.nomor_nota}\nTotal: ${formatRupiah(result.total)}\nBayar: ${formatRupiah(result.bayar)}\nKembalian: ${formatRupiah(result.kembalian)}`
      );
    } catch (error: unknown) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Gagal menyelesaikan pembayaran.';
      Alert.alert('Pembayaran Gagal', msg);
    }
  };

  const totalUnpaidAmount = orders.reduce((sum, ord) => sum + ord.total, 0);

  return (
    <SafeScreen backgroundColor={Colors.surface} includeBottomInset>
      <View className="flex-1 w-full flex-col max-w-md mx-auto bg-slate-50">
        {/* Header */}
        <View className="bg-white px-4 py-3.5 border-b border-slate-100 flex-row items-center justify-between">
          <View className="flex-row items-center gap-3 flex-1">
            <TouchableOpacity
              onPress={() => router.back()}
              className="p-2 rounded-xl bg-slate-100"
            >
              <MaterialIcons name="arrow-back" size={20} color={Colors.text} />
            </TouchableOpacity>
            <View className="flex-1">
              <Text
                className="text-lg font-bold text-slate-900"
                style={{ fontFamily: Fonts.bold }}
              >
                Cart Belum Dibayar
              </Text>
              <Text
                className="text-xs text-slate-400"
                style={{ fontFamily: Fonts.medium }}
              >
                {orders.length} pesanan menunggu pembayaran
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => router.replace('/(tabs)/transaksi')}
            className="bg-primary/10 px-3 py-1.5 rounded-full flex-row items-center gap-1"
          >
            <MaterialIcons name="add" size={16} color={Colors.primary} />
            <Text
              className="text-primary text-xs font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              Kasir
            </Text>
          </TouchableOpacity>
        </View>

        {/* Summary Strip */}
        {orders.length > 0 ? (
          <View className="bg-amber-50/90 border-b border-amber-200/70 px-4 py-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <MaterialIcons
                name="pending-actions"
                size={18}
                color={Colors.primaryDark}
              />
              <Text
                className="text-amber-900 text-xs font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Total Belum Dibayar ({orders.length} Nota)
              </Text>
            </View>
            <Text
              className="text-primaryDark text-sm font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              {formatRupiah(totalUnpaidAmount)}
            </Text>
          </View>
        ) : null}

        {loading && orders.length === 0 ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color={Colors.primary} />
          </View>
        ) : (
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ padding: 16, paddingBottom: 40, gap: 14 }}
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
            {orders.length === 0 ? (
              <View className="items-center justify-center py-20 px-6 bg-white rounded-3xl border border-dashed border-slate-200">
                <View className="h-16 w-16 rounded-full bg-slate-100 items-center justify-center mb-4">
                  <MaterialIcons
                    name="shopping-cart"
                    size={32}
                    color={Colors.border}
                  />
                </View>
                <Text
                  className="text-slate-700 font-bold text-base"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Tidak Ada Pesanan Belum Dibayar
                </Text>
                <Text
                  className="text-slate-400 text-xs text-center mt-1.5 leading-5"
                  style={{ fontFamily: Fonts.regular }}
                >
                  Pesanan yang disimpan dari Kasir (Bayar Nanti) akan muncul di sini hingga dilunasi.
                </Text>
                <TouchableOpacity
                  onPress={() => router.back()}
                  className="mt-5 bg-primary px-5 py-3 rounded-2xl flex-row items-center gap-2"
                >
                  <MaterialIcons
                    name="point-of-sale"
                    size={18}
                    color="white"
                  />
                  <Text
                    className="text-white font-bold text-sm"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    Kembali ke Kasir
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              orders.map((order) => {
                const totalQty = order.items.reduce(
                  (sum, it) => sum + it.qty,
                  0
                );

                return (
                  <View
                    key={order.id}
                    className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm"
                  >
                    {/* Card Header */}
                    <View className="flex-row items-start justify-between pb-3 border-b border-slate-100">
                      <View className="flex-1 pr-2">
                        <View className="flex-row items-center gap-2">
                          <Text
                            className="text-slate-900 font-bold text-base"
                            style={{ fontFamily: Fonts.bold }}
                            numberOfLines={1}
                          >
                            {order.label}
                          </Text>
                          <View className="bg-amber-100 px-2 py-0.5 rounded-full">
                            <Text
                              className="text-amber-800 text-[10px] font-bold uppercase"
                              style={{ fontFamily: Fonts.bold }}
                            >
                              Belum Bayar
                            </Text>
                          </View>
                        </View>
                        <Text
                          className="text-slate-400 text-xs mt-1"
                          style={{ fontFamily: Fonts.medium }}
                        >
                          {formatTimeWib(order.created_at)} WIB • {totalQty}{' '}
                          item
                          {order.kasir_nama ? ` • ${order.kasir_nama}` : ''}
                        </Text>
                        {order.catatan ? (
                          <Text
                            className="text-slate-500 text-xs italic mt-1"
                            style={{ fontFamily: Fonts.regular }}
                          >
                            Catatan: {order.catatan}
                          </Text>
                        ) : null}
                      </View>

                      <Text
                        className="text-primary font-bold text-lg"
                        style={{ fontFamily: Fonts.bold }}
                      >
                        {formatRupiah(order.total)}
                      </Text>
                    </View>

                    {/* Item List Preview */}
                    <View className="py-3 gap-1.5">
                      {order.items.map((item) => (
                        <View
                          key={`${order.id}-${item.id}`}
                          className="flex-row items-center justify-between"
                        >
                          <Text
                            className="text-slate-700 text-xs flex-1 pr-2"
                            style={{ fontFamily: Fonts.medium }}
                            numberOfLines={1}
                          >
                            {item.qty}x {item.nama}
                          </Text>
                          <Text
                            className="text-slate-500 text-xs font-semibold"
                            style={{ fontFamily: Fonts.semiBold }}
                          >
                            {formatRupiah(item.harga * item.qty)}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {/* Action Buttons: Edit, Hapus, Bayar */}
                    <View className="flex-row items-center gap-2 pt-3 border-t border-slate-100">
                      <TouchableOpacity
                        onPress={() => setEditingOrder(order)}
                        className="flex-1 bg-slate-100 py-2.5 rounded-xl flex-row items-center justify-center gap-1"
                      >
                        <MaterialIcons
                          name="edit"
                          size={16}
                          color={Colors.text}
                        />
                        <Text
                          className="text-slate-800 text-xs font-bold"
                          style={{ fontFamily: Fonts.bold }}
                        >
                          Edit Item
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleDeleteOrder(order)}
                        className="bg-rose-50 px-3.5 py-2.5 rounded-xl flex-row items-center justify-center gap-1"
                      >
                        <MaterialIcons
                          name="delete-outline"
                          size={16}
                          color={Colors.danger}
                        />
                        <Text
                          className="text-rose-600 text-xs font-bold"
                          style={{ fontFamily: Fonts.bold }}
                        >
                          Hapus
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => setPayingOrder(order)}
                        className="flex-1 bg-primary py-2.5 rounded-xl flex-row items-center justify-center gap-1 shadow-sm"
                      >
                        <MaterialIcons
                          name="payments"
                          size={16}
                          color="white"
                        />
                        <Text
                          className="text-white text-xs font-bold"
                          style={{ fontFamily: Fonts.bold }}
                        >
                          Bayar
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </ScrollView>
        )}
      </View>

      <EditCartOrderModal
        order={editingOrder}
        activeMenus={activeMenus}
        saving={saving}
        onClose={() => setEditingOrder(null)}
        onSave={async (input) => {
          await updateCartOrder(input);
        }}
        onDeleteOrder={(id) => {
          void executeDeleteOrder(id);
        }}
      />

      <PaymentModal
        visible={Boolean(payingOrder)}
        totalPesanan={payingOrder?.total ?? 0}
        initialCatatan={payingOrder?.catatan ?? ''}
        submitting={paying}
        onClose={() => setPayingOrder(null)}
        onSuccess={handlePaymentSuccess}
      />
    </SafeScreen>
  );
}
