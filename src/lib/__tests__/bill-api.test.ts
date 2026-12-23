import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { confirmTransfer, getBill } from '../bill-api';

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

describe('confirmTransfer', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('returns persisted: true when backend returns 200 OK', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ data: { paymentStatus: 'PENDING_CONFIRMATION' } }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const res = await confirmTransfer('tok-1', 'mem-1');
    expect(fetchMock).toHaveBeenCalledWith(
      'https://ninepaws.dpdns.org/api/v1/public/split-bills/tok-1/participants/mem-1/confirm-transfer',
      expect.objectContaining({ method: 'POST', cache: 'no-store' })
    );
    expect(res).toEqual({ ok: true, status: 'PENDING', persisted: true, httpStatus: 200 });
  });

  it.each([401, 403, 404, 405, 500, 501])(
    'returns ok: false with httpStatus when backend returns %i',
    async (status) => {
      const fetchMock = vi.fn().mockResolvedValue({ ok: false, status });
      vi.stubGlobal('fetch', fetchMock);

      const res = await confirmTransfer('tok-1', 'mem-1');
      expect(res).toEqual({ ok: false, status: 'PENDING', persisted: false, httpStatus: status });
    }
  );

  it('returns ok: false on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    expect(await confirmTransfer('tok-1', 'mem-1')).toEqual({
      ok: false,
      status: 'PENDING',
      persisted: false,
    });
  });
});
