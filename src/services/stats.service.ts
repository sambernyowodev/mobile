import { TransactionService } from '@/services/transaction.service';
import {
  DailySalesItem,
  PeriodAnalytics,
  PeriodSummary,
  RevenueTrendPoint,
  TransactionHistoryItem,
} from '@/types/models';
import {
  formatShortDateId,
  getWibDateString,
  JAKARTA_TIMEZONE,
} from '@/utils/format';
import { enumerateDatesBetween, ResolvedDateRange } from '@/utils/period';

const HOURLY_SLOTS = [
  { key: 'h06', label: '06-09', sublabel: '06:00 - 08:59 WIB', minHour: 6, maxHour: 8 },
  { key: 'h09', label: '09-12', sublabel: '09:00 - 11:59 WIB', minHour: 9, maxHour: 11 },
  { key: 'h12', label: '12-15', sublabel: '12:00 - 14:59 WIB', minHour: 12, maxHour: 14 },
  { key: 'h15', label: '15-18', sublabel: '15:00 - 17:59 WIB', minHour: 15, maxHour: 17 },
  { key: 'h18', label: '18-21', sublabel: '18:00 - 20:59 WIB', minHour: 18, maxHour: 20 },
  { key: 'h21', label: '21-24', sublabel: '21:00 - 23:59 WIB', minHour: 21, maxHour: 23 },
] as const;

const DAY_NAMES_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as const;

function getWibHour(isoString: string): number {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: JAKARTA_TIMEZONE,
    hour: '2-digit',
    hourCycle: 'h23',
  });
  const hourStr =
    formatter.formatToParts(new Date(isoString)).find((p) => p.type === 'hour')
      ?.value ?? '0';
  return Number.parseInt(hourStr, 10);
}

function getShortWeekdayLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split('-');
  const dt = new Date(
    Date.UTC(
      Number.parseInt(y ?? '2026', 10),
      Number.parseInt(m ?? '1', 10) - 1,
      Number.parseInt(d ?? '1', 10),
      12,
      0,
      0
    )
  );
  return DAY_NAMES_SHORT[dt.getUTCDay()] ?? dateStr.slice(8);
}

function buildHourlyTrend(
  transactions: ReadonlyArray<TransactionHistoryItem>
): RevenueTrendPoint[] {
  const buckets = HOURLY_SLOTS.map((slot) => ({
    key: slot.key,
    label: slot.label,
    sublabel: slot.sublabel,
    pendapatan: 0,
    transaksi: 0,
    minHour: slot.minHour,
    maxHour: slot.maxHour,
  }));

  let earlyMorningRevenue = 0;
  let earlyMorningCount = 0;

  transactions.forEach((trx) => {
    const hour = getWibHour(trx.tanggal);
    const target = buckets.find((b) => hour >= b.minHour && hour <= b.maxHour);
    if (target) {
      target.pendapatan += trx.total;
      target.transaksi += 1;
    } else {
      earlyMorningRevenue += trx.total;
      earlyMorningCount += 1;
    }
  });

  if (earlyMorningCount > 0) {
    return [
      {
        key: 'h00',
        label: '00-06',
        sublabel: '00:00 - 05:59 WIB',
        pendapatan: earlyMorningRevenue,
        transaksi: earlyMorningCount,
      },
      ...buckets.map(({ key, label, sublabel, pendapatan, transaksi }) => ({
        key,
        label,
        sublabel,
        pendapatan,
        transaksi,
      })),
    ];
  }

  return buckets.map(({ key, label, sublabel, pendapatan, transaksi }) => ({
    key,
    label,
    sublabel,
    pendapatan,
    transaksi,
  }));
}

