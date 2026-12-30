import { RealtimeChannel } from '@supabase/supabase-js';
import { useEffect, useRef } from 'react';
import { supabase } from './client';

export type RealtimeEntity =
  | 'menu'
  | 'transaksi'
  | 'store_profile'
  | 'cart_orders';

type LocalListener = (entity: RealtimeEntity) => void;

const localListeners = new Set<LocalListener>();
const BROADCAST_CHANNEL_NAME = 'kasir-bakso-broadcast';
const BROADCAST_EVENT = 'entity-mutated';

let sharedBroadcastChannel: RealtimeChannel | null = null;
let subscriberCount = 0;
let channelCounter = 0;

function notifyLocalListeners(entity: RealtimeEntity): void {
  localListeners.forEach((listener) => {
    listener(entity);
  });
}

function ensureBroadcastChannel(): RealtimeChannel {
  if (sharedBroadcastChannel) {
    return sharedBroadcastChannel;
  }

  sharedBroadcastChannel = supabase
    .channel(BROADCAST_CHANNEL_NAME)
    .on('broadcast', { event: BROADCAST_EVENT }, (payload) => {
      const entity = payload?.payload?.entity as RealtimeEntity | undefined;
      if (
        entity === 'menu' ||
        entity === 'transaksi' ||
        entity === 'store_profile' ||
        entity === 'cart_orders'
      ) {
        notifyLocalListeners(entity);
      }
    })
    .subscribe();

  return sharedBroadcastChannel;
}

function releaseBroadcastChannel(): void {
  if (subscriberCount <= 0 && sharedBroadcastChannel) {
    void supabase.removeChannel(sharedBroadcastChannel);
    sharedBroadcastChannel = null;
    subscriberCount = 0;
  }
}

export async function emitRealtimeChange(entity: RealtimeEntity): Promise<void> {
  notifyLocalListeners(entity);
  const channel = ensureBroadcastChannel();
  try {
    await channel.send({
      type: 'broadcast',
      event: BROADCAST_EVENT,
      payload: { entity, ts: Date.now() },
    });
  } catch (error: unknown) {
    console.warn('[Realtime] Gagal mengirim broadcast sinkronisasi:', error);
  }
}

export function useRealtimeSync(
  entities: ReadonlyArray<RealtimeEntity>,
  onSync: () => void,
  enabled: boolean = true
): void {
  const callbackRef = useRef(onSync);
  callbackRef.current = onSync;

  const entitiesKey = entities.join(',');

  useEffect(() => {
    if (!enabled || !entitiesKey) {
      return undefined;
    }

    const watched = new Set<RealtimeEntity>(
      entitiesKey.split(',') as RealtimeEntity[]
    );
    let debounceTimer: ReturnType<typeof setTimeout> | null = null;

    const triggerDebouncedSync = (): void => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      debounceTimer = setTimeout(() => {
        callbackRef.current();
      }, 250);
    };

    const handleLocalEvent: LocalListener = (entity) => {
      if (watched.has(entity)) {
        triggerDebouncedSync();
      }
    };

    localListeners.add(handleLocalEvent);
    subscriberCount += 1;
    ensureBroadcastChannel();

    channelCounter += 1;
    const pgChannelName = `kasir-pg-${entitiesKey}-${channelCounter}`;
    let pgChannel = supabase.channel(pgChannelName);

    watched.forEach((table) => {
      pgChannel = pgChannel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        () => {
          triggerDebouncedSync();
        }
      );
    });

    pgChannel.subscribe();

    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
      localListeners.delete(handleLocalEvent);
      subscriberCount -= 1;
      releaseBroadcastChannel();
      void supabase.removeChannel(pgChannel);
    };
  }, [entitiesKey, enabled]);
}
