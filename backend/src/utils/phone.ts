export function normalizePhoneNumber(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (!/^\+?[\d\s().-]{8,20}$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, '');
  if (/^0\d{9}$/.test(digits)) return digits;
  if (/^84\d{9}$/.test(digits)) return `0${digits.slice(2)}`;
  return null;
}
