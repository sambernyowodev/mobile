import { useCallback, useState } from 'react';
import { StatsService } from '@/services/stats.service';
import { PeriodAnalytics, TransactionHistoryItem } from '@/types/models';
import { ResolvedDateRange } from '@/utils/period';

export function useStats() {
  const [loading, setLoading] = useState(false);

  const getPeriodAnalytics = useCallback(
    async (
      range: ResolvedDateRange,
      existingHistory?: ReadonlyArray<TransactionHistoryItem>
    ): Promise<PeriodAnalytics> => {
      setLoading(true);
      try {
        return await StatsService.getPeriodAnalytics(range, existingHistory);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { getPeriodAnalytics, loading };
}
