import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';
import { DailySalesItem } from '@/types/models';
import { formatRupiah } from '@/utils/format';

type RankingMetric = 'qty' | 'subtotal';

interface TopMenuChartProps {
  items: ReadonlyArray<DailySalesItem>;
  totalPeriodRevenue: number;
  onPressSeeAll: () => void;
}

const RANK_BADGE_COLORS: ReadonlyArray<{ bg: string; text: string }> = [
  { bg: '#FEF3C7', text: '#B45309' }, // #1 Gold
  { bg: '#F1F5F9', text: '#475569' }, // #2 Silver
  { bg: '#FFEDD5', text: '#C2410C' }, // #3 Bronze
];

export default function TopMenuChart({
  items,
  totalPeriodRevenue,
  onPressSeeAll,
}: Readonly<TopMenuChartProps>) {
  const [metric, setMetric] = useState<RankingMetric>('qty');

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) =>
      metric === 'qty' ? b.qty - a.qty : b.subtotal - a.subtotal
    );
  }, [items, metric]);

  const maxMetricValue = useMemo(() => {
    const top = sortedItems[0];
    if (!top) {
      return 0;
    }
    return metric === 'qty' ? top.qty : top.subtotal;
  }, [metric, sortedItems]);

  return (
    <View className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
      <View className="flex-row items-center justify-between mb-4">
        <View className="flex-row items-center gap-2 flex-1">
          <View className="h-8 w-8 rounded-xl bg-amber-100 items-center justify-center">
            <MaterialIcons
              name="emoji-events"
              size={18}
              color={Colors.primaryDark}
            />
          </View>
          <View className="flex-1">
            <Text
              className="text-slate-900 text-base font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              Grafik Menu Terlaris
            </Text>
            <Text
              className="text-slate-400 text-[11px]"
              style={{ fontFamily: Fonts.medium }}
            >
              Top 5 kontributor penjualan warung
            </Text>
          </View>
        </View>

        <View className="flex-row bg-slate-100 p-1 rounded-xl">
          <TouchableOpacity
            onPress={() => setMetric('qty')}
            className={`px-2.5 py-1 rounded-lg ${
              metric === 'qty' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text
              className={`text-[10px] ${
                metric === 'qty' ? 'text-primary' : 'text-slate-500'
              }`}
              style={{ fontFamily: Fonts.bold }}
            >
              Porsi
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setMetric('subtotal')}
            className={`px-2.5 py-1 rounded-lg ${
              metric === 'subtotal' ? 'bg-white shadow-sm' : ''
            }`}
          >
            <Text
              className={`text-[10px] ${
                metric === 'subtotal' ? 'text-primary' : 'text-slate-500'
              }`}
              style={{ fontFamily: Fonts.bold }}
            >
              Omzet
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {sortedItems.length === 0 ? (
        <View className="items-center justify-center py-8 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
          <MaterialIcons
            name="restaurant-menu"
            size={28}
            color={Colors.border}
          />
          <Text
            className="text-slate-400 text-xs mt-2 italic"
            style={{ fontFamily: Fonts.medium }}
          >
            Belum ada menu terjual pada periode ini
          </Text>
        </View>
      ) : (
        <View className="gap-3.5">
          {sortedItems.map((item, idx) => {
            const currentVal = metric === 'qty' ? item.qty : item.subtotal;
            const barWidthPct =
              maxMetricValue > 0
                ? Math.max(Math.round((currentVal / maxMetricValue) * 100), 8)
                : 0;
            const revenueSharePct =
              totalPeriodRevenue > 0
                ? Math.round((item.subtotal / totalPeriodRevenue) * 100)
                : 0;
            const badgeStyle = RANK_BADGE_COLORS[idx] ?? {
              bg: '#F8FAFC',
              text: '#64748B',
            };

            return (
              <View key={`${item.menu_id ?? 'menu'}-${item.nama}`}>
                <View className="flex-row items-center justify-between mb-1.5">
                  <View className="flex-row items-center gap-2.5 flex-1 pr-2">
                    <View
                      style={{ backgroundColor: badgeStyle.bg }}
                      className="h-6 w-6 rounded-lg items-center justify-center"
                    >
                      <Text
                        style={{
                          color: badgeStyle.text,
                          fontFamily: Fonts.bold,
                        }}
                        className="text-[11px]"
                      >
                        #{idx + 1}
                      </Text>
                    </View>
                    <View className="flex-1">
                      <Text
                        className="text-slate-900 text-sm font-bold"
                        style={{ fontFamily: Fonts.bold }}
                        numberOfLines={1}
                      >
                        {item.nama}
                      </Text>
                      <Text
                        className="text-slate-400 text-[10px]"
                        style={{ fontFamily: Fonts.regular }}
                      >
                        {item.kategori} • {revenueSharePct}% omzet
                      </Text>
                    </View>
                  </View>

                  <View className="items-end">
                    <Text
                      className="text-slate-900 text-xs font-bold"
                      style={{ fontFamily: Fonts.bold }}
                    >
                      {item.qty} porsi
                    </Text>
                    <Text
                      className="text-primary text-[11px]"
                      style={{ fontFamily: Fonts.semiBold }}
                    >
                      {formatRupiah(item.subtotal)}
                    </Text>
                  </View>
                </View>

                <View className="h-2.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <View
                    style={{
                      width: `${barWidthPct}%`,
                      backgroundColor:
                        idx === 0 ? Colors.primary : Colors.secondary,
                    }}
                    className="h-full rounded-full"
                  />
                </View>
              </View>
            );
          })}

          <TouchableOpacity
            onPress={onPressSeeAll}
            className="mt-2 pt-3 border-t border-slate-100 flex-row items-center justify-center gap-1"
          >
            <Text
              className="text-primary text-xs font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              Lihat Laporan Lengkap
            </Text>
            <MaterialIcons
              name="arrow-forward"
              size={14}
              color={Colors.primary}
            />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
