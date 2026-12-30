export type UserRole = 'owner' | 'staf';

export type PaymentMethod = 'tunai' | 'qris' | 'transfer';

export interface UserProfile {
  id: string;
  username: string;
  nama: string;
  email: string | null;
  no_hp: string | null;
  role: UserRole;
  aktif: boolean;
}

export interface StoreProfile {
  id: number;
  nama_toko: string;
  alamat: string;
  no_hp_toko: string | null;
  logo_url: string | null;
  footer_struk: string;
  target_harian: number;
  updated_at?: string;
}

export interface PosPreferences {
  enableQris: boolean;
  enableTransfer: boolean;
  showKasirOnReceipt: boolean;
  quickNotes: string[];
  targetHarian: number;
  footerStruk: string;
}

export interface Menu {
  id: number;
  nama: string;
  harga: number;
  kategori: string;
  gambar_url: string | null;
  aktif: boolean;
  is_deleted?: boolean;
}

export interface CartItem {
  id: number;
  nama: string;
  harga: number;
  qty: number;
  gambar_url: string | null;
}

export interface PendingCartOrder {
  id: number;
  label: string;
  catatan: string | null;
  items: CartItem[];
  total: number;
  kasir_nama: string | null;
  created_at: string;
  updated_at: string;
}

export interface CheckoutItemPayload {
  menu_id: number;
  qty: number;
}

export interface CheckoutResult {
  id: number;
  nomor_nota: string;
  tanggal: string;
  total: number;
  bayar: number;
  kembalian: number;
  metode_pembayaran: PaymentMethod;
}

export interface TransactionDetailItem {
  id: number;
  menu_id: number | null;
  nama_menu: string;
  kategori_menu: string | null;
  qty: number;
  harga: number;
  subtotal: number;
}

export interface TransactionHistoryItem {
  id: number;
  nomor_nota: string | null;
  tanggal: string;
  total: number;
  bayar: number;
  kembalian: number;
  metode_pembayaran: PaymentMethod;
  catatan: string | null;
  kasir_nama: string | null;
  detail_transaksi: TransactionDetailItem[];
}

export interface DailySummary {
  total_pendapatan: number;
  total_transaksi: number;
}

export interface PeriodSummary {
  total_pendapatan: number;
  total_transaksi: number;
  total_item: number;
  rata_rata_transaksi: number;
  pendapatan_tunai: number;
  pendapatan_non_tunai: number;
}

export interface DailySalesItem {
  menu_id: number | null;
  nama: string;
  kategori: string;
  qty: number;
  subtotal: number;
}

export interface RevenueTrendPoint {
  key: string;
  label: string;
  sublabel: string;
  pendapatan: number;
  transaksi: number;
}

export interface PeriodAnalytics {
  summary: PeriodSummary;
  bestSellers: DailySalesItem[];
  breakdown: DailySalesItem[];
  trend: RevenueTrendPoint[];
}
