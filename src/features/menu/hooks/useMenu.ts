import { useCallback, useEffect, useState } from 'react';
import { MenuService, UpsertMenuInput } from '@/services/menu.service';
import { RealtimeEntity, useRealtimeSync } from '@/services/supabase/realtime';
import { Menu } from '@/types/models';

export type { Menu } from '@/types/models';

const MENU_REALTIME_ENTITIES: ReadonlyArray<RealtimeEntity> = ['menu'];

export interface UseMenuOptions {
  onlyActive?: boolean;
}

export function useMenu(options?: Readonly<UseMenuOptions>) {
  const onlyActive = options?.onlyActive ?? false;
  const [menus, setMenus] = useState<Menu[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const refreshMenus = useCallback(async () => {
    setLoading(true);
    try {
      const result = onlyActive
        ? await MenuService.getAktif()
        : await MenuService.getAll();
      setMenus(result);
    } catch (error: unknown) {
      console.error('[useMenu] Gagal memuat daftar menu:', error);
    } finally {
      setLoading(false);
    }
  }, [onlyActive]);

  useEffect(() => {
    void refreshMenus();
  }, [refreshMenus]);

  useRealtimeSync(MENU_REALTIME_ENTITIES, () => {
    void refreshMenus();
  });

  const upsertMenu = useCallback(
    async (input: UpsertMenuInput): Promise<void> => {
      setSubmitting(true);
      try {
        await MenuService.upsert(input);
        await refreshMenus();
      } finally {
        setSubmitting(false);
      }
    },
    [refreshMenus]
  );

  const deleteMenu = useCallback(
    async (id: number): Promise<void> => {
      await MenuService.softDelete(id);
      await refreshMenus();
    },
    [refreshMenus]
  );

  const toggleMenuAktif = useCallback(
    async (id: number, currentAktif: boolean): Promise<void> => {
      await MenuService.toggleAktif(id, !currentAktif);
      await refreshMenus();
    },
    [refreshMenus]
  );

  return {
    menus,
    loading,
    submitting,
    refreshMenus,
    upsertMenu,
    deleteMenu,
    toggleMenuAktif,
  };
}
