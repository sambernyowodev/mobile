import { SQLiteDatabase } from 'expo-sqlite';

// --- MENU QUERIES ---
export const MenuQueries = {
  getAll: (db: SQLiteDatabase) => 
    db.getAllAsync<{id: number, nama: string, harga: number, kategori: string, aktif: number}>(
      'SELECT * FROM menu ORDER BY kategori, nama'
    ),
  
  getAktif: (db: SQLiteDatabase) =>
    db.getAllAsync<{id: number, nama: string, harga: number, kategori: string, aktif: number}>(
      'SELECT * FROM menu WHERE aktif = 1 ORDER BY kategori, nama'
    ),
    
  upsert: (db: SQLiteDatabase, nama: string, harga: number, kategori: string, id?: number) => {
    if (id) {
      return db.runAsync(
        'UPDATE menu SET nama = ?, harga = ?, kategori = ? WHERE id = ?',
        [nama, harga, kategori, id]
      );
    }
    return db.runAsync(
      'INSERT INTO menu (nama, harga, kategori) VALUES (?, ?, ?)',
      [nama, harga, kategori]
    );
  },
  
  toggleAktif: (db: SQLiteDatabase, id: number, aktif: number) =>
    db.runAsync('UPDATE menu SET aktif = ? WHERE id = ?', [aktif, id]),
    
  delete: (db: SQLiteDatabase, id: number) =>
    db.runAsync('DELETE FROM menu WHERE id = ?', [id]),
};

// --- TRANSACTION QUERIES ---
export const TransactionQueries = {
  save: async (db: SQLiteDatabase, total: number, bayar: number, kembalian: number, items: {menu_id: number, qty: number, harga: number, subtotal: number}[]) => {
    let transaksiId: number | undefined;
    await db.withTransactionAsync(async () => {
      // 1. Insert Transaction
      const result = await db.runAsync(
        'INSERT INTO transaksi (total, bayar, kembalian) VALUES (?, ?, ?)',
        [total, bayar, kembalian]
      );
      
      transaksiId = result.lastInsertRowId;
      
      // 2. Insert Details
      for (const item of items) {
        await db.runAsync(
          'INSERT INTO detail_transaksi (transaksi_id, menu_id, qty, harga, subtotal) VALUES (?, ?, ?, ?, ?)',
          [transaksiId, item.menu_id, item.qty, item.harga, item.subtotal]
        );
      }
    });
    return transaksiId;
  },
  
  getHistoryByDate: (db: SQLiteDatabase, date: string) => // date in 'YYYY-MM-DD' format
    db.getAllAsync<{id: number, tanggal: string, total: number, bayar: number, kembalian: number}>(
      "SELECT * FROM transaksi WHERE date(tanggal) = date(?) ORDER BY id DESC",
      [date]
    ),
};

// --- STATS QUERIES ---
export const StatsQueries = {
  getDailySummary: (db: SQLiteDatabase, date: string) =>
    db.getFirstAsync<{total_pendapatan: number, total_transaksi: number}>(
      "SELECT SUM(total) as total_pendapatan, COUNT(*) as total_transaksi FROM transaksi WHERE date(tanggal) = date(?)",
      [date]
    ),
    
  getDailyBestSellers: (db: SQLiteDatabase, date: string, limit: number = 3) =>
    db.getAllAsync<{nama: string, kategori: string, qty: number}>(
      `SELECT m.nama, m.kategori, SUM(dt.qty) as qty 
       FROM detail_transaksi dt
       JOIN menu m ON dt.menu_id = m.id
       JOIN transaksi t ON dt.transaksi_id = t.id
       WHERE date(t.tanggal) = date(?)
       GROUP BY m.id
       ORDER BY qty DESC
       LIMIT ?`,
      [date, limit]
    ),
    
  getDailyBreakdown: (db: SQLiteDatabase, date: string) =>
    db.getAllAsync<{nama: string, qty: number, subtotal: number}>(
      `SELECT m.nama, SUM(dt.qty) as qty, SUM(dt.subtotal) as subtotal
       FROM detail_transaksi dt
       JOIN menu m ON dt.menu_id = m.id
       JOIN transaksi t ON dt.transaksi_id = t.id
       WHERE date(t.tanggal) = date(?)
       GROUP BY m.id
       ORDER BY subtotal DESC`,
      [date]
    ),
};
