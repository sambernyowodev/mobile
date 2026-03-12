import { useState, useCallback } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import { StatsQueries } from '../database/queries';

export function useStats() {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(false);

  const getDailySummary = useCallback(async (date: string) => {
    setLoading(true);
    try {
      return await StatsQueries.getDailySummary(db, date);
    } finally {
      setLoading(false);
    }
  }, [db]);

  const getDailyBestSellers = useCallback(async (date: string) => {
    return await StatsQueries.getDailyBestSellers(db, date);
  }, [db]);

  const getDailyBreakdown = useCallback(async (date: string) => {
    return await StatsQueries.getDailyBreakdown(db, date);
  }, [db]);

  return { getDailySummary, getDailyBestSellers, getDailyBreakdown, loading };
}
