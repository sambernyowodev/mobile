import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useState, useCallback } from 'react';
import { Colors } from '../../constants/Colors';
import { useStats } from '../../hooks/useStats';
import { useTransactions } from '../../hooks/useTransactions';
import { useFocusEffect } from '@react-navigation/native';

export default function LaporanScreen() {
  const { getDailySummary, getDailyBreakdown, loading: statsLoading } = useStats();
  const { getHistory, loading: trxLoading } = useTransactions();
  
  const [summary, setSummary] = useState({ total_pendapatan: 0, total_transaksi: 0 });
  const [breakdown, setBreakdown] = useState<any[]>([]);
  const [history, setHistory] = useState<any[]>([]);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = useCallback(async () => {
    const [s, b, h] = await Promise.all([
      getDailySummary(today),
      getDailyBreakdown(today),
      getHistory(today)
    ]);
    
    if (s) setSummary({ total_pendapatan: s.total_pendapatan || 0, total_transaksi: s.total_transaksi || 0 });
    if (b) setBreakdown(b);
    if (h) setHistory(h);
  }, [getDailySummary, getDailyBreakdown, getHistory, today]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const loading = statsLoading || trxLoading;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.surface }}>
      <View className="flex h-full w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        {/* Header */}
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>Laporan</Text>
          <TouchableOpacity 
            onPress={fetchData}
            className="flex-row items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200"
          >
            <MaterialIcons name="refresh" size={16} color={Colors.text} />
            <Text className="text-slate-700 font-bold text-sm" style={{ fontFamily: 'Inter_600SemiBold' }}>Hari Ini</Text>
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
          {/* Summary Cards */}
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <View className="w-8 h-8 rounded-full bg-emerald-100 items-center justify-center mb-2">
                <MaterialIcons name="account-balance-wallet" size={16} color={Colors.success} />
              </View>
              <Text className="text-slate-500 text-xs font-bold uppercase" style={{ fontFamily: 'Inter_600SemiBold' }}>Pendapatan</Text>
              <Text className="text-slate-900 text-lg font-bold mt-1" style={{ fontFamily: 'Inter_700Bold' }}>
                Rp {summary.total_pendapatan.toLocaleString('id-ID')}
              </Text>
            </View>
            <View className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center mb-2">
                <MaterialIcons name="receipt" size={16} color="#3B82F6" />
              </View>
              <Text className="text-slate-500 text-xs font-bold uppercase" style={{ fontFamily: 'Inter_600SemiBold' }}>Transaksi</Text>
              <Text className="text-slate-900 text-lg font-bold mt-1" style={{ fontFamily: 'Inter_700Bold' }}>
                {summary.total_transaksi} trxn
              </Text>
            </View>
          </View>

          {/* Item Breakdown */}
          <Text className="text-slate-900 font-bold text-lg mb-3" style={{ fontFamily: 'Inter_700Bold' }}>Detail Penjualan</Text>
          <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6">
            <View className="flex-row items-center justify-between py-2 border-b border-slate-50 mb-2">
              <Text className="text-slate-500 font-bold text-xs uppercase w-1/2" style={{ fontFamily: 'Inter_600SemiBold' }}>Menu</Text>
              <Text className="text-slate-500 font-bold text-xs uppercase w-1/4 text-center" style={{ fontFamily: 'Inter_600SemiBold' }}>Terjual</Text>
              <Text className="text-slate-500 font-bold text-xs uppercase w-1/4 text-right" style={{ fontFamily: 'Inter_600SemiBold' }}>Total</Text>
            </View>
            
            {breakdown.length === 0 ? (
              <Text className="text-center text-slate-400 py-4 italic">Belum ada data penjualan</Text>
            ) : (
              breakdown.map((item, i) => (
                <View key={i} className="flex-row items-center justify-between py-3 border-b border-slate-50">
                  <Text className="text-slate-900 font-bold text-sm w-1/2" style={{ fontFamily: 'Inter_600SemiBold' }} numberOfLines={1}>{item.nama}</Text>
                  <Text className="text-slate-700 font-bold text-sm w-1/4 text-center" style={{ fontFamily: 'Inter_600SemiBold' }}>{item.qty}</Text>
                  <Text className="text-primary font-bold text-sm w-1/4 text-right" style={{ fontFamily: 'Inter_700Bold' }}>
                    {(item.subtotal / 1000).toFixed(0)}k
                  </Text>
                </View>
              ))
            )}
          </View>

          {/* Riwayat Transaksi */}
          <View className="flex-row items-center justify-between mb-3">
             <Text className="text-slate-900 font-bold text-lg" style={{ fontFamily: 'Inter_700Bold' }}>Riwayat Transaksi</Text>
          </View>

          {loading && history.length === 0 ? (
            <ActivityIndicator color={Colors.primary} className="py-10" />
          ) : history.length === 0 ? (
            <View className="bg-white rounded-2xl p-10 border border-slate-100 items-center justify-center">
               <Text className="text-slate-400 font-medium">Belum ada transaksi</Text>
            </View>
          ) : (
            <View className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
               {history.map((trx, i) => (
                 <TouchableOpacity key={trx.id} className={`flex-row items-center justify-between p-4 ${i !== history.length - 1 ? 'border-b border-slate-100' : ''}`}>
                   <View className="flex-row items-center gap-3">
                     <View className="bg-slate-100 p-2 rounded-lg">
                       <MaterialIcons name="receipt" size={20} color={Colors.textSecondary} />
                     </View>
                     <View>
                       <Text className="text-slate-900 font-bold" style={{ fontFamily: 'Inter_700Bold' }}>#{trx.id.toString().padStart(3, '0')}</Text>
                       <Text className="text-slate-500 text-xs" style={{ fontFamily: 'Inter_500Medium' }}>
                         {new Date(trx.tanggal).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                       </Text>
                     </View>
                   </View>
                   <Text className="text-slate-900 font-bold" style={{ fontFamily: 'Inter_700Bold' }}>
                     Rp {trx.total.toLocaleString('id-ID')}
                   </Text>
                 </TouchableOpacity>
               ))}
            </View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
