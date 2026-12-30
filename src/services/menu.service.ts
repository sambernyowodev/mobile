import { StorageService } from '@/services/storage.service';
import { supabase } from '@/services/supabase/client';
import { emitRealtimeChange } from '@/services/supabase/realtime';
import { Menu } from '@/types/models';

interface RawMenuRow {
  id: number | string;
  nama: string;
  harga: number | string;
  kategori: string;
  gambar_url: string | null;
  aktif: boolean;
}

function mapMenuRow(row: RawMenuRow): Menu {
  return {
    id: Number(row.id),
    nama: row.nama,
    harga: Number(row.harga),
    kategori: row.kategori,
    gambar_url: row.gambar_url ?? null,
    aktif: Boolean(row.aktif),
  };
}

export interface UpsertMenuInput {
  id?: number;
  nama: string;
  harga: number;
  kategori: string;
  gambarUri?: string | null;
}

export const MenuService = {
  async getAll(): Promise<Menu[]> {
    const { data, error } = await supabase
      .from('menu')
      .select('id, nama, harga, kategori, gambar_url, aktif')
      .eq('is_deleted', false)
      .order('kategori', { ascending: true })
      .order('nama', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return ((data ?? []) as RawMenuRow[]).map(mapMenuRow);
  },

  async getAktif(): Promise<Menu[]> {
    const { data, error } = await supabase
      .from('menu')
      .select('id, nama, harga, kategori, gambar_url, aktif')
      .eq('is_deleted', false)
      .eq('aktif', true)
      .order('kategori', { ascending: true })
      .order('nama', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return ((data ?? []) as RawMenuRow[]).map(mapMenuRow);
  },

  async upsert(input: UpsertMenuInput): Promise<void> {
    const gambarUrl = await StorageService.uploadImage(
      input.gambarUri,
      'menu_photo'
    );
    const payload = {
      nama: input.nama.trim(),
      harga: input.harga,
      kategori: input.kategori,
      gambar_url: gambarUrl,
    };

    if (input.id) {
      const { error } = await supabase
        .from('menu')
        .update(payload)
        .eq('id', input.id);
      if (error) {
        throw new Error(error.message);
      }
    } else {
      const { error } = await supabase.from('menu').insert(payload);
      if (error) {
        throw new Error(error.message);
      }
    }

    await emitRealtimeChange('menu');
  },

  async toggleAktif(id: number, nextAktif: boolean): Promise<void> {
    const { error } = await supabase.rpc('toggle_menu_aktif', {
      p_menu_id: id,
      p_aktif: nextAktif,
    });

    if (error) {
      throw new Error(error.message);
    }

    await emitRealtimeChange('menu');
  },

  async softDelete(id: number): Promise<void> {
    const { error } = await supabase
      .from('menu')
      .update({ is_deleted: true, aktif: false })
      .eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    await emitRealtimeChange('menu');
  },
};
