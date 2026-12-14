import type { BillPublic, MemberShare, PaymentStatus } from '@/types/bill';

export function getEffectiveStatus(
  member: MemberShare,
  localPendingIds: ReadonlySet<string> | readonly string[]
): PaymentStatus {
  if (member.status === 'PAID') return 'PAID';
  if (member.status === 'PENDING') return 'PENDING';
  const hasLocal = Array.isArray(localPendingIds)
    ? localPendingIds.includes(member.id)
    : (localPendingIds as ReadonlySet<string>).has(member.id);
  return hasLocal ? 'PENDING' : 'UNPAID';
}

export function countPaid(
  members: readonly MemberShare[],
  localPendingIds: ReadonlySet<string> | readonly string[] = []
): number {
  let paid = 0;
  for (const m of members) {
    if (getEffectiveStatus(m, localPendingIds) === 'PAID') {
      paid += 1;
    }
  }
  return paid;
}

export function isBillSettled(bill: BillPublic): boolean {
  return bill.members.length > 0 && bill.members.every((m) => m.status === 'PAID');
}

export interface BreakdownLine {
  key: 'vat' | 'serviceCharge' | 'voucher' | 'rounding';
  label: string;
  amount: number;
  visible: boolean;
}

export function buildBreakdownLines(member: MemberShare): {
  items: MemberShare['items'];
  subtotal: number;
  extras: BreakdownLine[];
  total: number;
} {
  const subtotal = member.items.reduce((sum, item) => sum + item.amount, 0);
  const { vat, serviceCharge, voucher, rounding } = member.allocations;

  const extras: BreakdownLine[] = [
    { key: 'vat', label: 'VAT', amount: vat, visible: vat !== 0 },
    { key: 'serviceCharge', label: 'Phí dịch vụ', amount: serviceCharge, visible: serviceCharge !== 0 },
    { key: 'voucher', label: 'Voucher giảm giá', amount: voucher, visible: voucher !== 0 },
    { key: 'rounding', label: 'Làm tròn', amount: rounding, visible: rounding !== 0 },
  ];

  return {
    items: member.items,
    subtotal,
    extras,
    total: member.amountDue,
  };
}

export function slugify(input: string): string {
  return (
    input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'member'
  );
}
