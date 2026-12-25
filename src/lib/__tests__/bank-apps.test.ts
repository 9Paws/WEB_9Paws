import { describe, expect, it } from 'vitest';
import {
  buildBankDeepLink,
  buildFallbackAppLaunchUrl,
  detectMobilePlatform,
  EXTRA_NON_DEEPLINK_APPS,
  FALLBACK_BANK_APPS,
  filterBankApps,
  mergeWithExtraBankApps,
  normalizeVietQrApps,
} from '../bank-apps';

describe('bank-apps', () => {
  it('includes deeplink banks in FALLBACK_BANK_APPS and non-deeplink banks/wallets in EXTRA_NON_DEEPLINK_APPS', () => {
    const fallbackIds = new Set(FALLBACK_BANK_APPS.map((a) => a.id));
    expect(fallbackIds.has('vib')).toBe(false);
    expect(fallbackIds.has('vib-2')).toBe(true);
    expect(fallbackIds.has('vcb')).toBe(true);

    const extraIds = new Set(EXTRA_NON_DEEPLINK_APPS.map((a) => a.id));
    expect(extraIds.has('stb')).toBe(true);
    expect(extraIds.has('msb')).toBe(true);
    expect(extraIds.has('momo')).toBe(true);
    expect(extraIds.has('zalopay')).toBe(true);
  });

  it('merges VietQR deeplink apps with extra banks & e-wallets', () => {
    const merged = mergeWithExtraBankApps(FALLBACK_BANK_APPS);
    const momo = merged.find((a) => a.id === 'momo');
    const stb = merged.find((a) => a.id === 'stb');
    const vcb = merged.find((a) => a.id === 'vcb');

    expect(momo?.category).toBe('wallet');
    expect(momo?.supportsDeeplink).toBe(false);
    expect(stb?.category).toBe('bank');
    expect(stb?.supportsDeeplink).toBe(false);
    expect(vcb?.supportsDeeplink).toBe(true);
  });

  it('builds fallback launch URLs for Android and iOS', () => {
    const momo = EXTRA_NON_DEEPLINK_APPS.find((a) => a.id === 'momo')!;
    expect(buildFallbackAppLaunchUrl(momo, 'android')).toBe(
      'intent://#Intent;scheme=momo;package=com.mservice.momotransfer;end'
    );
    expect(buildFallbackAppLaunchUrl(momo, 'ios')).toBe('momo://');
    expect(buildFallbackAppLaunchUrl(momo, 'desktop')).toBeNull();
  });

  it('normalizes VietQR apps, deduplicates vib when vib-2 exists, and puts popular banks first', () => {
    const normalized = normalizeVietQrApps([
      { appId: 'coopbank', appName: 'Co-opBank Mobile Banking' },
      { appId: 'vib', appName: 'MyVIB' },
      { appId: 'vib-2', appName: 'MyVIB', bankName: 'VIB' },
      { appId: 'vcb', appName: 'VCB Digibank', bankName: 'Vietcombank' },
      { appId: '', appName: 'Invalid' },
    ]);

    expect(normalized.map((a) => a.id)).toEqual(['vcb', 'vib-2', 'coopbank']);
  });

  it('filters bank apps case- and diacritic-insensitively', () => {
    const all = mergeWithExtraBankApps(FALLBACK_BANK_APPS);
    expect(filterBankApps(all, 'vietcombank').some((a) => a.id === 'vcb')).toBe(true);
    expect(filterBankApps(all, 'ngan hang so').some((a) => a.id === 'cake')).toBe(true);
    expect(filterBankApps(all, 'momo').some((a) => a.id === 'momo')).toBe(true);
    expect(filterBankApps(all, 'sacombank').some((a) => a.id === 'stb')).toBe(true);
  });

  it('detects mobile platform from user agent', () => {
    expect(detectMobilePlatform('Mozilla/5.0 (Linux; Android 14)')).toBe('android');
    expect(detectMobilePlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe('ios');
    expect(detectMobilePlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('desktop');
  });

  it('builds VietQR deeplink URL with encoded parameters', () => {
    const url = buildBankDeepLink('vcb', {
      bin: '970403',
      accountNumber: '93210706',
      amount: 30000.4,
      memo: 'NHAN PAYS FOR COM GA',
      accountName: 'NGUYEN DAI HUNG',
    });

    const parsed = new URL(url);
    expect(`${parsed.origin}${parsed.pathname}`).toBe('https://dl.vietqr.io/pay');
    expect(parsed.searchParams.get('app')).toBe('vcb');
    expect(parsed.searchParams.get('ba')).toBe('93210706@970403');
    expect(parsed.searchParams.get('am')).toBe('30000');
    expect(parsed.searchParams.get('tn')).toBe('NHAN PAYS FOR COM GA');
    expect(parsed.searchParams.get('bn')).toBe('NGUYEN DAI HUNG');
  });
});
