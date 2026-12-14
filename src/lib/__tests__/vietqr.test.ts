import { describe, expect, it } from 'vitest';
import {
  buildVietQrPayload,
  crc16ccitt,
  extractMemo,
  isValidCrc,
  parseTlv,
  sanitizeMemo,
} from '@/lib/vietqr';

describe('vietqr', () => {
  it('computes CRC16-CCITT-FALSE', () => {
    expect(crc16ccitt('123456789')).toBe('29B1');
  });

  it('builds a valid payload with memo round-trip', () => {
    const payload = buildVietQrPayload({
      bin: '970436',
      accountNumber: '1029384756',
      amount: 229000,
      memo: '9PAWS DEMO AN',
    });
    expect(isValidCrc(payload)).toBe(true);
    expect(extractMemo(payload)).toBe('9PAWS DEMO AN');
    const tags = parseTlv(payload);
    expect(tags.get('54')).toBe('229000');
  });

  it('omits tag 54 when amount is 0', () => {
    const payload = buildVietQrPayload({
      bin: '970436',
      accountNumber: '1029384756',
      amount: 0,
      memo: 'FREE',
    });
    expect(isValidCrc(payload)).toBe(true);
    expect(parseTlv(payload).has('54')).toBe(false);
  });

  it('sanitizes Vietnamese diacritics and limits length to 25', () => {
    expect(sanitizeMemo('Nguyễn Văn An chuyển tiền lẩu cuối tuần')).toBe('NGUYEN VAN AN CHUYEN TIEN');
  });
});
