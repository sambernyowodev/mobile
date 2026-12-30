export const JAKARTA_TIMEZONE = 'Asia/Jakarta';
const WIB_OFFSET = '+07:00';

export function getWibDateString(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: JAKARTA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });

  const parts = formatter.formatToParts(date);
  const year = parts.find((part) => part.type === 'year')?.value ?? '1970';
  const month = parts.find((part) => part.type === 'month')?.value ?? '01';
  const day = parts.find((part) => part.type === 'day')?.value ?? '01';

  return `${year}-${month}-${day}`;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number.parseInt(yearStr ?? '1970', 10);
  const month = Number.parseInt(monthStr ?? '1', 10) - 1;
  const day = Number.parseInt(dayStr ?? '1', 10);

  const utcNoon = new Date(Date.UTC(year, month, day + deltaDays, 12, 0, 0));
  const nextYear = utcNoon.getUTCFullYear();
  const nextMonth = String(utcNoon.getUTCMonth() + 1).padStart(2, '0');
  const nextDay = String(utcNoon.getUTCDate()).padStart(2, '0');

  return `${nextYear}-${nextMonth}-${nextDay}`;
}

export function getWibDayRange(dateStr: string): { startIso: string; endIso: string } {
  const nextDateStr = shiftDateString(dateStr, 1);
  return {
    startIso: `${dateStr}T00:00:00${WIB_OFFSET}`,
    endIso: `${nextDateStr}T00:00:00${WIB_OFFSET}`,
  };
}

export function formatLongDateId(dateStr?: string): string {
  const targetDate = dateStr
    ? new Date(`${dateStr}T12:00:00${WIB_OFFSET}`)
    : new Date();

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(targetDate);
}

export function formatShortDateId(dateStr: string): string {
  const targetDate = new Date(`${dateStr}T12:00:00${WIB_OFFSET}`);
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TIMEZONE,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(targetDate);
}

export function formatTimeWib(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return '--:--';
  }
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: JAKARTA_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function formatRupiah(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp ${safeAmount.toLocaleString('id-ID')}`;
}
