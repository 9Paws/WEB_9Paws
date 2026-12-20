'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

const QR_DATA_URL_CACHE = new Map<string, string>();
const MAX_QR_CACHE_ENTRIES = 30;

export function QrCode({
  payload,
  alt,
  onReady,
}: {
  payload: string;
  alt: string;
  onReady?: (dataUrl: string) => void;
}) {
  const cached = QR_DATA_URL_CACHE.get(payload);
  const [rendered, setRendered] = React.useState<{ payload: string; url: string } | null>(
    () => (cached ? { payload, url: cached } : null)
  );

  React.useEffect(() => {
    const existing = QR_DATA_URL_CACHE.get(payload);
    if (existing) {
      onReady?.(existing);
      return;
    }

    let active = true;

    void import('qrcode').then((QR) =>
      QR.toDataURL(payload, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 360,
        color: {
          dark: '#1F1A17',
          light: '#FFFFFF',
        },
      }).then((url) => {
        if (!active) return;
        if (QR_DATA_URL_CACHE.size >= MAX_QR_CACHE_ENTRIES) {
          const oldestKey = QR_DATA_URL_CACHE.keys().next().value;
          if (oldestKey !== undefined) {
            QR_DATA_URL_CACHE.delete(oldestKey);
          }
        }
        QR_DATA_URL_CACHE.set(payload, url);
        setRendered({ payload, url });
        onReady?.(url);
      })
    );

    return () => {
      active = false;
    };
  }, [payload, onReady]);

  const dataUrl = rendered?.payload === payload ? rendered.url : cached ?? null;

  if (!dataUrl) {
    return (
      <Skeleton className="w-full max-w-[260px] lg:max-w-[300px] aspect-square rounded-2xl" />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={dataUrl}
      alt={alt}
      className="w-full max-w-[260px] lg:max-w-[300px] aspect-square rounded-2xl border border-border bg-white p-2 shadow-xs"
    />
  );
}
