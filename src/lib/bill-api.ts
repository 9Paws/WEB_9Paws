import type { BillResult } from '@/types/bill';
import { adaptPublicBill, type BackendPublicSplitBill } from '@/lib/bill-adapter';
import { confirmMockTransfer, getMockBill } from '@/lib/mock/store';

function isMockMode(): boolean {
  return process.env.NINEPAWS_MOCK === '1' || !process.env.NEXT_PUBLIC_API_BASE_URL;
}

function resolveApiRoot(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL!
    .replace(/\/+$/, '')
    .replace(/\/api\/v1$/i, '');
}

export async function getBill(token: string): Promise<BillResult> {
  if (isMockMode()) {
    return getMockBill(token);
  }

  const base = resolveApiRoot();
  const url = `${base}/api/v1/public/split-bills/${encodeURIComponent(token)}`;

  try {
    const res = await fetch(url, {
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 404) {
      return { ok: false, reason: 'not_found' };
    }
    if (res.status === 410) {
      return { ok: false, reason: 'expired' };
    }
    if (!res.ok) {
      return { ok: false, reason: 'network' };
    }

    const json = (await res.json()) as { data?: BackendPublicSplitBill };
    if (!json?.data) {
      return { ok: false, reason: 'not_found' };
    }

    return { ok: true, bill: adaptPublicBill(token, json.data) };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function confirmTransfer(
  token: string,
  memberId: string
): Promise<{ ok: boolean; status: 'PENDING' | 'PAID'; persisted: boolean }> {
  if (isMockMode()) {
    const res = confirmMockTransfer(token, memberId);
    if (!res.found) {
      return { ok: false, status: 'PENDING', persisted: false };
    }
    return { ok: true, status: res.status, persisted: true };
  }

  const base = resolveApiRoot();
  // TODO(backend): Assumed public confirm-transfer endpoint; backend OpenAPI does not yet expose this route.
  const url = `${base}/api/v1/public/split-bills/${encodeURIComponent(
    token
  )}/participants/${encodeURIComponent(memberId)}/confirm-transfer`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (res.status === 404 || res.status === 405 || res.status === 501) {
      return { ok: true, status: 'PENDING', persisted: false };
    }

    if (!res.ok) {
      return { ok: false, status: 'PENDING', persisted: false };
    }

    return { ok: true, status: 'PENDING', persisted: true };
  } catch {
    return { ok: false, status: 'PENDING', persisted: false };
  }
}
