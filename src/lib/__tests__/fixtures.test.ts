import { describe, expect, it } from 'vitest';
import { MOCK_BILLS } from '@/lib/mock/fixtures';

describe('mock fixtures integrity', () => {
  it('ensures every bill and member totals match exactly', () => {
    for (const bill of Object.values(MOCK_BILLS)) {
      let membersTotal = 0;
      let subtotal = 0;
      let vat = 0;
      let serviceCharge = 0;
      let voucher = 0;
      let rounding = 0;

      for (const m of bill.members) {
        const itemsSum = m.items.reduce((s, it) => s + it.amount, 0);
        const allocSum =
          m.allocations.vat +
          m.allocations.serviceCharge +
          m.allocations.voucher +
          m.allocations.rounding;
        expect(m.amountDue).toBe(itemsSum + allocSum);

        membersTotal += m.amountDue;
        subtotal += itemsSum;
        vat += m.allocations.vat;
        serviceCharge += m.allocations.serviceCharge;
        voucher += m.allocations.voucher;
        rounding += m.allocations.rounding;
      }

      expect(membersTotal).toBe(bill.totalAmount);
      expect(bill.summary.subtotal).toBe(subtotal);
      expect(bill.summary.vat).toBe(vat);
      expect(bill.summary.serviceCharge).toBe(serviceCharge);
      expect(bill.summary.voucher).toBe(voucher);
      expect(bill.summary.rounding).toBe(rounding);
    }
  });
});
