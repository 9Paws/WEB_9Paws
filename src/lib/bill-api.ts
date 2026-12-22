import type { BillResult } from '@/types/bill';
import { adaptPublicBill, type BackendPublicSplitBill } from '@/lib/bill-adapter';

const DEFAULT_API_BASE_URL = 'https://ninepaws.dpdns.org/api/v1';

function resolveApiRoot(): string {
  return (process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL)
    .replace(/\/+$/, '')
    .replace(/\/api\/v1$/i, '');
}

export async function getBill(token: string): Promise<BillResult> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return { ok: false, reason: 'not_found' };
  }

  const base = resolveApiRoot();
  const url = `${base}/api/v1/public/split-bills/${encodeURIComponent(cleanToken)}`;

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

    const json = (await res.json()) as
      | { data?: BackendPublicSplitBill }
      | BackendPublicSplitBill;
    const payload =
      json && typeof json === 'object' && 'data' in json && json.data
        ? json.data
        : json && typeof json === 'object' && 'title' in json && 'totalAmount' in json
          ? (json as BackendPublicSplitBill)
          : undefined;

    if (!payload) {
      return { ok: false, reason: 'not_found' };
    }

    return { ok: true, bill: adaptPublicBill(cleanToken, payload) };
  } catch {
    return { ok: false, reason: 'network' };
  }
}

export async function confirmTransfer(
  token: string,
  memberId: string
): Promise<{ ok: boolean; status: 'PENDING' | 'PAID'; persisted: boolean }> {
  const cleanToken = token.trim();
  const base = resolveApiRoot();
  // TODO(backend): Assumed public confirm-transfer endpoint; Spring Security currently returns 401 until this route is exposed.
  const url = `${base}/api/v1/public/split-bills/${encodeURIComponent(
    cleanToken
  )}/participants/${encodeURIComponent(memberId)}/confirm-transfer`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (
      res.status === 401 ||
      res.status === 403 ||
      res.status === 404 ||
      res.status === 405 ||
      res.status === 501
    ) {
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
