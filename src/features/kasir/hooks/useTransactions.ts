import { useCallback, useState } from 'react';
import { TransactionService } from '@/services/transaction.service';
import {
  CartItem,
  CheckoutResult,
  PaymentMethod,
  TransactionHistoryItem,
} from '@/types/models';

export type { CartItem } from '@/types/models';

export interface CheckoutParams {
  bayar: number;
  items: CartItem[];
  metodePembayaran: PaymentMethod;
  catatan?: string;
}

export function useTransactions() {
  const [loading, setLoading] = useState(false);

  const checkout = useCallback(
    async (params: CheckoutParams): Promise<CheckoutResult> => {
      setLoading(true);
      try {
        const itemsPayload = params.items.map((item) => ({
          menu_id: item.id,
          qty: item.qty,
        }));

        return await TransactionService.save({
          bayar: params.bayar,
          items: itemsPayload,
          metodePembayaran: params.metodePembayaran,
          catatan: params.catatan,
        });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getHistoryByRange = useCallback(
    async (
      startIso: string,
      endIso: string
    ): Promise<TransactionHistoryItem[]> => {
      setLoading(true);
      try {
        return await TransactionService.getHistoryByRange(startIso, endIso);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const getHistory = useCallback(
    async (dateStr: string): Promise<TransactionHistoryItem[]> => {
      setLoading(true);
      try {
        return await TransactionService.getHistoryByDate(dateStr);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const deleteTransaction = useCallback(async (id: number): Promise<void> => {
    setLoading(true);
    try {
      await TransactionService.softDelete(id);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    checkout,
    getHistory,
    getHistoryByRange,
    deleteTransaction,
    loading,
  };
}
