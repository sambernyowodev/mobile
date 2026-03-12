import { useState, useCallback } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { TransactionQueries } from '../database/queries';

export interface CartItem {
  id: number;
  nama: string;
  harga: number;
  qty: number;
}

export function useTransactions() {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(false);

  const checkout = async (total: number, bayar: number, kembalian: number, items: CartItem[]) => {
    setLoading(true);
    try {
      const details = items.map(item => ({
        menu_id: item.id,
        qty: item.qty,
        harga: item.harga,
        subtotal: item.harga * item.qty
      }));
      
      const transaksiId = await TransactionQueries.save(db, total, bayar, kembalian, details);
      return transaksiId;
    } catch (error) {
      console.error('Error during checkout:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getHistory = useCallback(async (date: string) => {
    return await TransactionQueries.getHistoryByDate(db, date);
  }, [db]);

  return { checkout, getHistory, loading };
}
