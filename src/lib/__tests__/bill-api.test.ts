import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getBill } from '../bill-api';

describe('getBill', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('queries the real backend API by default when NEXT_PUBLIC_API_BASE_URL is unset', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          title: 'Lẩu Thái',
          totalAmount: 500000,
          splitMethod: 'EQUAL',
          vietqrBankBin: '970422',
          vietqrAccountNo: '0123456789',
          vietqrAccountName: 'NGUYEN VAN A',
          participants: [
            { id: 'h1', name: 'A', isHost: true, amountOwed: 250000, paymentStatus: 'PAID_BY_HOST' },
            { id: 'm1', name: 'B', isHost: false, amountOwed: 250000, paymentStatus: 'UNPAID' },
          ],
          items: [],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await getBill('real-token-123');

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://ninepaws.dpdns.org/api/v1/public/split-bills/real-token-123'
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.bill.token).toBe('real-token-123');
      expect(res.bill.title).toBe('Lẩu Thái');
      expect(res.bill.members).toHaveLength(1);
    }
  });

  it('returns not_found when token is empty or whitespace', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const res = await getBill('   ');
    expect(res).toEqual({ ok: false, reason: 'not_found' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
