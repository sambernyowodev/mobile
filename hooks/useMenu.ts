import { useEffect, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

export interface Menu {
  id: number;
  nama: string;
  harga: number;
  kategori: string;
  aktif: number;
}

export function useMenu() {
  const db = useSQLiteContext();
  const [menus, setMenus] = useState<Menu[]>([]);

  const fetchMenus = async () => {
    const result = await db.getAllAsync<Menu>('SELECT * FROM menu WHERE aktif = 1 ORDER BY kategori, nama');
    setMenus(result);
  };

  useEffect(() => {
    fetchMenus();
  }, []);

  return { menus, fetchMenus };
}
