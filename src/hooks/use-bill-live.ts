'use client';

import * as React from 'react';
import type { BillPublic } from '@/types/bill';
import { isBillSettled } from '@/lib/bill-logic';
import { siteConfig } from '@/site.config';

export interface BillSubscription {
  unsubscribe: () => void;
}

export function subscribeBillUpdates(
  token: string,
  onData: (bill: BillPublic) => void,
  onError: () => void,
  intervalMs: number = siteConfig.pollIntervalMs
): BillSubscription {
  let stopped = false;
  let timer: number | null = null;
  let controller: AbortController | null = null;
  let backoffMs = intervalMs;

  const fetchOnce = async () => {
    if (stopped || (typeof document !== 'undefined' && document.hidden)) {
      scheduleNext();
      return;
    }

    controller?.abort();
    controller = new AbortController();

    try {
      const res = await fetch(`/api/bills/${encodeURIComponent(token)}`, {
        cache: 'no-store',
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const nextBill = (await res.json()) as BillPublic;
      if (stopped) return;
      backoffMs = intervalMs;
      onData(nextBill);
      if (isBillSettled(nextBill)) {
        stopped = true;
        return;
      }
    } catch (err) {
      if ((err as Error)?.name === 'AbortError' || stopped) return;
      backoffMs = Math.min(backoffMs * 2, 30000);
      onError();
    }

    scheduleNext();
  };

  const scheduleNext = () => {
    if (stopped) return;
    timer = window.setTimeout(fetchOnce, backoffMs);
  };

  const handleVisibilityOrFocus = () => {
    if (stopped) return;
    if (typeof document !== 'undefined' && !document.hidden) {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
      void fetchOnce();
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('focus', handleVisibilityOrFocus);
  }

  scheduleNext();

  return {
    unsubscribe: () => {
      stopped = true;
      if (timer !== null) {
        window.clearTimeout(timer);
      }
      controller?.abort();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
        window.removeEventListener('focus', handleVisibilityOrFocus);
      }
    },
  };
}

export function useBillLive(token: string, initialBill: BillPublic) {
  const [bill, setBill] = React.useState<BillPublic>(initialBill);
  const [isStale, setIsStale] = React.useState(false);
  const lastSignatureRef = React.useRef<string>(JSON.stringify(initialBill));

  const applyBillIfChanged = React.useCallback((nextBill: BillPublic) => {
    const nextSig = JSON.stringify(nextBill);
    if (nextSig !== lastSignatureRef.current) {
      lastSignatureRef.current = nextSig;
      setBill(nextBill);
    }
    setIsStale(false);
  }, []);

  const refresh = React.useCallback(async () => {
    try {
      const res = await fetch(`/api/bills/${encodeURIComponent(token)}`, {
        cache: 'no-store',
      });
      if (!res.ok) {
        setIsStale(true);
        return;
      }
      const next = (await res.json()) as BillPublic;
      applyBillIfChanged(next);
    } catch {
      setIsStale(true);
    }
  }, [token, applyBillIfChanged]);

  const settled = isBillSettled(bill);

  React.useEffect(() => {
    if (settled) {
      return;
    }

    const sub = subscribeBillUpdates(
      token,
      applyBillIfChanged,
      () => {
        setIsStale(true);
      }
    );

    return () => {
      sub.unsubscribe();
    };
  }, [token, settled, applyBillIfChanged]);

  return { bill, refresh, isStale };
}
