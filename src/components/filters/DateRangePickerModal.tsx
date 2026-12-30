import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useResolvedSafeInsets } from '@/components/layout/SafeScreen';
import { Colors, Fonts } from '@/constants/theme';
import { formatShortDateId, getWibDateString } from '@/utils/format';
import {
  CustomDateRange,
  formatYmd,
  getLastDayOfMonth,
  parseYmd,
} from '@/utils/period';

interface DateRangePickerModalProps {
  visible: boolean;
  initialRange: CustomDateRange;
  initialFocusField?: 'start' | 'end';
  onClose: () => void;
  onApply: (range: CustomDateRange) => void;
}

const MONTH_NAMES_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

const WEEKDAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'] as const;

interface CalendarCell {
  key: string;
  dateStr: string | null;
  dayNumber: number | null;
}

function buildMonthGrid(year: number, month1Based: number): CalendarCell[] {
  const firstDayUtc = new Date(Date.UTC(year, month1Based - 1, 1, 12, 0, 0));
  const rawDow = firstDayUtc.getUTCDay(); // 0=Sun..6=Sat
  const mondayBasedOffset = rawDow === 0 ? 6 : rawDow - 1;
  const totalDays = getLastDayOfMonth(year, month1Based);

  const cells: CalendarCell[] = [];
  for (let i = 0; i < mondayBasedOffset; i += 1) {
    cells.push({
      key: `empty-start-${year}-${month1Based}-${i}`,
      dateStr: null,
      dayNumber: null,
    });
  }

  for (let d = 1; d <= totalDays; d += 1) {
    const ymd = formatYmd(year, month1Based, d);
    cells.push({
      key: ymd,
      dateStr: ymd,
      dayNumber: d,
    });
  }

  return cells;
}

