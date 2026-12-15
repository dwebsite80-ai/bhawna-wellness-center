const IST_TIMEZONE = 'Asia/Kolkata';

export function getTodayIstIso(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function isValidIsoCalendarDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

export function formatIstDateTime(isoTimestamp?: string): string {
  if (!isoTimestamp) return '';
  const dt = new Date(isoTimestamp);
  if (Number.isNaN(dt.getTime())) return isoTimestamp;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(dt);
}

export function normalizeIndianMobile(input: string): string | null {
  const digits = input.replace(/\D/g, '');
  let candidate = digits;
  if (digits.length === 12 && digits.startsWith('91')) {
    candidate = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    candidate = digits.slice(1);
  }
  return /^[6-9]\d{9}$/.test(candidate) ? candidate : null;
}

export function isSafeHttpOrRelativeUrl(url: string, allowEmpty = false): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return !/[\s<>"'`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSafePrivateStorageRef(url: string): boolean {
  return /^private:\/\/wellness-private-media\/[a-zA-Z0-9._\-/]+$/.test(url.trim());
}

export function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

