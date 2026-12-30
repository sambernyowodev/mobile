import { DEFAULT_POS_PREFERENCES } from '@/services/pos-preferences.service';
import { StorageService } from '@/services/storage.service';
import { supabase } from '@/services/supabase/client';
import { emitRealtimeChange } from '@/services/supabase/realtime';
import { StoreProfile } from '@/types/models';

export const DEFAULT_STORE_PROFILE: StoreProfile = {
  id: 1,
  nama_toko: 'Warung Bakso Nusantara',
  alamat: 'Jl. Raya Bakso No. 1, Indonesia',
  no_hp_toko: null,
  logo_url: null,
  footer_struk: DEFAULT_POS_PREFERENCES.footerStruk,
  target_harian: DEFAULT_POS_PREFERENCES.targetHarian,
};

export interface UpdateStoreProfileInput {
  namaToko: string;
  alamat: string;
  noHpToko?: string | null;
  logoUri?: string | null;
}

export const StoreService = {
  async getProfile(): Promise<StoreProfile> {
    const fullQuery = await supabase
      .from('store_profile')
      .select(
        'id, nama_toko, alamat, no_hp_toko, logo_url, footer_struk, target_harian, updated_at'
      )
      .eq('id', 1)
      .maybeSingle();

    if (!fullQuery.error && fullQuery.data) {
      const row = fullQuery.data;
      return {
        id: Number(row.id),
        nama_toko: String(row.nama_toko || DEFAULT_STORE_PROFILE.nama_toko),
        alamat: String(row.alamat || DEFAULT_STORE_PROFILE.alamat),
        no_hp_toko: row.no_hp_toko ? String(row.no_hp_toko) : null,
        logo_url: row.logo_url ? String(row.logo_url) : null,
        footer_struk: String(
          row.footer_struk || DEFAULT_STORE_PROFILE.footer_struk
        ),
        target_harian: Number(
          row.target_harian ?? DEFAULT_STORE_PROFILE.target_harian
        ),
        updated_at: row.updated_at ? String(row.updated_at) : undefined,
      };
    }

    // Fallback untuk skema migration 003 sebelum migration 004 dijalankan
    const basicQuery = await supabase
      .from('store_profile')
      .select('id, nama_toko, alamat, logo_url, updated_at')
      .eq('id', 1)
      .maybeSingle();

    if (basicQuery.error || !basicQuery.data) {
      return DEFAULT_STORE_PROFILE;
    }

    const basic = basicQuery.data;
    return {
      ...DEFAULT_STORE_PROFILE,
      id: Number(basic.id),
      nama_toko: String(basic.nama_toko || DEFAULT_STORE_PROFILE.nama_toko),
      alamat: String(basic.alamat || DEFAULT_STORE_PROFILE.alamat),
      logo_url: basic.logo_url ? String(basic.logo_url) : null,
      updated_at: basic.updated_at ? String(basic.updated_at) : undefined,
    };
  },

  async updateProfile(input: UpdateStoreProfileInput): Promise<StoreProfile> {
    const logoUrl = await StorageService.uploadImage(
      input.logoUri,
      'store_logo'
    );

    const cleanPhone = input.noHpToko?.trim() ? input.noHpToko.trim() : null;

    const fullRes = await supabase
      .from('store_profile')
      .upsert(
        {
          id: 1,
          nama_toko: input.namaToko.trim(),
          alamat: input.alamat.trim(),
          no_hp_toko: cleanPhone,
          logo_url: logoUrl,
        },
        { onConflict: 'id' }
      )
      .select(
        'id, nama_toko, alamat, no_hp_toko, logo_url, footer_struk, target_harian, updated_at'
      )
      .single();

    if (!fullRes.error && fullRes.data) {
      await emitRealtimeChange('store_profile');
      const d = fullRes.data;
      return {
        id: Number(d.id),
        nama_toko: String(d.nama_toko),
        alamat: String(d.alamat),
        no_hp_toko: d.no_hp_toko ? String(d.no_hp_toko) : null,
        logo_url: d.logo_url ? String(d.logo_url) : null,
        footer_struk: String(
          d.footer_struk || DEFAULT_STORE_PROFILE.footer_struk
        ),
        target_harian: Number(
          d.target_harian ?? DEFAULT_STORE_PROFILE.target_harian
        ),
        updated_at: d.updated_at ? String(d.updated_at) : undefined,
      };
    }

    // Fallback ke kolom dasar migration 003
    const basicRes = await supabase
      .from('store_profile')
      .upsert(
        {
          id: 1,
          nama_toko: input.namaToko.trim(),
          alamat: input.alamat.trim(),
          logo_url: logoUrl,
        },
        { onConflict: 'id' }
      )
      .select('id, nama_toko, alamat, logo_url, updated_at')
      .single();

    if (basicRes.error) {
      if (basicRes.error.code === '42P01' || basicRes.error.code === '42501') {
        throw new Error(
          'Tabel store_profile belum aktif di Supabase. Jalankan file supabase/schema.sql di Supabase SQL Editor terlebih dahulu.'
        );
      }
      throw new Error(basicRes.error.message);
    }

    await emitRealtimeChange('store_profile');
    return {
      ...DEFAULT_STORE_PROFILE,
      id: Number(basicRes.data.id),
      nama_toko: String(basicRes.data.nama_toko),
      alamat: String(basicRes.data.alamat),
      no_hp_toko: cleanPhone,
      logo_url: basicRes.data.logo_url ? String(basicRes.data.logo_url) : null,
      updated_at: basicRes.data.updated_at
        ? String(basicRes.data.updated_at)
        : undefined,
    };
  },
};
