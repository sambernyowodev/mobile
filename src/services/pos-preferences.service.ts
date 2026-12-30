import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { PosPreferences } from '@/types/models';

const POS_PREFS_STORAGE_KEY = '@kasir_bakso_pos_preferences_v1';

export const DEFAULT_POS_PREFERENCES: PosPreferences = {
  enableQris: true,
  enableTransfer: true,
  showKasirOnReceipt: true,
  quickNotes: [
    'Makan di Tempat',
    'Bungkus',
    'Pisah Kuah',
    'Sambal Pisah',
    'Ekstra Pedas',
  ],
  targetHarian: 1_000_000,
  footerStruk: 'Terima kasih telah menikmati Bakso kami! Selamat menikmati.',
};

type PrefsListener = (prefs: PosPreferences) => void;
const listeners = new Set<PrefsListener>();

function notifyPrefsChanged(prefs: PosPreferences): void {
  listeners.forEach((fn) => fn(prefs));
}

export const PosPreferencesService = {
  async load(): Promise<PosPreferences> {
    try {
      const raw = await AsyncStorage.getItem(POS_PREFS_STORAGE_KEY);
      if (!raw) {
        return DEFAULT_POS_PREFERENCES;
      }
      const parsed = JSON.parse(raw) as Partial<PosPreferences>;
      return {
        enableQris: parsed.enableQris ?? DEFAULT_POS_PREFERENCES.enableQris,
        enableTransfer:
          parsed.enableTransfer ?? DEFAULT_POS_PREFERENCES.enableTransfer,
        showKasirOnReceipt:
          parsed.showKasirOnReceipt ??
          DEFAULT_POS_PREFERENCES.showKasirOnReceipt,
        quickNotes:
          Array.isArray(parsed.quickNotes) && parsed.quickNotes.length > 0
            ? parsed.quickNotes
            : DEFAULT_POS_PREFERENCES.quickNotes,
        targetHarian:
          typeof parsed.targetHarian === 'number' && parsed.targetHarian >= 0
            ? parsed.targetHarian
            : DEFAULT_POS_PREFERENCES.targetHarian,
        footerStruk:
          typeof parsed.footerStruk === 'string' && parsed.footerStruk.trim()
            ? parsed.footerStruk.trim()
            : DEFAULT_POS_PREFERENCES.footerStruk,
      };
    } catch {
      return DEFAULT_POS_PREFERENCES;
    }
  },

  async save(patch: Partial<PosPreferences>): Promise<PosPreferences> {
    const current = await PosPreferencesService.load();
    const merged: PosPreferences = {
      ...current,
      ...patch,
    };
    await AsyncStorage.setItem(POS_PREFS_STORAGE_KEY, JSON.stringify(merged));
    notifyPrefsChanged(merged);
    return merged;
  },
};

export function usePosPreferences() {
  const [preferences, setPreferences] = useState<PosPreferences>(
    DEFAULT_POS_PREFERENCES
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    void PosPreferencesService.load().then((loaded) => {
      if (mounted) {
        setPreferences(loaded);
        setLoading(false);
      }
    });

    const listener: PrefsListener = (next) => {
      if (mounted) {
        setPreferences(next);
      }
    };
    listeners.add(listener);

    return () => {
      mounted = false;
      listeners.delete(listener);
    };
  }, []);

  const updatePreferences = useCallback(
    async (patch: Partial<PosPreferences>): Promise<void> => {
      const updated = await PosPreferencesService.save(patch);
      setPreferences(updated);
    },
    []
  );

  return { preferences, loading, updatePreferences };
}
