import { useCallback, useEffect, useState } from 'react';
import {
  CartOrderService,
  CreateCartOrderInput,
  UpdateCartOrderInput,
} from '@/services/cart-order.service';
import { RealtimeEntity, useRealtimeSync } from '@/services/supabase/realtime';
import { PendingCartOrder } from '@/types/models';

const CART_REALTIME_ENTITIES: ReadonlyArray<RealtimeEntity> = ['cart_orders'];

export function useCartOrders() {
  const [orders, setOrders] = useState<PendingCartOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const refreshOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await CartOrderService.getAll();
      setOrders(data);
    } catch (error: unknown) {
      console.error('[useCartOrders] Gagal memuat pesanan belum dibayar:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshOrders();
  }, [refreshOrders]);

  useRealtimeSync(CART_REALTIME_ENTITIES, () => {
    void refreshOrders();
  });

  const saveToCart = useCallback(
    async (input: CreateCartOrderInput): Promise<PendingCartOrder> => {
      setSaving(true);
      try {
        const created = await CartOrderService.create(input);
        await refreshOrders();
        return created;
      } finally {
        setSaving(false);
      }
    },
    [refreshOrders]
  );

  const updateCartOrder = useCallback(
    async (input: UpdateCartOrderInput): Promise<PendingCartOrder> => {
      setSaving(true);
      try {
        const updated = await CartOrderService.update(input);
        await refreshOrders();
        return updated;
      } finally {
        setSaving(false);
      }
    },
    [refreshOrders]
  );

  const removeCartOrder = useCallback(
    async (id: number): Promise<void> => {
      await CartOrderService.remove(id);
      await refreshOrders();
    },
    [refreshOrders]
  );

  return {
    orders,
    loading,
    saving,
    refreshOrders,
    saveToCart,
    updateCartOrder,
    removeCartOrder,
  };
}
