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
): Promise<{
  ok: boolean;
  status: 'PENDING' | 'PAID';
  persisted: boolean;
  httpStatus?: number;
}> {
  const cleanToken = token.trim();
  if (!cleanToken || !memberId.trim()) {
    return { ok: false, status: 'PENDING', persisted: false, httpStatus: 400 };
  }

  const base = resolveApiRoot();
  const url = `${base}/api/v1/public/split-bills/${encodeURIComponent(
    cleanToken
  )}/participants/${encodeURIComponent(memberId)}/confirm-transfer`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      return {
        ok: false,
        status: 'PENDING',
        persisted: false,
        httpStatus: res.status,
      };
    }

    let status: 'PENDING' | 'PAID' = 'PENDING';
    try {
      const json = (await res.json()) as {
        data?: {
          paymentStatus?: string;
          participants?: Array<{ id?: string; paymentStatus?: string }>;
        };
        paymentStatus?: string;
      } | null;
      const payload = json && typeof json === 'object' && 'data' in json ? json.data : json;
      const directStatus = payload?.paymentStatus;
      const participantStatus =
        payload && 'participants' in payload && Array.isArray(payload.participants)
          ? payload.participants.find((p) => p.id === memberId)?.paymentStatus
          : undefined;
      const rawStatus = directStatus ?? participantStatus;
      if (rawStatus && rawStatus.startsWith('PAID')) {
        status = 'PAID';
      }
    } catch {
      // Empty or non-JSON 2xx response defaults to PENDING
    }

    return { ok: true, status, persisted: true, httpStatus: res.status };
  } catch {
    return { ok: false, status: 'PENDING', persisted: false };
  }
}
