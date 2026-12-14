import type { BillPublic, BillResult } from '@/types/bill';
import { MOCK_BILLS } from '@/lib/mock/fixtures';

interface MockStoreState {
  bills: Map<string, BillPublic>;
  pendingSince: Map<string, number>;
}

declare global {
  var __ninepawsMockStore: MockStoreState | undefined;
}

const WEBHOOK_DELAY_MS = 8000;

function getStore(): MockStoreState {
  if (!globalThis.__ninepawsMockStore) {
    const bills = new Map<string, BillPublic>();
    for (const [token, bill] of Object.entries(MOCK_BILLS)) {
      bills.set(token, structuredClone(bill));
    }
    globalThis.__ninepawsMockStore = {
      bills,
      pendingSince: new Map<string, number>(),
    };
  }
  return globalThis.__ninepawsMockStore;
}

function pendingKey(token: string, memberId: string): string {
  return `${token}:${memberId}`;
}

export function getMockBill(token: string): BillResult {
  if (token === 'expired') {
    return { ok: false, reason: 'expired' };
  }
  if (token === 'error') {
    return { ok: false, reason: 'network' };
  }

  const store = getStore();
  const bill = store.bills.get(token);
  if (!bill) {
    return { ok: false, reason: 'not_found' };
  }

  const now = Date.now();
  for (const member of bill.members) {
    if (member.status === 'PENDING') {
      const key = pendingKey(token, member.id);
      const startedAt = store.pendingSince.get(key);
      if (startedAt !== undefined && now - startedAt >= WEBHOOK_DELAY_MS) {
        member.status = 'PAID';
        member.paidAt = new Date(now).toISOString();
        store.pendingSince.delete(key);
      }
    }
  }

  return { ok: true, bill: structuredClone(bill) };
}

export function confirmMockTransfer(
  token: string,
  memberId: string
): { found: boolean; status: 'PENDING' | 'PAID' } {
  const store = getStore();
  const bill = store.bills.get(token);
  if (!bill) {
    return { found: false, status: 'PENDING' };
  }
  const member = bill.members.find((m) => m.id === memberId);
  if (!member) {
    return { found: false, status: 'PENDING' };
  }
  if (member.status === 'PAID') {
    return { found: true, status: 'PAID' };
  }
  member.status = 'PENDING';
  store.pendingSince.set(pendingKey(token, memberId), Date.now());
  return { found: true, status: 'PENDING' };
}
