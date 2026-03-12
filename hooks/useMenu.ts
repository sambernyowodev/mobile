import { useEffect, useState, useCallback } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { MenuQueries } from '../database/queries';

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
  const [loading, setLoading] = useState(true);

  const fetchMenus = useCallback(async () => {
    setLoading(true);
    try {
      const result = await MenuQueries.getAll(db);
      setMenus(result);
    } catch (error) {
      console.error('Error fetching menus:', error);
    } finally {
      setLoading(false);
    }
  }, [db]);

  const fetchAktif = useCallback(async () => {
    setLoading(true);
    try {
      const result = await MenuQueries.getAktif(db);
      setMenus(result);
    } catch (error) {
      console.error('Error fetching active menus:', error);
    } finally {
      setLoading(false);
    }
  }, [db]);

  const upsertMenu = async (nama: string, harga: number, kategori: string, id?: number) => {
    await MenuQueries.upsert(db, nama, harga, kategori, id);
    await fetchMenus();
  };

  const deleteMenu = async (id: number) => {
    await MenuQueries.delete(db, id);
    await fetchMenus();
  };

  const toggleMenuAktif = async (id: number, currentAktif: number) => {
    await MenuQueries.toggleAktif(db, id, currentAktif === 1 ? 0 : 1);
    await fetchMenus();
  };

  useEffect(() => {
    fetchMenus();
  }, [fetchMenus]);

  return { menus, loading, fetchMenus, fetchAktif, upsertMenu, deleteMenu, toggleMenuAktif };
}
