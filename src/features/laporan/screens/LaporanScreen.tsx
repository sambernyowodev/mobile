import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import PeriodFilterBar from '@/components/filters/PeriodFilterBar';
import SafeScreen from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { useAuth } from '@/features/auth/context/AuthContext';
import { useTransactions } from '@/features/kasir/hooks/useTransactions';
import TransactionDetailModal from '@/features/laporan/components/TransactionDetailModal';
import { useStats } from '@/features/laporan/hooks/useStats';
import { useStoreProfile } from '@/features/settings/hooks/useStoreProfile';
import { RealtimeEntity, useRealtimeSync } from '@/services/supabase/realtime';
import {
  DailySalesItem,
  PeriodSummary,
  TransactionHistoryItem,
} from '@/types/models';
import {
  formatRupiah,
  formatShortDateId,
  formatTimeWib,
  getWibDateString,
} from '@/utils/format';
import {
  CustomDateRange,
  PeriodPreset,
  resolvePeriodRange,
} from '@/utils/period';

const REPORT_REALTIME_ENTITIES: ReadonlyArray<RealtimeEntity> = ['transaksi'];

const EMPTY_SUMMARY: PeriodSummary = {
  total_pendapatan: 0,
  total_transaksi: 0,
  total_item: 0,
  rata_rata_transaksi: 0,
  pendapatan_tunai: 0,
  pendapatan_non_tunai: 0,
};