export default function DateRangePickerModal({
  visible,
  initialRange,
  initialFocusField = 'start',
  onClose,
  onApply,
}: Readonly<DateRangePickerModalProps>) {
  const insets = useResolvedSafeInsets();
  const today = getWibDateString();

  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);
  const [selectingField, setSelectingField] = useState<'start' | 'end'>(
    initialFocusField
  );

  const initialParsed = parseYmd(initialRange.endDate);
  const [viewYear, setViewYear] = useState(initialParsed.year);
  const [viewMonth, setViewMonth] = useState(initialParsed.month);

  useEffect(() => {
    if (visible) {
      setStartDate(initialRange.startDate);
      setEndDate(initialRange.endDate);
      setSelectingField(initialFocusField);
      const targetStr =
        initialFocusField === 'start'
          ? initialRange.startDate
          : initialRange.endDate;
      const parsed = parseYmd(targetStr);
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [initialFocusField, initialRange, visible]);

  const calendarCells = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const todayParsed = parseYmd(today);
  const isCurrentOrFutureMonth =
    viewYear > todayParsed.year ||
    (viewYear === todayParsed.year && viewMonth >= todayParsed.month);

  const handleStepMonth = (delta: number) => {
    let nextMonth = viewMonth + delta;
    let nextYear = viewYear;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    setViewYear(nextYear);
    setViewMonth(nextMonth);
  };

  const handleSelectDay = (dateStr: string) => {
    if (dateStr > today) {
      return;
    }

    if (selectingField === 'start') {
      setStartDate(dateStr);
      if (dateStr > endDate) {
        setEndDate(dateStr);
      }
      setSelectingField('end');
    } else {
      if (dateStr < startDate) {
        setStartDate(dateStr);
        setEndDate(startDate);
      } else {
        setEndDate(dateStr);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        className="flex-1 bg-slate-50"
        style={{ paddingTop: insets.top }}
      >
        <View className="bg-white p-4 border-b border-slate-100 flex-row items-center justify-between shadow-sm">
          <Text
            className="text-lg font-bold text-slate-900"
            style={{ fontFamily: Fonts.bold }}
          >
            Pilih Rentang Tanggal
          </Text>
          <TouchableOpacity
            onPress={onClose}
            className="p-2 bg-slate-100 rounded-full"
          >
            <MaterialIcons name="close" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <ScrollView className="flex-1 p-4" showsVerticalScrollIndicator={false}>
          {/* Start Date & End Date Selector Tabs */}
          <View className="flex-row gap-3 mb-4">
            <TouchableOpacity
              onPress={() => setSelectingField('start')}
              className={`flex-1 p-3.5 rounded-2xl border-2 bg-white ${
                selectingField === 'start'
                  ? 'border-primary'
                  : 'border-slate-100'
              }`}
            >
              <Text
                className="text-[10px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Dari Tanggal (Start)
              </Text>
              <Text
                className="text-sm font-bold text-slate-900 mt-1"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatShortDateId(startDate)}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setSelectingField('end')}
              className={`flex-1 p-3.5 rounded-2xl border-2 bg-white ${
                selectingField === 'end'
                  ? 'border-primary'
                  : 'border-slate-100'
              }`}
            >
              <Text
                className="text-[10px] uppercase text-slate-400 font-bold"
                style={{ fontFamily: Fonts.bold }}
              >
                Sampai Tanggal (End)
              </Text>
              <Text
                className="text-sm font-bold text-slate-900 mt-1"
                style={{ fontFamily: Fonts.bold }}
              >
                {formatShortDateId(endDate)}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Calendar Card */}
          <View className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm">
            <View className="flex-row items-center justify-between mb-4">
              <TouchableOpacity
                onPress={() => handleStepMonth(-1)}
                className="p-2 rounded-xl bg-slate-100"
              >
                <MaterialIcons
                  name="chevron-left"
                  size={20}
                  color={Colors.text}
                />
              </TouchableOpacity>

              <Text
                className="text-base font-bold text-slate-900"
                style={{ fontFamily: Fonts.bold }}
              >
                {MONTH_NAMES_ID[viewMonth - 1] ?? ''} {viewYear}
              </Text>

              <TouchableOpacity
                onPress={() => handleStepMonth(1)}
                disabled={isCurrentOrFutureMonth}
                className={`p-2 rounded-xl ${
                  isCurrentOrFutureMonth
                    ? 'bg-slate-50 opacity-40'
                    : 'bg-slate-100'
                }`}
              >
                <MaterialIcons
                  name="chevron-right"
                  size={20}
                  color={Colors.text}
                />
              </TouchableOpacity>
            </View>

            {/* Weekday Header */}
            <View className="flex-row mb-2">
              {WEEKDAY_HEADERS.map((dayName) => (
                <View key={dayName} className="w-[14.28%] items-center py-1">
                  <Text
                    className="text-[11px] text-slate-400 font-bold"
                    style={{ fontFamily: Fonts.bold }}
                  >
                    {dayName}
                  </Text>
                </View>
              ))}
            </View>

            {/* Calendar Days Grid */}
            <View className="flex-row flex-wrap">
              {calendarCells.map((cell) => {
                if (!cell.dateStr || cell.dayNumber === null) {
                  return (
                    <View key={cell.key} className="w-[14.28%] h-11" />
                  );
                }

                const dateVal = cell.dateStr;
                const isDisabled = dateVal > today;
                const isEdge = dateVal === startDate || dateVal === endDate;
                const isInRange = dateVal > startDate && dateVal < endDate;

                let cellBg = 'transparent';
                if (isEdge) {
                  cellBg = Colors.primary;
                } else if (isInRange) {
                  cellBg = Colors.surfaceAlt;
                }

                let textColor = '#0F172A';
                if (isDisabled) {
                  textColor = '#CBD5E1';
                } else if (isEdge) {
                  textColor = '#FFFFFF';
                } else if (isInRange) {
                  textColor = Colors.primaryDark;
                }

                return (
                  <TouchableOpacity
                    key={cell.key}
                    disabled={isDisabled}
                    onPress={() => handleSelectDay(dateVal)}
                    className="w-[14.28%] h-11 items-center justify-center my-0.5"
                  >
                    <View
                      style={{ backgroundColor: cellBg }}
                      className="w-9 h-9 rounded-xl items-center justify-center"
                    >
                      <Text
                        style={{
                          color: textColor,
                          fontFamily:
                            isEdge || isInRange ? Fonts.bold : Fonts.medium,
                        }}
                        className="text-xs"
                      >
                        {cell.dayNumber}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </ScrollView>

        <View
          className="px-4 pt-4 bg-white border-t border-slate-100"
          style={{ paddingBottom: Math.max(insets.bottom + 12, 24) }}
        >
          <TouchableOpacity
            onPress={() => {
              onApply({ startDate, endDate });
              onClose();
            }}
            className="w-full py-4 rounded-2xl bg-primary flex-row items-center justify-center gap-2 shadow-sm"
          >
            <MaterialIcons name="check" size={20} color="white" />
            <Text
              className="text-white font-bold text-base"
              style={{ fontFamily: Fonts.bold }}
            >
              Terapkan Rentang Tanggal
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
