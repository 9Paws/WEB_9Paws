import { describe, expect, it } from 'vitest';
import {
  buildBankDeepLink,
  buildFallbackAppLaunchUrl,
  buildVietQrOpenAppLink,
  DEFAULT_RETURN_URL,
  detectMobilePlatform,
  EXTRA_NON_DEEPLINK_APPS,
  FALLBACK_BANK_APPS,
  filterBankApps,
  getBankDeeplinkMode,
  mergeWithExtraBankApps,
  normalizeVietQrApps,
  resolveVietQrBankCode,
} from '../bank-apps';

describe('bank-apps', () => {
  it('classifies VietQR autofill, VietQR open-only, and custom non-deeplink apps into 3 tiers', () => {
    const merged = mergeWithExtraBankApps(FALLBACK_BANK_APPS);
    const mb = merged.find((a) => a.id === 'mb')!;
    const bidv = merged.find((a) => a.id === 'bidv')!;
    const vcb = merged.find((a) => a.id === 'vcb')!;
    const momo = merged.find((a) => a.id === 'momo')!;
    const stb = merged.find((a) => a.id === 'stb')!;

    expect(getBankDeeplinkMode(mb)).toBe('autofill');
    expect(getBankDeeplinkMode(bidv)).toBe('autofill');
    expect(getBankDeeplinkMode(vcb)).toBe('vietqr_open');
    expect(getBankDeeplinkMode(momo)).toBe('custom_open');
    expect(getBankDeeplinkMode(stb)).toBe('custom_open');
    expect(momo.category).toBe('wallet');
    expect(stb.category).toBe('bank');
  });

  it('builds fallback launch URLs for Android and iOS', () => {
    const momo = EXTRA_NON_DEEPLINK_APPS.find((a) => a.id === 'momo')!;
    expect(buildFallbackAppLaunchUrl(momo, 'android')).toBe(
      'intent://#Intent;scheme=momo;package=com.mservice.momotransfer;end'
    );
    expect(buildFallbackAppLaunchUrl(momo, 'ios')).toBe('momo://');
    expect(buildFallbackAppLaunchUrl(momo, 'desktop')).toBeNull();
  });

  it('normalizes VietQR apps, preserves autofill flag, and deduplicates vib when vib-2 exists', () => {
    const normalized = normalizeVietQrApps([
      { appId: 'coopbank', appName: 'Co-opBank Mobile Banking', autofill: 0 },
      { appId: 'vib', appName: 'MyVIB', autofill: 0 },
      { appId: 'vib-2', appName: 'MyVIB', bankName: 'VIB', autofill: 0 },
      { appId: 'vcb', appName: 'VCB Digibank', bankName: 'Vietcombank', autofill: 0 },
      { appId: 'bidv', appName: 'BIDV SmartBanking', bankName: 'BIDV', autofill: 1 },
      { appId: '', appName: 'Invalid' },
    ]);

    expect(normalized.map((a) => a.id)).toEqual(['vcb', 'bidv', 'vib-2', 'coopbank']);
    const bidv = normalized.find((a) => a.id === 'bidv');
    const vcb = normalized.find((a) => a.id === 'vcb');
    expect(bidv?.deeplinkMode).toBe('autofill');
    expect(bidv?.autofill).toBe(true);
    expect(vcb?.deeplinkMode).toBe('vietqr_open');
    expect(vcb?.autofill).toBe(false);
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

  it('resolves VietQR bank codes from numeric BINs and preserves lowercase codes', () => {
    expect(resolveVietQrBankCode('970403')).toBe('stb');
    expect(resolveVietQrBankCode(' 970415 ')).toBe('icb');
    expect(resolveVietQrBankCode('970436')).toBe('vcb');
    expect(resolveVietQrBankCode('VCB')).toBe('vcb');
    expect(resolveVietQrBankCode('999999')).toBe('999999');
  });

  it('builds VietQR autofill deeplink with bank code, stripped account spaces, %20 spaces, and mandatory https url', () => {
    const url = buildBankDeepLink('bidv', {
      bin: '970403',
      accountNumber: ' 9321 0706 ',
      amount: 30000.4,
      memo: 'Nhân pays for cơm gà',
      accountName: 'Nguyễn Đại Hưng',
      returnUrl: 'https://app.ninepaws.dpdns.org/bill/abc',
    });

    expect(url).toContain('ba=93210706@stb');
    expect(url).toContain('tn=NHAN%20PAYS%20FOR%20COM%20GA');
    expect(url).not.toContain('NHAN+PAYS');

    const parsed = new URL(url);
    expect(`${parsed.origin}${parsed.pathname}`).toBe('https://dl.vietqr.io/pay');
    expect(parsed.searchParams.get('app')).toBe('bidv');
    expect(parsed.searchParams.get('ba')).toBe('93210706@stb');
    expect(parsed.searchParams.get('am')).toBe('30000');
    expect(parsed.searchParams.get('tn')).toBe('NHAN PAYS FOR COM GA');
    expect(parsed.searchParams.get('bn')).toBe('NGUYEN DAI HUNG');
    expect(parsed.searchParams.get('url')).toBe('https://app.ninepaws.dpdns.org/bill/abc');
  });

  it('builds VietQR open-app-only deeplink with https return url', () => {
    const url = buildVietQrOpenAppLink('vcb');
    const parsed = new URL(url);
    expect(`${parsed.origin}${parsed.pathname}`).toBe('https://dl.vietqr.io/pay');
    expect(parsed.searchParams.get('app')).toBe('vcb');
    expect(parsed.searchParams.get('url')).toBe(DEFAULT_RETURN_URL);
    expect(parsed.searchParams.has('ba')).toBe(false);
  });
});
