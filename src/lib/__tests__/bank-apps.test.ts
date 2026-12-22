import { describe, expect, it } from 'vitest';
import {
  buildBankDeepLink,
  detectMobilePlatform,
  FALLBACK_BANK_APPS,
  filterBankApps,
  normalizeVietQrApps,
} from '../bank-apps';

describe('bank-apps', () => {
  it('omits unsupported VietQR deeplink IDs and uses vib-2 for MyVIB', () => {
    const ids = new Set(FALLBACK_BANK_APPS.map((a) => a.id));
    expect(ids.has('stb')).toBe(false);
    expect(ids.has('msb')).toBe(false);
    expect(ids.has('momo')).toBe(false);
    expect(ids.has('vib')).toBe(false);
    expect(ids.has('vib-2')).toBe(true);
    expect(ids.has('vcb')).toBe(true);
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
    expect(filterBankApps(FALLBACK_BANK_APPS, 'vietcombank').some((a) => a.id === 'vcb')).toBe(
      true
    );
    expect(filterBankApps(FALLBACK_BANK_APPS, 'ngan hang so').some((a) => a.id === 'cake')).toBe(
      true
    );
    expect(filterBankApps(FALLBACK_BANK_APPS, 'tcb').some((a) => a.id === 'tcb')).toBe(true);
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
