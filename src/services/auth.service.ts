import { User } from '@supabase/supabase-js';
import { supabase } from '@/services/supabase/client';
import { UserProfile, UserRole } from '@/types/models';

const DEFAULT_AUTH_DOMAIN = 'kasirbakso.local';

export interface UpdateOwnProfileInput {
  nama: string;
  email: string;
  noHp: string;
}

function resolveDisplayEmail(
  dbEmail: unknown,
  metaEmail: unknown,
  authEmail?: string
): string | null {
  if (typeof dbEmail === 'string' && dbEmail.trim()) {
    return dbEmail.trim();
  }
  if (typeof metaEmail === 'string' && metaEmail.trim()) {
    return metaEmail.trim();
  }
  if (authEmail && !authEmail.endsWith(`@${DEFAULT_AUTH_DOMAIN}`)) {
    return authEmail;
  }
  return null;
}

function resolveDisplayPhone(
  dbPhone: unknown,
  metaPhone: unknown
): string | null {
  if (typeof dbPhone === 'string' && dbPhone.trim()) {
    return dbPhone.trim();
  }
  if (typeof metaPhone === 'string' && metaPhone.trim()) {
    return metaPhone.trim();
  }
  return null;
}

export const AuthService = {
  resolveEmail(identifier: string): string {
    const cleaned = identifier.trim().toLowerCase();
    if (cleaned.includes('@')) {
      return cleaned;
    }
    return `${cleaned}@${DEFAULT_AUTH_DOMAIN}`;
  },

  async getProfile(userId: string, authUser?: User): Promise<UserProfile> {
    const meta = (authUser?.user_metadata ?? {}) as Record<string, unknown>;
    const fallbackEmail = authUser?.email;

    // Query lengkap dengan kolom email & no_hp (migration 004)
    const fullQuery = await supabase
      .from('profiles')
      .select('id, username, nama, email, no_hp, role, aktif')
      .eq('id', userId)
      .maybeSingle();

    if (!fullQuery.error && fullQuery.data) {
      const row = fullQuery.data;
      const role: UserRole = row.role === 'owner' ? 'owner' : 'staf';
      return {
        id: String(row.id),
        username: String(row.username),
        nama: String(row.nama),
        email: resolveDisplayEmail(row.email, meta.contact_email, fallbackEmail),
        no_hp: resolveDisplayPhone(row.no_hp, meta.no_hp),
        role,
        aktif: Boolean(row.aktif),
      };
    }

    // Fallback aman jika kolom email/no_hp belum ditambahkan di DB (sebelum migration 004 dijalankan)
    const basicQuery = await supabase
      .from('profiles')
      .select('id, username, nama, role, aktif')
      .eq('id', userId)
      .maybeSingle();

    if (basicQuery.error) {
      throw new Error(basicQuery.error.message);
    }

    if (basicQuery.data) {
      const row = basicQuery.data;
      const role: UserRole = row.role === 'owner' ? 'owner' : 'staf';
      return {
        id: String(row.id),
        username: String(row.username),
        nama: String(row.nama),
        email: resolveDisplayEmail(null, meta.contact_email, fallbackEmail),
        no_hp: resolveDisplayPhone(null, meta.no_hp),
        role,
        aktif: Boolean(row.aktif),
      };
    }

    const fallbackUsername = fallbackEmail?.split('@')[0] ?? 'staf';
    const metaNama =
      typeof meta.nama === 'string' && meta.nama.trim()
        ? meta.nama.trim()
        : fallbackUsername;

    return {
      id: userId,
      username: fallbackUsername,
      nama: metaNama,
      email: resolveDisplayEmail(null, meta.contact_email, fallbackEmail),
      no_hp: resolveDisplayPhone(null, meta.no_hp),
      role: 'staf',
      aktif: true,
    };
  },

  async updateOwnProfile(
    userId: string,
    input: UpdateOwnProfileInput
  ): Promise<void> {
    const cleanNama = input.nama.trim();
    const cleanEmail = input.email.trim().toLowerCase();
    const cleanNoHp = input.noHp.trim();

    // 1. Simpan metadata ke Supabase Auth user_metadata (persistensi instan)
    const { error: metaErr } = await supabase.auth.updateUser({
      data: {
        nama: cleanNama,
        contact_email: cleanEmail || null,
        no_hp: cleanNoHp || null,
      },
    });

    if (metaErr) {
      throw new Error(metaErr.message);
    }

    // 2. Simpan ke tabel public.profiles
    const { error: fullUpdateErr } = await supabase
      .from('profiles')
      .update({
        nama: cleanNama,
        email: cleanEmail || null,
        no_hp: cleanNoHp || null,
      })
      .eq('id', userId);

    if (fullUpdateErr) {
      // Fallback jika migration 004 belum dijalankan: tetap update kolom `nama`
      const { error: basicUpdateErr } = await supabase
        .from('profiles')
        .update({ nama: cleanNama })
        .eq('id', userId);

      if (basicUpdateErr) {
        throw new Error(basicUpdateErr.message);
      }
    }
  },

  async changePassword(newPassword: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      throw new Error(error.message);
    }
  },
};
