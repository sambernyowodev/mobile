import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import {
  Modal,
  ScrollView,
  Share,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResolvedSafeInsets } from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { usePosPreferences } from '@/services/pos-preferences.service';
import { StoreProfile, TransactionHistoryItem } from '@/types/models';
import {
  formatLongDateId,
  formatRupiah,
  formatTimeWib,
  getWibDateString,
} from '@/utils/format';

interface TransactionDetailModalProps {
  transaction: TransactionHistoryItem | null;
  storeProfile?: StoreProfile;
  isOwner: boolean;
  onClose: () => void;
  onDelete: (id: number) => void;
}

export default function TransactionDetailModal({
  transaction,
  storeProfile,
  isOwner,
  onClose,
  onDelete,
}: Readonly<TransactionDetailModalProps>) {
  const insets = useResolvedSafeInsets();
  const { preferences } = usePosPreferences();

  if (!transaction) {
    return null;
  }

  const trxDateStr = getWibDateString(new Date(transaction.tanggal));
  const notaLabel =
    transaction.nomor_nota ?? `#${String(transaction.id).padStart(4, '0')}`;

  const handleShareReceipt = async () => {
    const storeName = storeProfile?.nama_toko ?? 'Warung Bakso Nusantara';
    const storeAddr = storeProfile?.alamat ?? '';
    const storePhone = storeProfile?.no_hp_toko
      ? `\nTelp/WA: ${storeProfile.no_hp_toko}`
      : '';

    const itemLines = transaction.detail_transaksi
      .map(
        (d) =>
          `• ${d.nama_menu}\n  ${d.qty} x ${formatRupiah(d.harga)} = ${formatRupiah(d.subtotal)}`
      )
      .join('\n');

    const kasirLine = preferences.showKasirOnReceipt
      ? `\nKasir  : ${transaction.kasir_nama ?? 'Kasir'}`
      : '';
    const noteLine = transaction.catatan
      ? `\nCatatan: ${transaction.catatan}`
      : '';

    const textReceipt = [
      `*${storeName}*`,
      `${storeAddr}${storePhone}`,
      '--------------------------------',
      `Nota   : ${notaLabel}`,
      `Waktu  : ${formatLongDateId(trxDateStr)} ${formatTimeWib(transaction.tanggal)} WIB${kasirLine}`,
      `Metode : ${transaction.metode_pembayaran.toUpperCase()}${noteLine}`,
      '--------------------------------',
      itemLines,
      '--------------------------------',
      `*TOTAL     : ${formatRupiah(transaction.total)}*`,
      `Bayar     : ${formatRupiah(transaction.bayar)}`,
      `Kembalian : ${formatRupiah(transaction.kembalian)}`,
      '--------------------------------',
      preferences.footerStruk,
    ].join('\n');

    try {
      await Share.share({ message: textReceipt });
    } catch (error: unknown) {
      console.warn('[Receipt] Gagal membagikan struk:', error);
    }
  };

  return (
    <Modal
      visible={Boolean(transaction)}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        className="flex-1 bg-slate-50"
        style={{ paddingTop: insets.top }}
      >
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm">
          <View>
            <Text
              className="text-lg font-bold text-slate-900"
              style={{ fontFamily: Fonts.bold }}
            >
              Struk Transaksi
            </Text>
            <Text
              className="text-xs text-slate-500"
              style={{ fontFamily: Fonts.medium }}
            >
              {notaLabel}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            className="p-2 bg-slate-100 rounded-full"
          >
            <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          className="flex-1 p-4"
          contentContainerStyle={{
            paddingBottom: Math.max(insets.bottom + 24, 36),
          }}
          showsVerticalScrollIndicator={false}
        >
          <View className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm mb-4">
            <View className="items-center pb-4 border-b border-dashed border-slate-200 mb-4">
              <View className="h-12 w-12 rounded-full bg-emerald-100 items-center justify-center mb-2">
                <MaterialIcons
                  name="receipt-long"
                  size={24}
                  color={Colors.success}
                />
              </View>
              {storeProfile ? (
                <>
                  <Text
                    className="text-slate-900 font-bold text-base text-center"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {storeProfile.nama_toko}
                  </Text>
                  <Text
                    className="text-slate-400 text-[11px] text-center"
                    style={{ fontFamily: Fonts.regular }}
                  >
                    {storeProfile.alamat}
                  </Text>
                  {storeProfile.no_hp_toko ? (
                    <Text
                      className="text-slate-400 text-[11px] text-center mb-1"
                      style={{ fontFamily: Fonts.regular }}
                    >
                      Telp/WA: {storeProfile.no_hp_toko}
                    </Text>
                  ) : null}
                </>
              ) : null}
              <Text
                className="text-primary font-bold text-2xl mt-2"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(transaction.total)}
              </Text>
              <Text
                className="text-slate-400 text-xs mt-1"
                style={{ fontFamily: Fonts.medium }}
              >
                {formatLongDateId(trxDateStr)} • {formatTimeWib(transaction.tanggal)} WIB
              </Text>
            </View>

            <View className="gap-2.5">
              <View className="flex-row justify-between">
                <Text
                  className="text-slate-500 text-xs"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Nomor Nota
                </Text>
                <Text
                  className="text-slate-900 text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {notaLabel}
                </Text>
              </View>

              {preferences.showKasirOnReceipt ? (
                <View className="flex-row justify-between">
                  <Text
                    className="text-slate-500 text-xs"
                    style={{ fontFamily: Fonts.medium }}
                  >
                    Dilayani Oleh
                  </Text>
                  <Text
                    className="text-slate-900 text-xs font-bold"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {transaction.kasir_nama ?? 'Kasir'}
                  </Text>
                </View>
              ) : null}

              <View className="flex-row justify-between">
                <Text
                  className="text-slate-500 text-xs"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Metode Pembayaran
                </Text>
                <View className="bg-primary/10 px-2.5 py-0.5 rounded-full">
                  <Text
                    className="text-primary text-[10px] font-bold uppercase"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {transaction.metode_pembayaran}
                  </Text>
                </View>
              </View>

              {transaction.catatan ? (
                <View className="flex-row justify-between">
                  <Text
                    className="text-slate-500 text-xs"
                    style={{ fontFamily: Fonts.medium }}
                  >
                    Catatan
                  </Text>
                  <Text
                    className="text-slate-700 text-xs font-medium max-w-[65%] text-right"
                    style={{ fontFamily: Fonts.medium }}
                  >
                    {transaction.catatan}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>

          <View className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm mb-4">
            <Text
              className="text-slate-900 font-bold text-sm mb-3"
              style={{ fontFamily: Fonts.bold }}
            >
              Rincian Pesanan ({transaction.detail_transaksi.length} Menu)
            </Text>

            {transaction.detail_transaksi.map((detail, idx) => (
              <View
                key={detail.id}
                className={`flex-row items-center justify-between py-3 ${
                  idx === transaction.detail_transaksi.length - 1
                    ? ''
                    : 'border-b border-slate-50'
                }`}
              >
                <View className="flex-1 pr-3">
                  <Text
                    className="text-slate-900 font-bold text-sm"
                    style={{ fontFamily: Fonts.semiBold }}
                  >
                    {detail.nama_menu}
                  </Text>
                  <Text
                    className="text-slate-400 text-xs mt-0.5"
                    style={{ fontFamily: Fonts.regular }}
                  >
                    {detail.qty} x {formatRupiah(detail.harga)}
                  </Text>
                </View>
                <Text
                  className="text-slate-900 font-bold text-sm"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {formatRupiah(detail.subtotal)}
                </Text>
              </View>
            ))}

            <View className="border-t border-slate-100 mt-3 pt-3 gap-2">
              <View className="flex-row justify-between">
                <Text
                  className="text-slate-500 text-xs"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Total Tagihan
                </Text>
                <Text
                  className="text-slate-900 text-sm font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {formatRupiah(transaction.total)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text
                  className="text-slate-500 text-xs"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Uang Diterima
                </Text>
                <Text
                  className="text-slate-700 text-xs font-bold"
                  style={{ fontFamily: Fonts.semiBold }}
                >
                  {formatRupiah(transaction.bayar)}
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text
                  className="text-emerald-700 text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Kembalian
                </Text>
                <Text
                  className="text-emerald-700 text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  {formatRupiah(transaction.kembalian)}
                </Text>
              </View>
            </View>

            <View className="border-t border-dashed border-slate-200 mt-4 pt-3">
              <Text
                className="text-center text-slate-400 text-xs italic"
                style={{ fontFamily: Fonts.regular }}
              >
                {preferences.footerStruk}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => {
              void handleShareReceipt();
            }}
            className="bg-primary rounded-2xl py-4 flex-row items-center justify-center gap-2 mb-3 shadow-sm"
          >
            <MaterialIcons name="share" size={20} color="white" />
            <Text
              className="text-white font-bold text-sm"
              style={{ fontFamily: Fonts.bold }}
            >
              Bagikan / Cetak Struk (WhatsApp / Printer)
            </Text>
          </TouchableOpacity>

          {isOwner ? (
            <TouchableOpacity
              onPress={() => {
                onClose();
                onDelete(transaction.id);
              }}
              className="bg-rose-50 border border-rose-100 rounded-2xl py-4 flex-row items-center justify-center gap-2"
            >
              <MaterialIcons
                name="delete-outline"
                size={20}
                color={Colors.danger}
              />
              <Text
                className="text-rose-600 font-bold text-sm"
                style={{ fontFamily: Fonts.bold }}
              >
                Hapus Transaksi Ini
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </View>
    </Modal>
  );
}
