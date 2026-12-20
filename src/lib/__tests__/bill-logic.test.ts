import { describe, expect, it } from 'vitest';
import { buildBreakdownLines, countPaid, getEffectiveStatus, isBillSettled, slugify } from '@/lib/bill-logic';
import type { BillPublic, MemberShare } from '@/types/bill';

function makeMember(overrides: Partial<MemberShare> = {}): MemberShare {
  return {
    id: 'm-1',
    name: 'Nguyễn Văn An',
    amountDue: 229000,
    status: 'UNPAID',
    memo: 'AN TRA TIEN',
    items: [
      { name: 'Lẩu Thái', quantity: 1, amount: 180000 },
      { name: 'Trà đá', quantity: 2, amount: 40000 },
    ],
    allocations: {
      vat: 5000,
      serviceCharge: 3000,
      voucher: -1000,
      rounding: 2000,
    },
    ...overrides,
  };
}

function makeBill(members: MemberShare[]): BillPublic {
  return {
    token: 'tok-1',
    title: 'Lẩu tối thứ 6',
    createdAt: '2026-12-20T12:00:00Z',
    hostName: 'Miu Miu',
    totalAmount: 458000,
    currency: 'VND',
    bank: {
      bin: '970422',
      name: 'MB Bank',
      accountNumber: '0123456789',
      accountName: 'MIU MIU',
    },
    members,
    summary: {
      subtotal: 440000,
      vat: 10000,
      serviceCharge: 6000,
      voucher: -2000,
      rounding: 4000,
    },
  };
}

describe('bill-logic', () => {
  it('resolves effective status with local pending ids', () => {
    const unpaid = makeMember({ id: 'm-unpaid', status: 'UNPAID' });
    const paid = makeMember({ id: 'm-paid', status: 'PAID' });

    expect(getEffectiveStatus(unpaid, [])).toBe('UNPAID');
    expect(getEffectiveStatus(unpaid, [unpaid.id])).toBe('PENDING');
    expect(getEffectiveStatus(paid, [paid.id])).toBe('PAID');
  });

  it('counts paid members and checks settled state', () => {
    const members: MemberShare[] = [
      makeMember({ id: 'm-1', status: 'UNPAID' }),
      makeMember({ id: 'm-2', status: 'PAID' }),
      makeMember({ id: 'm-3', status: 'PAID' }),
      makeMember({ id: 'm-4', status: 'PAID' }),
    ];
    const collectingBill = makeBill(members);
    const settledBill = makeBill(members.map((m) => ({ ...m, status: 'PAID' as const })));

    expect(countPaid(collectingBill.members)).toBe(3);
    expect(isBillSettled(collectingBill)).toBe(false);
    expect(isBillSettled(settledBill)).toBe(true);
  });

  it('builds breakdown lines with visibility flags', () => {
    const lines = buildBreakdownLines(makeMember());
    expect(lines.subtotal).toBe(220000);
    expect(lines.total).toBe(229000);
    expect(lines.extras.every((e) => e.visible)).toBe(true);
  });

  it('slugifies Vietnamese names', () => {
    expect(slugify('Nguyễn Văn An')).toBe('nguyen-van-an');
  });
});
