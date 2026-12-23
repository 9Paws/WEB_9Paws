import { describe, expect, it } from 'vitest';
import { adaptPublicBill } from '@/lib/bill-adapter';
import { buildVietQrPayload } from '@/lib/vietqr';

describe('bill-adapter', () => {
  it('adapts backend PublicSplitBillResponse to BillPublic', () => {
    const qr = buildVietQrPayload({
      bin: '970436',
      accountNumber: '1029384756',
      amount: 105000,
      memo: 'CK AN',
    });

    const adapted = adaptPublicBill('tok-1', {
      title: 'Ăn trưa',
      totalAmount: 205000,
      eventDate: '2026-12-14T12:00:00Z',
      vietqrBankBin: '970436',
      vietqrBankName: 'Vietcombank',
      vietqrAccountNo: '1029384756',
      vietqrAccountName: 'MINH ANH',
      vietqrTransferMessage: '9PAWS',
      participants: [
        { id: 'h1', name: 'Minh Anh', isHost: true, amountOwed: 0, paymentStatus: 'PAID_BY_HOST' },
        { id: 'p1', name: 'An', isHost: false, amountOwed: 105000, paymentStatus: 'UNPAID', vietqrPayload: qr },
        { id: 'p2', name: 'Bình', isHost: false, amountOwed: 100000, paymentStatus: 'PAID_TRANSFER', paidAt: '2026-12-14T12:10:00Z' },
      ],
      items: [
        {
          name: 'Cơm tấm',
          quantity: 2,
          totalPrice: 200000,
          shares: [
            { participantId: 'p1', sharedAmount: 100000 },
            { participantId: 'p2', sharedAmount: 100000 },
          ],
        },
      ],
    });

    expect(adapted.hostName).toBe('Minh Anh');
    expect(adapted.members).toHaveLength(2);
    expect(adapted.members[0].status).toBe('UNPAID');
    expect(adapted.members[0].memo).toBe('CK AN');
    expect(adapted.members[0].allocations.rounding).toBe(5000);
    expect(adapted.members[1].status).toBe('PAID');
    expect(adapted.members[1].memo).toBe('9PAWS BINH');
  });

  it('interpolates transfer memo template placeholders when present', () => {
    const adapted = adaptPublicBill('tok-2', {
      title: 'Ăn Trưa UIT',
      totalAmount: 90000,
      eventDate: '2026-12-14T08:25:00Z',
      vietqrBankBin: '971025',
      vietqrAccountNo: '0779142770',
      vietqrAccountName: 'NGUYỄN ĐẠI HƯNG',
      vietqrTransferMessage: '{tên} trả tiền {hóa đơn} {ngày}',
      participants: [
        { id: 'h1', name: 'Hưng', isHost: true, amountOwed: 30000, paymentStatus: 'PAID_BY_HOST' },
        {
          id: 'p1',
          name: 'Văn Phú',
          isHost: false,
          amountOwed: 30000,
          paymentStatus: 'UNPAID',
          vietqrPayload: '000201...broken...',
        },
      ],
    });

    expect(adapted.members[0].memo).toBe('VAN PHU TRA TIEN AN TRUA UIT 14 12');
    expect(adapted.members[0].qrPayload).toBeUndefined();
  });
});
