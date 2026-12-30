import { supabase } from '@/services/supabase/client';
import { emitRealtimeChange } from '@/services/supabase/realtime';
import {
  CheckoutItemPayload,
  CheckoutResult,
  PaymentMethod,
  TransactionDetailItem,
  TransactionHistoryItem,
} from '@/types/models';
import { getWibDayRange } from '@/utils/format';

export interface SaveTransactionInput {
  bayar: number;
  items: CheckoutItemPayload[];
  metodePembayaran: PaymentMethod;
  catatan?: string;
}

interface RawDetailRow {
  id: number | string;
  menu_id: number | string | null;
  nama_menu: string;
  kategori_menu: string | null;
  qty: number | string;
  harga: number | string;
  subtotal: number | string;
}

interface RawTransactionRow {
  id: number | string;
  nomor_nota: string | null;
  tanggal: string;
  total: number | string;
  bayar: number | string;
  kembalian: number | string;
  metode_pembayaran: string;
  catatan: string | null;
  kasir: { nama: string } | { nama: string }[] | null;
  detail_transaksi: RawDetailRow[] | null;
}

function normalizePaymentMethod(method: string): PaymentMethod {
  if (method === 'qris' || method === 'transfer') {
    return method;
  }
  return 'tunai';
}

function extractKasirName(
  kasir: { nama: string } | { nama: string }[] | null
): string | null {
  if (!kasir) {
    return null;
  }
  if (Array.isArray(kasir)) {
    return kasir[0]?.nama ?? null;
  }
  return kasir.nama ?? null;
}

function mapTransactionRows(rows: RawTransactionRow[]): TransactionHistoryItem[] {
  return rows.map((row) => {
    const details: TransactionDetailItem[] = (row.detail_transaksi ?? []).map(
      (dt) => ({
        id: Number(dt.id),
        menu_id: dt.menu_id === null ? null : Number(dt.menu_id),
        nama_menu: dt.nama_menu,
        kategori_menu: dt.kategori_menu ?? null,
        qty: Number(dt.qty),
        harga: Number(dt.harga),
        subtotal: Number(dt.subtotal),
      })
    );

    return {
      id: Number(row.id),
      nomor_nota: row.nomor_nota ?? null,
      tanggal: row.tanggal,
      total: Number(row.total),
      bayar: Number(row.bayar),
      kembalian: Number(row.kembalian),
      metode_pembayaran: normalizePaymentMethod(row.metode_pembayaran),
      catatan: row.catatan ?? null,
      kasir_nama: extractKasirName(row.kasir),
      detail_transaksi: details,
    };
  });
}

export const TransactionService = {
  async save(input: SaveTransactionInput): Promise<CheckoutResult> {
    const { data, error } = await supabase.rpc('create_transaksi', {
      p_bayar: input.bayar,
      p_items: input.items,
      p_metode_pembayaran: input.metodePembayaran,
      p_catatan: input.catatan?.trim() ? input.catatan.trim() : null,
    });

    if (error) {
      throw new Error(error.message);
    }

    const raw = data as Record<string, unknown>;
    const result: CheckoutResult = {
      id: Number(raw.id),
      nomor_nota: String(raw.nomor_nota ?? ''),
      tanggal: String(raw.tanggal ?? new Date().toISOString()),
      total: Number(raw.total),
      bayar: Number(raw.bayar),
      kembalian: Number(raw.kembalian),
      metode_pembayaran: normalizePaymentMethod(
        String(raw.metode_pembayaran ?? 'tunai')
      ),
    };

    await emitRealtimeChange('transaksi');
    return result;
  },

  async getHistoryByRange(
    startIso: string,
    endIso: string
  ): Promise<TransactionHistoryItem[]> {
    const { data, error } = await supabase
      .from('transaksi')
      .select(
        `
        id,
        nomor_nota,
        tanggal,
        total,
        bayar,
        kembalian,
        metode_pembayaran,
        catatan,
        kasir:profiles!kasir_id ( nama ),
        detail_transaksi (
          id,
          menu_id,
          nama_menu,
          kategori_menu,
          qty,
          harga,
          subtotal
        )
      `
      )
      .eq('deleted', false)
      .gte('tanggal', startIso)
      .lt('tanggal', endIso)
      .order('tanggal', { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    return mapTransactionRows((data ?? []) as unknown as RawTransactionRow[]);
  },

  async getHistoryByDate(dateStr: string): Promise<TransactionHistoryItem[]> {
    const { startIso, endIso } = getWibDayRange(dateStr);
    return TransactionService.getHistoryByRange(startIso, endIso);
  },

  async softDelete(id: number): Promise<void> {
    const { error } = await supabase.rpc('soft_delete_transaksi', {
      p_transaksi_id: id,
    });

    if (error) {
      throw new Error(error.message);
    }

    await emitRealtimeChange('transaksi');
  },
};
