import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';

interface PaymentModalProps {
  visible: boolean;
  totalPesanan: number;
  onClose: () => void;
  onSuccess: (bayar: number, kembalian: number) => void;
}

export default function PaymentModal({ visible, totalPesanan, onClose, onSuccess }: PaymentModalProps) {
  const [bayar, setBayar] = useState(0);
  const kembalian = bayar - totalPesanan;
  
  const addAmount = (amount: number) => setBayar(prev => prev + amount);
  const isEnough = bayar >= totalPesanan;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-slate-50">
        {/* Header */}
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm z-10">
          <Text className="text-xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>Pembayaran</Text>
          <TouchableOpacity onPress={onClose} className="p-2 bg-slate-100 rounded-full">
             <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 px-4 py-6" showsVerticalScrollIndicator={false}>
          {/* Total Display */}
          <View className="items-center mb-8">
            <Text className="text-slate-500 font-bold uppercase tracking-wider text-sm mb-2" style={{ fontFamily: 'Inter_600SemiBold' }}>
              Total Pesanan
            </Text>
            <Text className="text-4xl font-bold text-slate-900" style={{ fontFamily: 'Inter_700Bold' }}>
              Rp {totalPesanan.toLocaleString('id-ID')}
            </Text>
          </View>

          {/* Input Amount Section */}
          <Text className="text-slate-900 font-bold text-lg mb-3" style={{ fontFamily: 'Inter_700Bold' }}>Uang Diterima</Text>
          
          <View className="bg-white border-2 border-primary/20 rounded-2xl p-4 mb-4 flex-row items-center justify-between">
             <Text className="text-slate-500 font-bold" style={{ fontFamily: 'Inter_600SemiBold' }}>Rp</Text>
             <Text className="text-2xl font-bold text-primary" style={{ fontFamily: 'Inter_700Bold' }}>
               {bayar.toLocaleString('id-ID')}
             </Text>
          </View>

          {/* Quick Amount Buttons */}
          <View className="flex-row flex-wrap justify-between gap-y-3 mb-8">
             <TouchableOpacity 
               onPress={() => setBayar(totalPesanan)}
               style={{ width: '31%' }}
               className="bg-white py-3 rounded-xl border border-slate-200 items-center justify-center shadow-sm"
             >
               <Text className="text-slate-700 font-bold" style={{ fontFamily: 'Inter_600SemiBold' }}>Uang Pas</Text>
             </TouchableOpacity>
             
             {[20000, 50000, 100000].map(amount => (
               <TouchableOpacity 
                 key={amount}
                 onPress={() => setBayar(amount)}
                 style={{ width: '31%' }}
                 className="bg-white py-3 rounded-xl border border-slate-200 items-center justify-center shadow-sm"
               >
                 <Text className="text-slate-700 font-bold" style={{ fontFamily: 'Inter_600SemiBold' }}>
                   {amount / 1000}k
                 </Text>
               </TouchableOpacity>
             ))}
             
             {[1000, 5000, 10000, 'Clear'].map((val, i) => (
                <TouchableOpacity 
                  key={i}
                  onPress={() => val === 'Clear' ? setBayar(0) : addAmount(typeof val === 'number' ? val : 0)}
                  style={{ width: '23%' }}
                  className={`py-3 rounded-xl border items-center justify-center shadow-sm ${val === 'Clear' ? 'bg-red-50 border-red-100' : 'bg-white border-slate-200'}`}
                >
                  {val === 'Clear' ? (
                     <MaterialIcons name="backspace" size={20} color={Colors.danger} />
                  ) : (
                     <Text className="text-slate-700 font-bold" style={{ fontFamily: 'Inter_600SemiBold' }}>+{typeof val === 'number' ? val / 1000 : 0}k</Text>
                  )}
                </TouchableOpacity>
             ))}
          </View>

          {/* Kembalian Calculation */}
          <View className={`p-5 rounded-2xl border ${isEnough ? 'bg-emerald-50 border-emerald-100' : 'bg-slate-100 border-slate-200'}`}>
            <View className="flex-row items-center justify-between">
               <Text className={`font-bold uppercase tracking-wider text-sm ${isEnough ? 'text-emerald-700' : 'text-slate-500'}`} style={{ fontFamily: 'Inter_600SemiBold' }}>
                 Kembalian
               </Text>
               <Text className={`text-2xl font-bold ${isEnough ? 'text-emerald-700' : 'text-slate-400'}`} style={{ fontFamily: 'Inter_700Bold' }}>
                 Rp {isEnough ? kembalian.toLocaleString('id-ID') : '0'}
               </Text>
            </View>
            {!isEnough && bayar > 0 && (
              <Text className="text-red-500 text-xs mt-2 text-right" style={{ fontFamily: 'Inter_500Medium' }}>
                Kurang Rp {(totalPesanan - bayar).toLocaleString('id-ID')}
              </Text>
            )}
          </View>
        </ScrollView>

        {/* Footer */}
        <View className="p-4 bg-white border-t border-slate-100">
           <TouchableOpacity 
              disabled={!isEnough}
              onPress={() => onSuccess(bayar, kembalian)}
              className={`w-full py-4 rounded-xl flex-row items-center justify-center gap-2 shadow-sm ${isEnough ? 'bg-primary' : 'bg-slate-300'}`}
            >
              <MaterialIcons name="check-circle" size={24} color="white" />
              <Text className="text-white font-bold text-lg tracking-wide" style={{ fontFamily: 'Inter_700Bold' }}>
                KONFIRMASI BAYAR
              </Text>
            </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
