import {
  formatLongDateId,
  formatShortDateId,
  getWibDateString,
  shiftDateString,
} from '@/utils/format';

export type PeriodPreset =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'last_week'
  | 'this_month'
  | 'last_month'
  | 'custom_date';

export interface CustomDateRange {
  readonly startDate: string; // YYYY-MM-DD
  readonly endDate: string;   // YYYY-MM-DD
}

export interface PeriodOption {
  readonly id: PeriodPreset;
  readonly label: string;
}

export const PERIOD_OPTIONS: ReadonlyArray<PeriodOption> = [
  { id: 'today', label: 'Hari Ini' },
  { id: 'yesterday', label: 'Kemarin' },
  { id: 'this_week', label: 'Minggu Ini' },
  { id: 'last_week', label: 'Minggu Lalu' },
  { id: 'this_month', label: 'Bulan Ini' },
  { id: 'last_month', label: 'Bulan Lalu' },
  { id: 'custom_date', label: 'Pilih Tanggal' },
];

export interface ResolvedDateRange {
  readonly preset: PeriodPreset;
  readonly startDate: string; // YYYY-MM-DD (WIB)
  readonly endDate: string;   // YYYY-MM-DD (WIB, inclusive)
  readonly startIso: string;  // TIMESTAMPTZ start inclusive
  readonly endIso: string;    // TIMESTAMPTZ end exclusive
  readonly isSingleDay: boolean;
  readonly displayLabel: string;
}

const WIB_OFFSET = '+07:00';

export function parseYmd(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const [y, m, d] = dateStr.split('-');
  return {
    year: Number.parseInt(y ?? '2026', 10),
    month: Number.parseInt(m ?? '1', 10),
    day: Number.parseInt(d ?? '1', 10),
  };
}

export function formatYmd(
  year: number,
  month1Based: number,
  day: number
): string {
  const mm = String(month1Based).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function getMondayOfWeek(dateStr: string): string {
  const { year, month, day } = parseYmd(dateStr);
  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  const dayOfWeek = utcDate.getUTCDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return shiftDateString(dateStr, diffToMonday);
}

export function getLastDayOfMonth(year: number, month1Based: number): number {
  return new Date(Date.UTC(year, month1Based, 0, 12, 0, 0)).getUTCDate();
}

export function resolvePeriodRange(
  preset: PeriodPreset,
  customRange?: CustomDateRange
): ResolvedDateRange {
  const today = getWibDateString();
  const rawStart = customRange?.startDate ?? today;
  const rawEnd = customRange?.endDate ?? rawStart;

  const safeCustomStart = rawStart <= rawEnd ? rawStart : rawEnd;
  const safeCustomEnd = rawStart <= rawEnd ? rawEnd : rawStart;

  let startDate = today;
  let endDate = today;

  switch (preset) {
    case 'today': {
      startDate = today;
      endDate = today;
      break;
    }
    case 'yesterday': {
      const yesterday = shiftDateString(today, -1);
      startDate = yesterday;
      endDate = yesterday;
      break;
    }
    case 'this_week': {
      startDate = getMondayOfWeek(today);
      endDate = today;
      break;
    }
    case 'last_week': {
      const thisMonday = getMondayOfWeek(today);
      startDate = shiftDateString(thisMonday, -7);
      endDate = shiftDateString(thisMonday, -1);
      break;
    }
    case 'this_month': {
      const { year, month } = parseYmd(today);
      startDate = formatYmd(year, month, 1);
      endDate = today;
      break;
    }
    case 'last_month': {
      const { year, month } = parseYmd(today);
      const prevYear = month === 1 ? year - 1 : year;
      const prevMonth = month === 1 ? 12 : month - 1;
      const lastDay = getLastDayOfMonth(prevYear, prevMonth);
      startDate = formatYmd(prevYear, prevMonth, 1);
      endDate = formatYmd(prevYear, prevMonth, lastDay);
      break;
    }
    case 'custom_date': {
      startDate = safeCustomStart;
      endDate = safeCustomEnd;
      break;
    }
  }

  const isSingleDay = startDate === endDate;
  const exclusiveEndDate = shiftDateString(endDate, 1);

  const displayLabel = isSingleDay
    ? formatLongDateId(startDate)
    : `${formatShortDateId(startDate)} – ${formatShortDateId(endDate)}`;

  return {
    preset,
    startDate,
    endDate,
    startIso: `${startDate}T00:00:00${WIB_OFFSET}`,
    endIso: `${exclusiveEndDate}T00:00:00${WIB_OFFSET}`,
    isSingleDay,
    displayLabel,
  };
}

export function enumerateDatesBetween(
  startDate: string,
  endDate: string
): string[] {
  const result: string[] = [];
  let cursor = startDate;
  let guard = 0;

  while (cursor <= endDate && guard < 120) {
    result.push(cursor);
    cursor = shiftDateString(cursor, 1);
    guard += 1;
  }

  return result;
}
