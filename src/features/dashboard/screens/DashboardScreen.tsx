import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import MerchantHeader from '@/features/dashboard/components/MerchantHeader';
import RevenueHeroCard from '@/features/dashboard/components/RevenueHeroCard';
import RevenueTrendChart from '@/features/dashboard/components/RevenueTrendChart';
import TopMenuChart from '@/features/dashboard/components/TopMenuChart';
import { useStats } from '@/features/laporan/hooks/useStats';
import { useMenu } from '@/features/menu/hooks/useMenu';
import { useStoreProfile } from '@/features/settings/hooks/useStoreProfile';
import { usePosPreferences } from '@/services/pos-preferences.service';
import { RealtimeEntity, useRealtimeSync } from '@/services/supabase/realtime';
import { PeriodAnalytics } from '@/types/models';
import { getWibDateString } from '@/utils/format';
import {
  CustomDateRange,
  PeriodPreset,
  resolvePeriodRange,
} from '@/utils/period';

const DASHBOARD_REALTIME_ENTITIES: ReadonlyArray<RealtimeEntity> = [
  'transaksi',
  'menu',
  'store_profile',
];

const INITIAL_ANALYTICS: PeriodAnalytics = {
  summary: {
    total_pendapatan: 0,
    total_transaksi: 0,
    total_item: 0,
    rata_rata_transaksi: 0,
    pendapatan_tunai: 0,
    pendapatan_non_tunai: 0,
  },
  bestSellers: [],
  breakdown: [],
  trend: [],
};

export default function DashboardScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { storeProfile, refreshStoreProfile } = useStoreProfile();
  const { preferences } = usePosPreferences();
  const { menus, refreshMenus } = useMenu({ onlyActive: false });
  const { getPeriodAnalytics, loading } = useStats();

  const today = getWibDateString();
  const [preset, setPreset] = useState<PeriodPreset>('today');
  const [customRange, setCustomRange] = useState<CustomDateRange>({
    startDate: today,
    endDate: today,
  });
  const [analytics, setAnalytics] =
    useState<PeriodAnalytics>(INITIAL_ANALYTICS);
  const [refreshing, setRefreshing] = useState(false);

  const activeRange = useMemo(
    () => resolvePeriodRange(preset, customRange),
    [preset, customRange]
  );

  const stockStats = useMemo(() => {
    const activeCount = menus.filter((m) => m.aktif).length;
    const emptyCount = menus.length - activeCount;
    return { activeCount, emptyCount };
  }, [menus]);

  const fetchDashboardData = useCallback(async () => {
    try {
      const result = await getPeriodAnalytics(activeRange);
      setAnalytics(result);
    } catch (error: unknown) {
      console.error('[Dashboard] Gagal memuat analitik outlet:', error);
    }
  }, [activeRange, getPeriodAnalytics]);

  useFocusEffect(
    useCallback(() => {
      void fetchDashboardData();
    }, [fetchDashboardData])
  );

  useRealtimeSync(DASHBOARD_REALTIME_ENTITIES, () => {
    void fetchDashboardData();
  });

  const handlePullToRefresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        fetchDashboardData(),
        refreshStoreProfile(),
        refreshMenus(),
      ]);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <SafeScreen backgroundColor={Colors.surface}>
      <StatusBar style="dark" />
      <View className="flex-1 w-full flex-col max-w-md mx-auto bg-slate-50 overflow-hidden relative">
        <MerchantHeader
          storeProfile={storeProfile}
          user={user}
          onPressStoreSettings={() => router.push('/pengaturan')}
        />

        <PeriodFilterBar
          selectedPreset={preset}
          customRange={customRange}
          onSelectPreset={setPreset}
          onChangeCustomRange={setCustomRange}
        />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 16 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                void handlePullToRefresh();
              }}
              colors={[Colors.primary]}
              tintColor={Colors.primary}
            />
          }
        >
          {/* GoFood Merchant Hero Revenue & KPI Card */}
          <RevenueHeroCard
            summary={analytics.summary}
            periodLabel={activeRange.displayLabel}
            isSingleDay={activeRange.isSingleDay}
            targetHarian={preferences.targetHarian}
          />

          {/* GoFood Merchant Quick Action Bar */}
          <View className="flex-row gap-2.5">
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/transaksi')}
              className="flex-1 bg-primary rounded-2xl p-3.5 flex-row items-center justify-center gap-2 shadow-sm"
            >
              <MaterialIcons name="point-of-sale" size={20} color="white" />
              <View>
                <Text
                  className="text-white text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                >
                  Kasir Baru
                </Text>
                <Text
                  className="text-white/80 text-[10px]"
                  style={{ fontFamily: Fonts.medium }}
                >
                  Buat pesanan
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => router.push('/menu')}
              className="flex-1 bg-white rounded-2xl p-3.5 border border-slate-100 flex-row items-center justify-center gap-2 shadow-sm"
            >
              <View className="h-8 w-8 rounded-xl bg-amber-50 items-center justify-center">
                <MaterialIcons
                  name="inventory-2"
                  size={18}
                  color={Colors.primary}
                />
              </View>
              <View className="flex-1">
                <Text
                  className="text-slate-900 text-xs font-bold"
                  style={{ fontFamily: Fonts.bold }}
                  numberOfLines={1}
                >
                  Stok Menu
                </Text>
                <Text
                  className={`text-[10px] ${
                    stockStats.emptyCount > 0
                      ? 'text-rose-500'
                      : 'text-emerald-600'
                  }`}
                  style={{ fontFamily: Fonts.semiBold }}
                  numberOfLines={1}
                >
                  {stockStats.activeCount} Aktif
                  {stockStats.emptyCount > 0
                    ? ` • ${stockStats.emptyCount} Habis`
                    : ''}
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {loading && analytics.trend.length === 0 ? (
            <View className="py-8 items-center justify-center">
              <ActivityIndicator color={Colors.primary} />
            </View>
          ) : null}

          {/* Grafik Pendapatan */}
          <RevenueTrendChart
            trend={analytics.trend}
            isSingleDay={activeRange.isSingleDay}
          />

          {/* Grafik Menu Terlaris */}
          <TopMenuChart
            items={analytics.bestSellers}
            totalPeriodRevenue={analytics.summary.total_pendapatan}
            onPressSeeAll={() => router.push('/laporan')}
          />

          <Text
            className="text-center text-slate-400 text-[11px] mt-1"
            style={{ fontFamily: Fonts.regular }}
          >
            Tarik layar ke bawah untuk menyegarkan data outlet
          </Text>
        </ScrollView>
      </View>
    </SafeScreen>
  );
}
