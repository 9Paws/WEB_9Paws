import { describe, expect, it } from 'vitest';
import { buildBreakdownLines, countPaid, getEffectiveStatus, isBillSettled, slugify } from '@/lib/bill-logic';
import { MOCK_BILLS } from '@/lib/mock/fixtures';

describe('bill-logic', () => {
  it('resolves effective status with local pending ids', () => {
    const bill = MOCK_BILLS.demo;
    const unpaid = bill.members[0];
    const paid = bill.members[1];

    expect(getEffectiveStatus(unpaid, [])).toBe('UNPAID');
    expect(getEffectiveStatus(unpaid, [unpaid.id])).toBe('PENDING');
    expect(getEffectiveStatus(paid, [paid.id])).toBe('PAID');
  });

  it('counts paid members and checks settled state', () => {
    expect(countPaid(MOCK_BILLS.demo.members)).toBe(3);
    expect(isBillSettled(MOCK_BILLS.demo)).toBe(false);
    expect(isBillSettled(MOCK_BILLS.settled)).toBe(true);
  });

  it('builds breakdown lines with visibility flags', () => {
    const lines = buildBreakdownLines(MOCK_BILLS.demo.members[0]);
    expect(lines.subtotal).toBe(220000);
    expect(lines.total).toBe(229000);
    expect(lines.extras.every((e) => e.visible)).toBe(true);
  });

  it('slugifies Vietnamese names', () => {
    expect(slugify('Nguyễn Văn An')).toBe('nguyen-van-an');
  });
});
