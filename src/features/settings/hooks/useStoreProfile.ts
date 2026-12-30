import { useCallback, useEffect, useState } from 'react';
import {
  DEFAULT_STORE_PROFILE,
  StoreService,
  UpdateStoreProfileInput,
} from '@/services/store.service';
import { RealtimeEntity, useRealtimeSync } from '@/services/supabase/realtime';
import { StoreProfile } from '@/types/models';

const STORE_REALTIME_ENTITIES: ReadonlyArray<RealtimeEntity> = ['store_profile'];

export function useStoreProfile() {
  const [storeProfile, setStoreProfile] = useState<StoreProfile>(
    DEFAULT_STORE_PROFILE
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const refreshStoreProfile = useCallback(async () => {
    setLoading(true);
    try {
      const data = await StoreService.getProfile();
      setStoreProfile(data);
    } catch (error: unknown) {
      console.warn('[useStoreProfile] Menggunakan profil toko default:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStoreProfile();
  }, [refreshStoreProfile]);

  useRealtimeSync(STORE_REALTIME_ENTITIES, () => {
    void refreshStoreProfile();
  });

  const updateStoreProfile = useCallback(
    async (input: UpdateStoreProfileInput): Promise<void> => {
      setSubmitting(true);
      try {
        const updated = await StoreService.updateProfile(input);
        setStoreProfile(updated);
      } finally {
        setSubmitting(false);
      }
    },
    []
  );

  return {
    storeProfile,
    loading,
    submitting,
    refreshStoreProfile,
    updateStoreProfile,
  };
}
