import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/services/supabase/client';
import { emitRealtimeChange } from '@/services/supabase/realtime';
import { CartItem, PendingCartOrder } from '@/types/models';

const LOCAL_CART_ORDERS_KEY = '@kasir_bakso_pending_cart_orders_v1';

interface RawCartOrderRow {
  id: number | string;
  label: string;
  catatan: string | null;
  items: unknown;
  total: number | string;
  kasir_nama: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateCartOrderInput {
  label: string;
  catatan?: string;
  items: CartItem[];
  kasirNama?: string | null;
}

export interface UpdateCartOrderInput {
  id: number;
  label: string;
  catatan?: string | null;
  items: CartItem[];
}

function isTableUnavailableError(code?: string): boolean {
  return code === '42P01' || code === '42501' || code === 'PGRST205';
}

function calculateTotal(items: ReadonlyArray<CartItem>): number {
  return items.reduce((sum, item) => sum + item.harga * item.qty, 0);
}

function parseCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  return raw
    .filter((entry): entry is Record<string, unknown> => Boolean(entry) && typeof entry === 'object')
    .map((entry) => ({
      id: Number(entry.id),
      nama: String(entry.nama ?? ''),
      harga: Number(entry.harga ?? 0),
      qty: Number(entry.qty ?? 1),
      gambar_url:
        typeof entry.gambar_url === 'string' && entry.gambar_url.trim()
          ? entry.gambar_url
          : null,
    }))
    .filter((item) => item.qty > 0 && item.nama.length > 0);
}

function mapRow(row: RawCartOrderRow): PendingCartOrder {
  const items = parseCartItems(row.items);
  return {
    id: Number(row.id),
    label: String(row.label || 'Pesanan'),
    catatan: row.catatan ? String(row.catatan) : null,
    items,
    total: Number(row.total ?? calculateTotal(items)),
    kasir_nama: row.kasir_nama ? String(row.kasir_nama) : null,
    created_at: String(row.created_at),
    updated_at: String(row.updated_at ?? row.created_at),
  };
}

async function readLocalOrders(): Promise<PendingCartOrder[]> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_CART_ORDERS_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as RawCartOrderRow[];
    return Array.isArray(parsed) ? parsed.map(mapRow) : [];
  } catch {
    return [];
  }
}

async function writeLocalOrders(orders: PendingCartOrder[]): Promise<void> {
  await AsyncStorage.setItem(LOCAL_CART_ORDERS_KEY, JSON.stringify(orders));
}

export const CartOrderService = {
  async getAll(): Promise<PendingCartOrder[]> {
    const { data, error } = await supabase
      .from('cart_orders')
      .select('id, label, catatan, items, total, kasir_nama, created_at, updated_at')
      .order('created_at', { ascending: false });

    if (error) {
      if (isTableUnavailableError(error.code)) {
        return readLocalOrders();
      }
      throw new Error(error.message);
    }

    return ((data ?? []) as RawCartOrderRow[]).map(mapRow);
  },

  async create(input: CreateCartOrderInput): Promise<PendingCartOrder> {
    const total = calculateTotal(input.items);
    const cleanLabel = input.label.trim() || 'Pesanan';
    const cleanCatatan = input.catatan?.trim() ? input.catatan.trim() : null;

    const { data, error } = await supabase
      .from('cart_orders')
      .insert({
        label: cleanLabel,
        catatan: cleanCatatan,
        items: input.items,
        total,
        kasir_nama: input.kasirNama ?? null,
      })
      .select('id, label, catatan, items, total, kasir_nama, created_at, updated_at')
      .single();

    if (error) {
      if (isTableUnavailableError(error.code)) {
        const now = new Date().toISOString();
        const existing = await readLocalOrders();
        const created: PendingCartOrder = {
          id: Date.now(),
          label: cleanLabel,
          catatan: cleanCatatan,
          items: input.items,
          total,
          kasir_nama: input.kasirNama ?? null,
          created_at: now,
          updated_at: now,
        };
        await writeLocalOrders([created, ...existing]);
        await emitRealtimeChange('cart_orders');
        return created;
      }
      throw new Error(error.message);
    }

    await emitRealtimeChange('cart_orders');
    return mapRow(data as RawCartOrderRow);
  },

  async update(input: UpdateCartOrderInput): Promise<PendingCartOrder> {
    const total = calculateTotal(input.items);
    const cleanLabel = input.label.trim() || 'Pesanan';
    const cleanCatatan = input.catatan?.trim() ? input.catatan.trim() : null;

    const { data, error } = await supabase
      .from('cart_orders')
      .update({
        label: cleanLabel,
        catatan: cleanCatatan,
        items: input.items,
        total,
      })
      .eq('id', input.id)
      .select('id, label, catatan, items, total, kasir_nama, created_at, updated_at')
      .single();

    if (error) {
      if (isTableUnavailableError(error.code)) {
        const existing = await readLocalOrders();
        const now = new Date().toISOString();
        let updatedOrder: PendingCartOrder | null = null;
        const nextList = existing.map((order) => {
          if (order.id !== input.id) {
            return order;
          }
          updatedOrder = {
            ...order,
            label: cleanLabel,
            catatan: cleanCatatan,
            items: input.items,
            total,
            updated_at: now,
          };
          return updatedOrder;
        });
        await writeLocalOrders(nextList);
        await emitRealtimeChange('cart_orders');
        if (!updatedOrder) {
          throw new Error('Pesanan cart tidak ditemukan.');
        }
        return updatedOrder;
      }
      throw new Error(error.message);
    }

    await emitRealtimeChange('cart_orders');
    return mapRow(data as RawCartOrderRow);
  },

  async remove(id: number): Promise<void> {
    const { error } = await supabase.from('cart_orders').delete().eq('id', id);

    if (error) {
      if (isTableUnavailableError(error.code)) {
        const existing = await readLocalOrders();
        await writeLocalOrders(existing.filter((order) => order.id !== id));
        await emitRealtimeChange('cart_orders');
        return;
      }
      throw new Error(error.message);
    }

    await emitRealtimeChange('cart_orders');
  },
};
