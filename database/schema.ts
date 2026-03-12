import * as SQLite from 'expo-sqlite';

export async function initDB(db: SQLite.SQLiteDatabase) {
  await db.execAsync(`
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS menu (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nama TEXT NOT NULL,
    harga INTEGER NOT NULL,
    kategori TEXT NOT NULL DEFAULT 'Lainnya',
    aktif INTEGER NOT NULL DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS transaksi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tanggal TEXT NOT NULL DEFAULT (datetime('now','localtime')),
    total INTEGER NOT NULL,
    bayar INTEGER NOT NULL,
    kembalian INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS detail_transaksi (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    transaksi_id INTEGER NOT NULL,
    menu_id INTEGER NOT NULL,
    qty INTEGER NOT NULL,
    harga INTEGER NOT NULL,
    subtotal INTEGER NOT NULL,
    FOREIGN KEY (transaksi_id) REFERENCES transaksi(id),
    FOREIGN KEY (menu_id) REFERENCES menu(id)
);
`);

  // Seed data if empty
  console.log('[DB] Checking for seed data...');
  const result = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM menu');
  if (result && result.count === 0) {
    console.log('[DB] Seeding menu table...');
    await db.execAsync(`
INSERT INTO menu (nama, harga, kategori) VALUES 
('Bakso Biasa', 15000, 'Bakso'),
('Bakso Urat', 20000, 'Bakso'),
('Bakso Telur', 18000, 'Bakso'),
('Mie Ayam', 15000, 'Mie'),
('Es Teh', 5000, 'Minuman'),
('Teh Hangat', 4000, 'Minuman');
    `);
  }
  console.log('[DB] Initialization complete.');
}
