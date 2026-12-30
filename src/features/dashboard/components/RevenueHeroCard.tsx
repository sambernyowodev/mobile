import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React from 'react';
import { Text, View } from 'react-native';
import { Colors, Fonts } from '@/constants/theme';
import { PeriodSummary } from '@/types/models';
import { formatRupiah } from '@/utils/format';

interface RevenueHeroCardProps {
  summary: PeriodSummary;
  periodLabel: string;
  isSingleDay: boolean;
  targetHarian: number;
}

export default function RevenueHeroCard({
  summary,
  periodLabel,
  isSingleDay,
  targetHarian,
}: Readonly<RevenueHeroCardProps>) {
  const totalRevenue = summary.total_pendapatan;
  const cashPct =
    totalRevenue > 0
      ? Math.round((summary.pendapatan_tunai / totalRevenue) * 100)
      : 0;
  const nonCashPct = totalRevenue > 0 ? 100 - cashPct : 0;

  const targetPct =
    isSingleDay && targetHarian > 0
      ? Math.min(Math.round((totalRevenue / targetHarian) * 100), 100)
      : 0;

  return (
    <View className="bg-slate-900 rounded-3xl p-5 shadow-md">
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-1.5">
          <View className="h-6 w-6 rounded-full bg-primary/20 items-center justify-center">
            <MaterialIcons
              name="account-balance-wallet"
              size={14}
              color={Colors.secondary}
            />
          </View>
          <Text
            className="text-slate-300 text-xs uppercase tracking-wider"
            style={{ fontFamily: Fonts.semiBold }}
          >
            Pendapatan Outlet
          </Text>
        </View>

        <View className="bg-white/10 px-2.5 py-1 rounded-full">
          <Text
            className="text-amber-300 text-[10px]"
            style={{ fontFamily: Fonts.bold }}
          >
            {periodLabel}
          </Text>
        </View>
      </View>

      <Text
        className="text-white text-3xl font-bold mt-1"
        style={{ fontFamily: Fonts.bold }}
      >
        {formatRupiah(summary.total_pendapatan)}
      </Text>

      {/* Indikator Target Omzet Harian dari Pengaturan */}
      {isSingleDay && targetHarian > 0 ? (
        <View className="mt-3">
          <View className="flex-row justify-between mb-1">
            <Text
              className="text-slate-400 text-[10px]"
              style={{ fontFamily: Fonts.medium }}
            >
              Target Harian: {formatRupiah(targetHarian)}
            </Text>
            <Text
              className="text-emerald-400 text-[10px] font-bold"
              style={{ fontFamily: Fonts.bold }}
            >
              {targetPct}% Tercapai
            </Text>
          </View>
          <View className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <View
              style={{
                width: `${targetPct}%`,
                backgroundColor: Colors.primary,
              }}
              className="h-full rounded-full"
            />
          </View>
        </View>
      ) : null}

      {/* 3 GoFood Merchant KPI Tiles */}
      <View className="flex-row bg-white/10 rounded-2xl p-3 mt-4 justify-between">
        <View className="flex-1">
          <Text
            className="text-slate-400 text-[10px] uppercase"
            style={{ fontFamily: Fonts.medium }}
          >
            Pesanan
          </Text>
          <Text
            className="text-white text-sm font-bold mt-0.5"
            style={{ fontFamily: Fonts.bold }}
          >
            {summary.total_transaksi} Nota
          </Text>
        </View>

        <View className="w-[1px] bg-white/10 mx-2" />

        <View className="flex-1">
          <Text
            className="text-slate-400 text-[10px] uppercase"
            style={{ fontFamily: Fonts.medium }}
          >
            Porsi Terjual
          </Text>
          <Text
            className="text-white text-sm font-bold mt-0.5"
            style={{ fontFamily: Fonts.bold }}
          >
            {summary.total_item} Item
          </Text>
        </View>

        <View className="w-[1px] bg-white/10 mx-2" />

        <View className="flex-1 items-end">
          <Text
            className="text-slate-400 text-[10px] uppercase"
            style={{ fontFamily: Fonts.medium }}
          >
            Rata-rata/Nota
          </Text>
          <Text
            className="text-emerald-400 text-sm font-bold mt-0.5"
            style={{ fontFamily: Fonts.bold }}
          >
            {formatRupiah(summary.rata_rata_transaksi)}
          </Text>
        </View>
      </View>

      {/* Payment Method Split Bar */}
      <View className="mt-4">
        <View className="flex-row justify-between mb-1.5">
          <Text
            className="text-slate-300 text-[11px]"
            style={{ fontFamily: Fonts.medium }}
          >
            Tunai: {formatRupiah(summary.pendapatan_tunai)} ({cashPct}%)
          </Text>
          <Text
            className="text-amber-300 text-[11px]"
            style={{ fontFamily: Fonts.medium }}
          >
            QRIS/TF: {formatRupiah(summary.pendapatan_non_tunai)} ({nonCashPct}%)
          </Text>
        </View>

        <View className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex-row">
          {totalRevenue > 0 ? (
            <>
              <View
                style={{
                  width: `${cashPct}%`,
                  backgroundColor: Colors.success,
                }}
              />
              <View
                style={{
                  width: `${nonCashPct}%`,
                  backgroundColor: Colors.secondary,
                }}
              />
            </>
          ) : null}
        </View>
      </View>
    </View>
  );
}
