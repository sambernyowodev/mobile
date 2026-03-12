import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

export default function LaporanScreen() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.surface }}>
      <View className="flex h-full w-full flex-col max-w-md mx-auto bg-slate-50 relative">
        {/* Header */}
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>Laporan</Text>
          <TouchableOpacity className="flex-row items-center gap-1 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">
            <MaterialIcons name="event" size={16} color={Colors.text} />
            <Text className="text-slate-700 font-bold text-sm" style={{ fontFamily: 'Inter_600SemiBold' }}>Hari Ini</Text>
            <MaterialIcons name="arrow-drop-down" size={20} color={Colors.text} />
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
              <Text className="text-slate-900 text-lg font-bold mt-1" style={{ fontFamily: 'Inter_700Bold' }}>Rp 1.050.000</Text>
            </View>
            <View className="flex-1 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <View className="w-8 h-8 rounded-full bg-blue-100 items-center justify-center mb-2">
                <MaterialIcons name="receipt" size={16} color="#3B82F6" />
              </View>
              <Text className="text-slate-500 text-xs font-bold uppercase" style={{ fontFamily: 'Inter_600SemiBold' }}>Transaksi</Text>
              <Text className="text-slate-900 text-lg font-bold mt-1" style={{ fontFamily: 'Inter_700Bold' }}>35 trxn</Text>
            </View>
          </View>

          {/* Item Terlaris */}
          <Text className="text-slate-900 font-bold text-lg mb-3" style={{ fontFamily: 'Inter_700Bold' }}>Detail Penjualan</Text>
          <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6">
            <View className="flex-row items-center justify-between py-2 border-b border-slate-50 mb-2">
              <Text className="text-slate-500 font-bold text-xs uppercase w-1/2" style={{ fontFamily: 'Inter_600SemiBold' }}>Menu</Text>
              <Text className="text-slate-500 font-bold text-xs uppercase w-1/4 text-center" style={{ fontFamily: 'Inter_600SemiBold' }}>Terjual</Text>
              <Text className="text-slate-500 font-bold text-xs uppercase w-1/4 text-right" style={{ fontFamily: 'Inter_600SemiBold' }}>Total</Text>
            </View>
            
            {[
              { nama: 'Bakso Urat', qty: 28, total: 560000 },
              { nama: 'Bakso Biasa', qty: 20, total: 300000 },
              { nama: 'Es Teh', qty: 30, total: 150000 },
              { nama: 'Teh Hangat', qty: 12, total: 48000 },
            ].map((item, i) => (
              <View key={i} className="flex-row items-center justify-between py-3 border-b border-slate-50">
                <Text className="text-slate-900 font-bold text-sm w-1/2" style={{ fontFamily: 'Inter_600SemiBold' }}>{item.nama}</Text>
                <Text className="text-slate-700 font-bold text-sm w-1/4 text-center" style={{ fontFamily: 'Inter_600SemiBold' }}>{item.qty}</Text>
                <Text className="text-primary font-bold text-sm w-1/4 text-right" style={{ fontFamily: 'Inter_700Bold' }}>{item.total / 1000}k</Text>
              </View>
            ))}
          </View>

          {/* Riwayat Transaksi */}
          <View className="flex-row items-center justify-between mb-3">
             <Text className="text-slate-900 font-bold text-lg" style={{ fontFamily: 'Inter_700Bold' }}>Riwayat Transaksi</Text>
             <TouchableOpacity>
                <Text className="text-primary font-bold text-sm" style={{ fontFamily: 'Inter_600SemiBold' }}>Lihat Semua</Text>
             </TouchableOpacity>
          </View>

          <View className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
             {[
               { id: '#003', jam: '13:10', items: 2, total: 25000 },
               { id: '#002', jam: '12:45', items: 3, total: 35000 },
               { id: '#001', jam: '12:30', items: 4, total: 45000 },
             ].map((trx, i) => (
               <TouchableOpacity key={i} className={`flex-row items-center justify-between p-4 ${i !== 2 ? 'border-b border-slate-100' : ''}`}>
                 <View className="flex-row items-center gap-3">
                   <View className="bg-slate-100 p-2 rounded-lg">
                     <MaterialIcons name="receipt" size={20} color={Colors.textSecondary} />
                   </View>
                   <View>
                     <Text className="text-slate-900 font-bold" style={{ fontFamily: 'Inter_700Bold' }}>{trx.id}</Text>
                     <Text className="text-slate-500 text-xs" style={{ fontFamily: 'Inter_500Medium' }}>{trx.jam} • {trx.items} item</Text>
                   </View>
                 </View>
                 <Text className="text-slate-900 font-bold" style={{ fontFamily: 'Inter_700Bold' }}>Rp {trx.total.toLocaleString('id-ID')}</Text>
               </TouchableOpacity>
             ))}
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}
