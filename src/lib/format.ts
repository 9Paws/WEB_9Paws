const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
});

const timeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: 'Asia/Ho_Chi_Minh',
});

const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Asia/Ho_Chi_Minh',
});

export function formatVnd(amount: number): string {
  const rounded = Math.round(amount);
  return vndFormatter.format(Object.is(rounded, -0) ? 0 : rounded);
}

export function formatSignedVnd(amount: number): string {
  const rounded = Math.round(amount);
  if (rounded < 0) {
    return `-${vndFormatter.format(Math.abs(rounded))}`;
  }
  return vndFormatter.format(Object.is(rounded, -0) ? 0 : rounded);
}

export function formatTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return timeFormatter.format(d);
}

export function formatDate(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return dateFormatter.format(d);
}

export function getInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  const parts = trimmed.split(/\s+/);
  const last = parts[parts.length - 1];
  return last.charAt(0).toUpperCase();
}

export function formatAccountNumber(accountNumber: string): string {
  const clean = accountNumber.replace(/\s+/g, '');
  return clean.replace(/(.{4})(?=.)/g, '$1 ');
}
