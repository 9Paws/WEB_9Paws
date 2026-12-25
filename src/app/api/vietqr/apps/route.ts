import { NextResponse } from 'next/server';
import {
  FALLBACK_BANK_APPS,
  mergeWithExtraBankApps,
  normalizeVietQrApps,
  type RawVietQrApp,
} from '@/lib/bank-apps';

const VIETQR_ENDPOINTS = {
  android: 'https://api.vietqr.io/v2/android-app-deeplinks',
  ios: 'https://api.vietqr.io/v2/ios-app-deeplinks',
} as const;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const platform = searchParams.get('platform') === 'ios' ? 'ios' : 'android';
  const endpoint = VIETQR_ENDPOINTS[platform];

  try {
    const res = await fetch(endpoint, {
      signal: AbortSignal.timeout(5000),
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      throw new Error(`VietQR HTTP ${res.status}`);
    }

    const json = (await res.json()) as { apps?: RawVietQrApp[] };
    const normalized = normalizeVietQrApps(Array.isArray(json.apps) ? json.apps : []);

    if (normalized.length === 0) {
      return NextResponse.json(
        { apps: mergeWithExtraBankApps(FALLBACK_BANK_APPS), source: 'fallback' },
        {
          status: 200,
          headers: { 'Cache-Control': 'public, s-maxage=300' },
        }
      );
    }

    return NextResponse.json(
      { apps: mergeWithExtraBankApps(normalized), source: 'vietqr' },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      }
    );
  } catch {
    return NextResponse.json(
      { apps: mergeWithExtraBankApps(FALLBACK_BANK_APPS), source: 'fallback' },
      {
        status: 200,
        headers: { 'Cache-Control': 'public, s-maxage=300' },
      }
    );
  }
}
