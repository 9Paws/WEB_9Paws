'use client';

import * as React from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export function QrCode({
  payload,
  alt,
  onReady,
}: {
  payload: string;
  alt: string;
  onReady?: (dataUrl: string) => void;
}) {
  const [rendered, setRendered] = React.useState<{ payload: string; url: string } | null>(null);

  React.useEffect(() => {
    let active = true;

    void import('qrcode').then((QR) =>
      QR.toDataURL(payload, {
        errorCorrectionLevel: 'M',
        margin: 2,
        width: 640,
        color: {
          dark: '#1F1A17',
          light: '#FFFFFF',
        },
      }).then((url) => {
        if (!active) return;
        setRendered({ payload, url });
        onReady?.(url);
      })
    );

    return () => {
      active = false;
    };
  }, [payload, onReady]);

  const dataUrl = rendered?.payload === payload ? rendered.url : null;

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