export default function LaporanScreen() {
  const { user } = useAuth();
  const { storeProfile } = useStoreProfile();
  const { getPeriodAnalytics, loading: statsLoading } = useStats();
  const {
    getHistoryByRange,
    deleteTransaction,
    loading: trxLoading,
  } = useTransactions();

  const today = getWibDateString();
  const [preset, setPreset] = useState<PeriodPreset>('today');
  const [customRange, setCustomRange] = useState<CustomDateRange>({
    startDate: today,
    endDate: today,
  });
  const [refreshing, setRefreshing] = useState(false);

  const [summary, setSummary] = useState<PeriodSummary>(EMPTY_SUMMARY);
  const [breakdown, setBreakdown] = useState<DailySalesItem[]>([]);
  const [history, setHistory] = useState<TransactionHistoryItem[]>([]);
  const [selectedTrx, setSelectedTrx] =
    useState<TransactionHistoryItem | null>(null);

  const isOwner = user?.role === 'owner';

  const activeRange = useMemo(
    () => resolvePeriodRange(preset, customRange),
    [preset, customRange]
  );

  const fetchData = useCallback(async () => {
    try {
      const trxHistory = await getHistoryByRange(
        activeRange.startIso,
        activeRange.endIso
      );
      const analytics = await getPeriodAnalytics(activeRange, trxHistory);

      setHistory(trxHistory);
      setSummary(analytics.summary);
      setBreakdown(analytics.breakdown);
    } catch (error: unknown) {
      console.error('[Laporan] Gagal memuat data laporan:', error);
    }
  }, [activeRange, getHistoryByRange, getPeriodAnalytics]);

  useFocusEffect(
    useCallback(() => {
      void fetchData();
    }, [fetchData])
  );

  useRealtimeSync(REPORT_REALTIME_ENTITIES, () => {
    void fetchData();
  });

  const handlePullRefresh = async () => {
    setRefreshing(true);
    try {
      await fetchData();
    } finally {
      setRefreshing(false);
    }
  };

  const executeDeleteTransaction = async (id: number) => {
    try {
      await deleteTransaction(id);
      await fetchData();
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : 'Gagal menghapus transaksi.';
      Alert.alert('Gagal', msg);
    }
  };

  const handleDeleteTransaction = (id: number) => {
    Alert.alert(
      'Hapus Transaksi',
      'Yakin ingin menghapus transaksi ini? Pendapatan dan statistik akan langsung diperbarui secara realtime.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => {
            void executeDeleteTransaction(id);
          },
        },
      ]
    );
  };

  const loading = statsLoading || trxLoading;

  return (
    <SafeScreen backgroundColor={Colors.surface}>
      <View className="flex-1 w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        <View className="bg-white px-4 pt-4 pb-3 border-b border-slate-100">
          <Text
            className="text-xl font-bold text-slate-900"
            style={{ fontFamily: Fonts.bold }}
          >
            Laporan Penjualan
          </Text>
          <Text
            className="text-xs text-slate-500 mt-0.5"
            style={{ fontFamily: Fonts.medium }}
          >
            Periode: {activeRange.displayLabel}
          </Text>
        </View>

        <PeriodFilterBar
          selectedPreset={preset}
          customRange={customRange}
          onSelectPreset={setPreset}
          onChangeCustomRange={setCustomRange}
        />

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
          <View className="flex-row gap-3 mb-3">
            <View className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center mb-2">
                <MaterialIcons
                  name="account-balance-wallet"
                  size={16}
                  color={Colors.success}
                />
              </View>
              <Text
                className="text-slate-500 text-[11px] font-bold uppercase"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Total Omzet
              </Text>
              <Text
                className="text-slate-900 text-base font-bold mt-1"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(summary.total_pendapatan)}
              </Text>
            </View>

            <View className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center mb-2">
                <MaterialIcons name="receipt" size={16} color={Colors.info} />
              </View>
              <Text
                className="text-slate-500 text-[11px] font-bold uppercase"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Transaksi
              </Text>
              <Text
                className="text-slate-900 text-base font-bold mt-1"
                style={{ fontFamily: Fonts.bold }}
              >
                {summary.total_transaksi} nota ({summary.total_item} item)
              </Text>
            </View>
          </View>

          <View className="bg-white px-4 py-3 rounded-2xl border border-slate-100 shadow-sm mb-6 flex-row items-center justify-between">
            <View>
              <Text
                className="text-[10px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Tunai
              </Text>
              <Text
                className="text-xs font-bold text-slate-800 mt-0.5"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(summary.pendapatan_tunai)}
              </Text>
            </View>
            <View className="h-6 w-[1px] bg-slate-100" />
            <View>
              <Text
                className="text-[10px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                QRIS / Transfer
              </Text>
              <Text
                className="text-xs font-bold text-primary mt-0.5"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(summary.pendapatan_non_tunai)}
              </Text>
            </View>
            <View className="h-6 w-[1px] bg-slate-100" />
            <View className="items-end">
              <Text
                className="text-[10px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Rata-rata/Nota
              </Text>
              <Text
                className="text-xs font-bold text-emerald-700 mt-0.5"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatRupiah(summary.rata_rata_transaksi)}
              </Text>
            </View>
          </View>

          <Text
            className="text-slate-900 font-bold text-base mb-3"
            style={{ fontFamily: Fonts.bold }}
          >
            Rincian Penjualan Menu
          </Text>
          <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6">
            <View className="flex-row items-center justify-between py-2 border-b border-slate-50 mb-2">
              <Text
                className="text-slate-500 font-bold text-xs uppercase w-1/2"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Menu
              </Text>
              <Text
                className="text-slate-500 font-bold text-xs uppercase w-1/5 text-center"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Qty
              </Text>
              <Text
                className="text-slate-500 font-bold text-xs uppercase w-[30%] text-right"
                style={{ fontFamily: Fonts.semiBold }}
              >
                Subtotal
              </Text>
            </View>

            {breakdown.length === 0 ? (
              <Text className="text-center text-slate-400 py-4 italic text-xs">
                Belum ada data penjualan pada periode ini
              </Text>
            ) : (
              breakdown.map((item) => (
                <View
                  key={`${item.menu_id ?? 'deleted'}-${item.nama}`}
                  className="flex-row items-center justify-between py-3 border-b border-slate-50"
                >
                  <Text
                    className="text-slate-900 font-bold text-sm w-1/2"
                    style={{ fontFamily: Fonts.semiBold }}
                    numberOfLines={1}
                  >
                    {item.nama}
                  </Text>
                  <Text
                    className="text-slate-700 font-bold text-sm w-1/5 text-center"
                    style={{ fontFamily: Fonts.semiBold }}
                  >
                    {item.qty}
                  </Text>
                  <Text
                    className="text-primary font-bold text-xs w-[30%] text-right"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {formatRupiah(item.subtotal)}
                  </Text>
                </View>
              ))
            )}
          </View>

          <View className="flex-row items-center justify-between mb-3">
            <Text
              className="text-slate-900 font-bold text-base"
              style={{ fontFamily: Fonts.bold }}
            >
              Riwayat Transaksi ({history.length})
            </Text>
          </View>

          {loading && history.length === 0 ? (
            <ActivityIndicator color={Colors.primary} className="py-10" />
          ) : null}

          {!loading && history.length === 0 ? (
            <View className="bg-white rounded-2xl p-10 border border-slate-100 items-center justify-center">
              <Text
                className="text-slate-400 font-medium text-xs"
                style={{ fontFamily: Fonts.medium }}
              >
                Belum ada transaksi pada periode ini
              </Text>
            </View>
          ) : null}

          {history.length > 0 ? (
            <View className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
              {history.map((trx, idx) => {
                const notaText =
                  trx.nomor_nota ?? `#${String(trx.id).padStart(4, '0')}`;
                const trxDay = formatShortDateId(
                  getWibDateString(new Date(trx.tanggal))
                );
                const timeText = activeRange.isSingleDay
                  ? `${formatTimeWib(trx.tanggal)} WIB`
                  : `${trxDay}, ${formatTimeWib(trx.tanggal)}`;

                return (
                  <TouchableOpacity
                    key={trx.id}
                    onPress={() => setSelectedTrx(trx)}
                    className={`flex-row items-center justify-between p-4 ${
                      idx === history.length - 1
                        ? ''
                        : 'border-b border-slate-100'
                    }`}
                  >
                    <View className="flex-row items-center gap-3 flex-1 pr-2">
                      <View className="bg-slate-100 p-2.5 rounded-xl">
                        <MaterialIcons
                          name="receipt"
                          size={20}
                          color={Colors.textSecondary}
                        />
                      </View>
                      <View className="flex-1">
                        <Text
                          className="text-slate-900 font-bold text-sm"
                          style={{ fontFamily: Fonts.bold }}
                          numberOfLines={1}
                        >
                          {notaText}
                        </Text>
                        <Text
                          className="text-slate-500 text-xs mt-0.5"
                          style={{ fontFamily: Fonts.medium }}
                        >
                          {timeText} • {trx.metode_pembayaran.toUpperCase()} •{' '}
                          {trx.detail_transaksi.length} item
                        </Text>
                      </View>
                    </View>

                    <View className="flex-row items-center gap-2">
                      <Text
                        className="text-slate-900 font-bold text-sm"
                        style={{ fontFamily: Fonts.bold }}
                      >
                        {formatRupiah(trx.total)}
                      </Text>

                      {isOwner ? (
                        <TouchableOpacity
                          onPress={() => handleDeleteTransaction(trx.id)}
                          className="bg-rose-50 p-2 rounded-lg"
                        >
                          <MaterialIcons
                            name="delete-outline"
                            size={18}
                            color={Colors.danger}
                          />
                        </TouchableOpacity>
                      ) : (
                        <MaterialIcons
                          name="chevron-right"
                          size={18}
                          color={Colors.textSecondary}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}
        </ScrollView>
      </View>

      <TransactionDetailModal
        transaction={selectedTrx}
        storeProfile={storeProfile}
        isOwner={isOwner}
        onClose={() => setSelectedTrx(null)}
        onDelete={handleDeleteTransaction}
      />
    </SafeScreen>
  );
}
