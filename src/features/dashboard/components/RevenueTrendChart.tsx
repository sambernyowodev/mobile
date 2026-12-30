import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';
import { RevenueTrendPoint } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface RevenueTrendChartProps {
  trend: ReadonlyArray<RevenueTrendPoint>;
  isSingleDay: boolean;
}

function formatCompactAmount(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}jt`;
  }
  if (value >= 1_000) {
    return `${Math.round(value / 1_000)}rb`;
  }
  return String(value);
}

export default function RevenueTrendChart({
  trend,
  isSingleDay,
}: Readonly<RevenueTrendChartProps>) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const maxRevenue = useMemo(() => {
    return trend.reduce(
      (max, point) => (point.pendapatan > max ? point.pendapatan : max),
      0
    );
  }, [trend]);

  const peakPoint = useMemo(() => {
    if (maxRevenue <= 0) {
      return null;
    }
    return trend.find((point) => point.pendapatan === maxRevenue) ?? null;
  }, [maxRevenue, trend]);

  useEffect(() => {
    setSelectedKey(peakPoint?.key ?? trend[0]?.key ?? null);
  }, [peakPoint, trend]);

  const activePoint =
    trend.find((p) => p.key === selectedKey) ?? peakPoint ?? trend[0] ?? null;

  return (
    <View className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center gap-2">
          <View className="h-8 w-8 rounded-xl bg-primary/10 items-center justify-center">
            <MaterialIcons name="equalizer" size={18} color={Colors.primary} />
          </View>
          <View>
            <Text
              className="text-slate-900 text-base font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              Grafik Pendapatan
            </Text>
            <Text
              className="text-slate-400 text-[11px]"
              style={{ fontFamily: Fonts.medium }}
            >
              {isSingleDay
                ? 'Distribusi omzet per jam operasional (WIB)'
                : 'Tren pergerakan omzet pada periode terpilih'}
            </Text>
          </View>
        </View>
      </View>

      {/* Interactive Tooltip Banner */}
      {activePoint ? (
        <View className="bg-amber-50/80 border border-amber-200/70 rounded-2xl px-3.5 py-2.5 mb-4 flex-row items-center justify-between">
          <View>
            <Text
              className="text-slate-500 text-[10px] uppercase"
              style={{ fontFamily: Fonts.bold }}
            >
              {activePoint.sublabel}
            </Text>
            <Text
              className="text-slate-900 text-sm font-bold mt-0.5"
              style={{ fontFamily: Fonts.bold }}
            >
              {formatRupiah(activePoint.pendapatan)}
            </Text>
          </View>
          <View className="bg-white px-2.5 py-1 rounded-full border border-amber-200/60">
            <Text
              className="text-primary text-xs font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              {activePoint.transaksi} Pesanan
            </Text>
          </View>
        </View>
      ) : null}

      {/* Vertical Bar Chart */}
      <View className="flex-row items-end justify-between h-40 pt-5 px-1 border-b border-slate-100">
        {trend.map((point) => {
          const isSelected = activePoint?.key === point.key;
          const isPeak = peakPoint?.key === point.key && point.pendapatan > 0;
          const heightRatio =
            maxRevenue > 0 ? point.pendapatan / maxRevenue : 0;
          const barHeightPx =
            point.pendapatan > 0 ? Math.max(Math.round(heightRatio * 108), 10) : 4;

          let barColor: string = Colors.border;
          if (point.pendapatan > 0) {
            barColor = isSelected || isPeak ? Colors.primary : '#FDBA74';
          }

          return (
            <TouchableOpacity
              key={point.key}
              activeOpacity={0.75}
              onPress={() => setSelectedKey(point.key)}
              className="flex-1 items-center justify-end h-full px-1"
            >
              {point.pendapatan > 0 ? (
                <Text
                  className={`text-[9px] mb-1 ${
                    isSelected ? 'text-primary' : 'text-slate-400'
                  }`}
                  style={{
                    fontFamily: isSelected ? Fonts.bold : Fonts.medium,
                  }}
                  numberOfLines={1}
                >
                  {formatCompactAmount(point.pendapatan)}
                </Text>
              ) : null}

              <View
                style={{
                  height: barHeightPx,
                  backgroundColor: barColor,
                  width: '76%',
                  maxWidth: 32,
                  borderTopLeftRadius: 8,
                  borderTopRightRadius: 8,
                  borderBottomLeftRadius: 3,
                  borderBottomRightRadius: 3,
                }}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* X-Axis Labels */}
      <View className="flex-row justify-between pt-2 px-1">
        {trend.map((point) => {
          const isSelected = activePoint?.key === point.key;
          return (
            <TouchableOpacity
              key={`lbl-${point.key}`}
              onPress={() => setSelectedKey(point.key)}
              className="flex-1 items-center"
            >
              <Text
                className={`text-[10px] ${
                  isSelected ? 'text-primary' : 'text-slate-500'
                }`}
                style={{
                  fontFamily: isSelected ? Fonts.bold : Fonts.medium,
                }}
                numberOfLines={1}
              >
                {point.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
