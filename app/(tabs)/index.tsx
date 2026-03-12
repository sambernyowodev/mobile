import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { useRouter } from 'expo-router';
import { useState, useEffect, useCallback } from 'react';
import { Colors } from '../../constants/Colors';
import { useStats } from '../../hooks/useStats';
import { useFocusEffect } from '@react-navigation/native';

export default function DashboardScreen() {
  const router = useRouter();
  const { getDailySummary, getDailyBestSellers, loading } = useStats();
  const [summary, setSummary] = useState({ total_pendapatan: 0, total_transaksi: 0 });
  const [bestSellers, setBestSellers] = useState<any[]>([]);

  const today = new Date().toISOString().split('T')[0];
  const formattedDate = new Intl.DateTimeFormat('id-ID', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  }).format(new Date());

  const fetchData = useCallback(async () => {
    const s = await getDailySummary(today);
    const b = await getDailyBestSellers(today);
    if (s) setSummary({ total_pendapatan: s.total_pendapatan || 0, total_transaksi: s.total_transaksi || 0 });
    if (b) setBestSellers(b);
  }, [getDailySummary, getDailyBestSellers, today]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.surface }}>
      <StatusBar style="dark" />
      <View className="flex h-full w-full flex-col max-w-md mx-auto bg-white overflow-hidden relative">
        {/* Header */}
        <View className="flex flex-col gap-2 bg-white p-4 pb-2">
          <View className="flex-row items-center h-12 justify-between">
            <View className="flex h-12 w-12 shrink-0 items-center justify-center">
              <View className="bg-primary/10 flex items-center justify-center rounded-full h-10 w-10">
                <MaterialIcons name="account-circle" size={24} color={Colors.primary} />
              </View>
            </View>
            <View className="flex w-12 items-center justify-end">
              <TouchableOpacity 
                onPress={() => fetchData()}
                className="flex items-center justify-center rounded-xl h-10 w-10 bg-primary/10 transition-colors"
              >
                <MaterialIcons name="refresh" size={20} color={Colors.primary} />
              </TouchableOpacity>
            </View>
          </View>
          <View className="mt-2">
            <Text className="text-slate-900 text-2xl font-bold leading-tight" style={{ fontFamily: 'Inter_700Bold' }}>Halo, Kasir! 👋</Text>
            <Text className="text-slate-500 text-sm font-medium mt-1" style={{ fontFamily: 'Inter_500Medium' }}>{formattedDate}</Text>
          </View>
        </View>

        <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
          {/* Stats Cards */}
          <View className="flex-row flex-wrap gap-3 p-4">
            <View className="flex flex-1 flex-col gap-1 rounded-xl p-4 border border-primary/10 bg-white shadow-sm" style={{ minWidth: 140 }}>
              <Text className="text-slate-500 text-xs uppercase tracking-wider" style={{ fontFamily: 'Inter_500Medium' }}>Pendapatan</Text>
              <Text className="text-slate-900 text-xl font-bold" style={{ fontFamily: 'Inter_700Bold' }}>
                Rp {summary.total_pendapatan.toLocaleString('id-ID')}
              </Text>
              <View className="flex-row items-center gap-1 mt-1">
                <MaterialIcons name="trending-up" size={14} color={Colors.success} />
                <Text className="text-emerald-600 text-[10px] font-bold" style={{ fontFamily: 'Inter_700Bold', color: Colors.success }}>Hari Ini</Text>
              </View>
            </View>

            <View className="flex flex-1 flex-col gap-1 rounded-xl p-4 border border-primary/10 bg-white shadow-sm" style={{ minWidth: 140 }}>
              <Text className="text-slate-500 text-xs uppercase tracking-wider" style={{ fontFamily: 'Inter_500Medium' }}>Transaksi</Text>
              <Text className="text-slate-900 text-xl font-bold" style={{ fontFamily: 'Inter_700Bold' }}>{summary.total_transaksi} trxn</Text>
              <View className="flex-row items-center gap-1 mt-1">
                <MaterialIcons name="check-circle" size={14} color={Colors.success} />
                <Text className="text-emerald-600 text-[10px] font-bold" style={{ fontFamily: 'Inter_700Bold', color: Colors.success }}>Total Hari Ini</Text>
              </View>
            </View>
          </View>

          {/* Action Button */}
          <View className="px-4 mt-2">
            <TouchableOpacity 
              onPress={() => router.push('/transaksi')}
              className="w-full flex-row items-center justify-center gap-3 py-4 rounded-xl shadow-lg transition-all" 
              style={{ backgroundColor: Colors.primary }}
            >
              <MaterialIcons name="add-shopping-cart" size={24} color="white" />
              <Text className="text-white font-bold text-lg" style={{ fontFamily: 'Inter_700Bold' }}>Transaksi Baru</Text>
            </TouchableOpacity>
          </View>

          {/* Best Sellers */}
          <View className="px-4 py-6">
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-slate-900 text-lg font-bold" style={{ fontFamily: 'Inter_700Bold' }}>Menu Terlaris</Text>
              {bestSellers.length > 0 && (
                <TouchableOpacity onPress={() => router.push('/laporan')}>
                  <Text className="text-sm font-semibold" style={{ fontFamily: 'Inter_600SemiBold', color: Colors.primary }}>Lihat Semua</Text>
                </TouchableOpacity>
              )}
            </View>

            {loading && bestSellers.length === 0 ? (
              <ActivityIndicator color={Colors.primary} className="py-10" />
            ) : bestSellers.length === 0 ? (
              <View className="items-center justify-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                 <Text className="text-slate-400 font-medium italic" style={{ fontFamily: 'Inter_500Medium' }}>Belum ada data penjualan hari ini</Text>
              </View>
            ) : (
              <View className="flex-col gap-3">
                {bestSellers.map((item, i) => (
                  <View key={i} className="flex-row items-center justify-between p-3 rounded-xl bg-white border border-slate-100 shadow-sm">
                    <View className="flex-row items-center gap-3">
                      <View className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden">
                        <MaterialIcons name={item.kategori === 'Minuman' ? 'local-drink' : 'fastfood'} size={24} color={Colors.primary} />
                      </View>
                      <View>
                        <Text className="text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>{item.nama}</Text>
                        <Text className="text-xs text-slate-500" style={{ fontFamily: 'Inter_400Regular' }}>Kategori: {item.kategori}</Text>
                      </View>
                    </View>
                    <View className="items-end">
                      <Text className="font-bold" style={{ fontFamily: 'Inter_700Bold', color: Colors.primary }}>{item.qty}x</Text>
                      <Text className="text-[10px] text-slate-400 uppercase" style={{ fontFamily: 'Inter_500Medium' }}>Terjual</Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
