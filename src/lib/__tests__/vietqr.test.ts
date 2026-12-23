import { describe, expect, it } from 'vitest';
import {
  buildVietQrPayload,
  crc16ccitt,
  extractMemo,
  getMemberQrPayload,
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

  it('sanitizes Vietnamese diacritics and preserves full memo up to 95 chars', () => {
    expect(sanitizeMemo('Nguyễn Văn An chuyển tiền lẩu cuối tuần 14/12')).toBe(
      'NGUYEN VAN AN CHUYEN TIEN LAU CUOI TUAN 14 12'
    );
  });

  it('rebuilds QR payload when backend qrPayload has a truncated memo', () => {
    const truncatedQr = buildVietQrPayload({
      bin: '970436',
      accountNumber: '1029384756',
      amount: 100000,
      memo: 'VAN PHU TRA TIEN',
    });
    const payload = getMemberQrPayload(
      {
        token: 't1',
        title: 'An trua',
        createdAt: '',
        hostName: 'Host',
        totalAmount: 100000,
        currency: 'VND',
        bank: { bin: '970436', name: 'Vietcombank', accountNumber: '1029384756', accountName: 'HOST' },
        members: [],
        summary: { subtotal: 100000, vat: 0, serviceCharge: 0, voucher: 0, rounding: 0 },
      },
      {
        id: 'm1',
        name: 'Văn Phú',
        amountDue: 100000,
        status: 'UNPAID',
        memo: 'VAN PHU TRA TIEN AN TRUA UIT 14 12',
        qrPayload: truncatedQr,
        items: [],
        allocations: { vat: 0, serviceCharge: 0, voucher: 0, rounding: 0 },
      }
    );
    expect(isValidCrc(payload)).toBe(true);
    expect(extractMemo(payload)).toBe('VAN PHU TRA TIEN AN TRUA UIT 14 12');
  });
});
