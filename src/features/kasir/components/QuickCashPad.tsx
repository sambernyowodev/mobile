import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Fonts } from '@/constants/theme';

const PRESET_BILLS = [20000, 50000, 100000] as const;
const INCREMENT_AMOUNTS = [1000, 2000, 5000, 10000] as const;

interface QuickCashPadProps {
  bayar: number;
  totalPesanan: number;
  disabled: boolean;
  onSetBayar: (amount: number) => void;
  onAddBayar: (delta: number) => void;
}

export default function QuickCashPad({
  bayar,
  totalPesanan,
  disabled,
  onSetBayar,
  onAddBayar,
}: Readonly<QuickCashPadProps>) {
  const isExact = bayar === totalPesanan && totalPesanan > 0;

  return (
    <View className="flex-row flex-wrap justify-between gap-y-3 mb-6">
      <TouchableOpacity
        disabled={disabled}
        onPress={() => onSetBayar(totalPesanan)}
        style={{ width: '48%' }}
        className={`py-3.5 rounded-2xl border items-center justify-center shadow-sm ${
          isExact ? 'bg-primary border-primary' : 'bg-white border-slate-200'
        }`}
      >
        <Text
          className={`font-bold ${isExact ? 'text-white' : 'text-slate-700'}`}
          style={{ fontFamily: Fonts.bold }}
        >
          Uang Pas
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        disabled={disabled}
        onPress={() => onSetBayar(0)}
        style={{ width: '48%' }}
        className="bg-rose-50 py-3.5 rounded-2xl border border-rose-100 items-center justify-center shadow-sm"
      >
        <Text
          className="text-rose-600 font-bold"
          style={{ fontFamily: Fonts.bold }}
        >
          Reset Nominal
        </Text>
      </TouchableOpacity>

      {PRESET_BILLS.map((amount) => {
        const isSelected = bayar === amount;
        return (
          <TouchableOpacity
            key={amount}
            disabled={disabled}
            onPress={() => onSetBayar(amount)}
            style={{ width: '31%' }}
            className={`py-3.5 rounded-2xl border items-center justify-center shadow-sm ${
              isSelected
                ? 'bg-slate-900 border-slate-900'
                : 'bg-white border-slate-200'
            }`}
          >
            <Text
              className={`font-bold ${
                isSelected ? 'text-white' : 'text-slate-700'
              }`}
              style={{ fontFamily: Fonts.bold }}
            >
              {amount / 1000}k
            </Text>
          </TouchableOpacity>
        );
      })}

      {INCREMENT_AMOUNTS.map((val) => (
        <TouchableOpacity
          key={val}
          disabled={disabled}
          onPress={() => onAddBayar(val)}
          style={{ width: '23%' }}
          className="bg-white py-3 rounded-2xl border border-slate-200 items-center justify-center shadow-sm"
        >
          <Text
            className="text-slate-700 font-bold text-xs"
            style={{ fontFamily: Fonts.bold }}
          >
            +{val / 1000}k
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
