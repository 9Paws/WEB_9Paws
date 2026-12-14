import { describe, expect, it } from 'vitest';
import {
  formatAccountNumber,
  formatDate,
  formatSignedVnd,
  formatTime,
  formatVnd,
  getInitial,
} from '@/lib/format';

const norm = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ');

describe('format', () => {
  it('formats VND currency', () => {
    expect(norm(formatVnd(125000))).toBe('125.000 ₫');
    expect(norm(formatVnd(0))).toBe('0 ₫');
  });

  it('formats signed VND currency', () => {
    expect(norm(formatSignedVnd(-20000))).toBe('-20.000 ₫');
    expect(norm(formatSignedVnd(5000))).toBe('5.000 ₫');
  });

  it('formats time and date in Asia/Ho_Chi_Minh', () => {
    const iso = '2026-12-14T12:15:00+07:00';
    expect(formatTime(iso)).toBe('12:15');
    expect(formatDate(iso)).toBe('14/12/2026');
    expect(formatDate('')).toBe('');
  });

  it('extracts initial from last word', () => {
    expect(getInitial('Nguyễn Văn An')).toBe('A');
    expect(getInitial('  ')).toBe('?');
  });

  it('groups account numbers by 4', () => {
    expect(formatAccountNumber('1029384756')).toBe('1029 3847 56');
  });
});