function buildMultiDayTrend(
  range: ResolvedDateRange,
  transactions: ReadonlyArray<TransactionHistoryItem>
): RevenueTrendPoint[] {
  const dates = enumerateDatesBetween(range.startDate, range.endDate);
  const dailyTotals = new Map<string, { pendapatan: number; transaksi: number }>();

  dates.forEach((d) => {
    dailyTotals.set(d, { pendapatan: 0, transaksi: 0 });
  });

  transactions.forEach((trx) => {
    const trxDate = getWibDateString(new Date(trx.tanggal));
    const bucket = dailyTotals.get(trxDate);
    if (bucket) {
      bucket.pendapatan += trx.total;
      bucket.transaksi += 1;
    }
  });

  // Jika <= 10 hari (Minggu Ini / Minggu Lalu), tampilkan per hari (Sen..Min)
  if (dates.length <= 10) {
    return dates.map((d) => {
      const val = dailyTotals.get(d) ?? { pendapatan: 0, transaksi: 0 };
      return {
        key: d,
        label: getShortWeekdayLabel(d),
        sublabel: formatShortDateId(d),
        pendapatan: val.pendapatan,
        transaksi: val.transaksi,
      };
    });
  }

  // Jika > 10 hari (Bulan Ini / Bulan Lalu), kelompokkan ke per pekan (Pekan 1..5) agar grafik tetap rapi & mudah dibaca di layar HP
  const weeklyPoints: RevenueTrendPoint[] = [];
  for (let i = 0; i < dates.length; i += 7) {
    const chunk = dates.slice(i, i + 7);
    const firstDate = chunk[0] ?? range.startDate;
    const lastDate = chunk[chunk.length - 1] ?? firstDate;
    let sumPendapatan = 0;
    let sumTrx = 0;

    chunk.forEach((d) => {
      const val = dailyTotals.get(d);
      if (val) {
        sumPendapatan += val.pendapatan;
        sumTrx += val.transaksi;
      }
    });

    const weekNumber = Math.floor(i / 7) + 1;
    weeklyPoints.push({
      key: `week-${weekNumber}-${firstDate}`,
      label: `Mgg ${weekNumber}`,
      sublabel: `${firstDate.slice(8)}–${lastDate.slice(8)} ${formatShortDateId(lastDate).split(' ')[1] ?? ''}`.trim(),
      pendapatan: sumPendapatan,
      transaksi: sumTrx,
    });
  }

  return weeklyPoints;
}

export const StatsService = {
  async getPeriodAnalytics(
    range: ResolvedDateRange,
    existingHistory?: ReadonlyArray<TransactionHistoryItem>
  ): Promise<PeriodAnalytics> {
    const transactions =
      existingHistory ??
      (await TransactionService.getHistoryByRange(range.startIso, range.endIso));

    let totalPendapatan = 0;
    let totalItem = 0;
    let pendapatanTunai = 0;
    let pendapatanNonTunai = 0;

    const itemMap = new Map<string, DailySalesItem>();

    transactions.forEach((trx) => {
      totalPendapatan += trx.total;
      if (trx.metode_pembayaran === 'tunai') {
        pendapatanTunai += trx.total;
      } else {
        pendapatanNonTunai += trx.total;
      }

      trx.detail_transaksi.forEach((dt) => {
        totalItem += dt.qty;
        const mapKey = `${dt.menu_id ?? 'null'}::${dt.nama_menu}`;
        const existing = itemMap.get(mapKey);
        if (existing) {
          existing.qty += dt.qty;
          existing.subtotal += dt.subtotal;
        } else {
          itemMap.set(mapKey, {
            menu_id: dt.menu_id,
            nama: dt.nama_menu,
            kategori: dt.kategori_menu ?? 'Lainnya',
            qty: dt.qty,
            subtotal: dt.subtotal,
          });
        }
      });
    });

    const totalTransaksi = transactions.length;
    const summary: PeriodSummary = {
      total_pendapatan: totalPendapatan,
      total_transaksi: totalTransaksi,
      total_item: totalItem,
      rata_rata_transaksi:
        totalTransaksi > 0 ? Math.round(totalPendapatan / totalTransaksi) : 0,
      pendapatan_tunai: pendapatanTunai,
      pendapatan_non_tunai: pendapatanNonTunai,
    };

    const allItems = Array.from(itemMap.values());

    const bestSellers = [...allItems]
      .sort((a, b) => (b.qty !== a.qty ? b.qty - a.qty : b.subtotal - a.subtotal))
      .slice(0, 5);

    const breakdown = [...allItems].sort((a, b) => b.subtotal - a.subtotal);

    const trend = range.isSingleDay
      ? buildHourlyTrend(transactions)
      : buildMultiDayTrend(range, transactions);

    return {
      summary,
      bestSellers,
      breakdown,
      trend,
    };
  },
};
