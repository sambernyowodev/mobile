import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import DateRangePickerModal from '@/components/filters/DateRangePickerModal';
import { Colors, Fonts } from '@/constants/theme';
import { formatShortDateId } from '@/utils/format';
import {
  CustomDateRange,
  PERIOD_OPTIONS,
  PeriodPreset,
} from '@/utils/period';

interface PeriodFilterBarProps {
  selectedPreset: PeriodPreset;
  customRange: CustomDateRange;
  onSelectPreset: (preset: PeriodPreset) => void;
  onChangeCustomRange: (nextRange: CustomDateRange) => void;
}

export default function PeriodFilterBar({
  selectedPreset,
  customRange,
  onSelectPreset,
  onChangeCustomRange,
}: Readonly<PeriodFilterBarProps>) {
  const [pickerVisible, setPickerVisible] = useState(false);
  const [focusField, setFocusField] = useState<'start' | 'end'>('start');

  // Tanggal HANYA muncul ketika user mengklik "Pilih Tanggal" (custom_date)
  const isCustomVisible = selectedPreset === 'custom_date';

  const handlePressOption = (preset: PeriodPreset) => {
    onSelectPreset(preset);
    if (preset === 'custom_date' && selectedPreset !== 'custom_date') {
      setFocusField('start');
      setPickerVisible(true);
    }
  };

  const openPickerFor = (field: 'start' | 'end') => {
    setFocusField(field);
    setPickerVisible(true);
  };

  return (
    <View className="bg-white border-b border-slate-100">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingVertical: 10,
          gap: 8,
        }}
      >
        {PERIOD_OPTIONS.map((option) => {
          const isActive = selectedPreset === option.id;
          return (
            <TouchableOpacity
              key={option.id}
              onPress={() => handlePressOption(option.id)}
              className={`px-3.5 py-2 rounded-full border flex-row items-center gap-1.5 ${
                isActive
                  ? 'bg-primary border-primary'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              {option.id === 'custom_date' ? (
                <MaterialIcons
                  name="date-range"
                  size={14}
                  color={isActive ? 'white' : Colors.textSecondary}
                />
              ) : null}
              <Text
                className={`text-xs ${
                  isActive ? 'text-white' : 'text-slate-700'
                }`}
                style={{
                  fontFamily: isActive ? Fonts.bold : Fonts.semiBold,
                }}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Muncul HANYA saat klik Pilih Tanggal: Start Date s/d End Date */}
      {isCustomVisible ? (
        <View className="px-4 pb-3 pt-0.5 flex-row items-center gap-2">
          <TouchableOpacity
            onPress={() => openPickerFor('start')}
            className="flex-1 bg-amber-50/70 border border-amber-200/80 rounded-xl px-3 py-2 flex-row items-center justify-between"
          >
            <View>
              <Text
                className="text-[9px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Dari Tanggal
              </Text>
              <Text
                className="text-xs font-bold text-slate-900 mt-0.5"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatShortDateId(customRange.startDate)}
              </Text>
            </View>
            <MaterialIcons name="event" size={16} color={Colors.primary} />
          </TouchableOpacity>

          <MaterialIcons
            name="arrow-forward"
            size={16}
            color={Colors.textSecondary}
          />

          <TouchableOpacity
            onPress={() => openPickerFor('end')}
            className="flex-1 bg-amber-50/70 border border-amber-200/80 rounded-xl px-3 py-2 flex-row items-center justify-between"
          >
            <View>
              <Text
                className="text-[9px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Sampai Tanggal
              </Text>
              <Text
                className="text-xs font-bold text-slate-900 mt-0.5"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatShortDateId(customRange.endDate)}
              </Text>
            </View>
            <MaterialIcons name="event" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>
      ) : null}

      <DateRangePickerModal
        visible={pickerVisible}
        initialRange={customRange}
        initialFocusField={focusField}
        onClose={() => setPickerVisible(false)}
        onApply={onChangeCustomRange}
      />
    </View>
  );
}
