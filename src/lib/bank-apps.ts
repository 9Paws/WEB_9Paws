import { sanitizeMemo } from '@/lib/vietqr';
import { siteConfig } from '@/site.config';

export type DeeplinkMode = 'autofill' | 'vietqr_open' | 'custom_open';

export interface BankAppOption {
  id: string;
  name: string;
  bankName?: string;
  logo?: string;
  category?: 'bank' | 'wallet';
  supportsDeeplink?: boolean;
  autofill?: boolean;
  deeplinkMode?: DeeplinkMode;
  androidPackage?: string;
  iosScheme?: string;
  urlScheme?: string;
  brandColor?: string;
  shortLabel?: string;
}

export type MobilePlatform = 'android' | 'ios' | 'desktop';

export const AUTOFILL_VIETQR_APP_IDS: ReadonlySet<string> = new Set([
  'icb',
  'bidv',
  'ocb',
  'acb',
  'mb',
]);

export const DEFAULT_RETURN_URL = 'https://app.ninepaws.dpdns.org';

export const POPULAR_BANK_APP_IDS: readonly string[] = [
  'vcb',
  'tcb',
  'mb',
  'icb',
  'bidv',
  'acb',
  'vpb',
  'tpb',
  'momo',
  'zalopay',
  'stb',
  'msb',
  'vib-2',
  'hdb',
  'shb',
  'ocb',
  'vba',
  'lpb',
  'cake',
  'timo',
];

const POPULAR_RANK = new Map<string, number>(
  POPULAR_BANK_APP_IDS.map((id, idx) => [id, idx])
);

function cdnLogo(id: string): string {
  return `https://cdn.vietqr.io/bank-app-icon/${id}-android.webp`;
}

/**
 * Verified cross-platform VietQR deeplink apps (present in both
 * https://api.vietqr.io/v2/android-app-deeplinks and ios-app-deeplinks).
 */
export const FALLBACK_BANK_APPS: BankAppOption[] = [
  { id: 'vcb', name: 'VCB Digibank', bankName: 'Vietcombank', logo: cdnLogo('vcb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'tcb', name: 'Techcombank Mobile', bankName: 'Techcombank', logo: cdnLogo('tcb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'mb', name: 'MB Bank', bankName: 'MB Bank', logo: cdnLogo('mb'), category: 'bank', supportsDeeplink: true, autofill: true, deeplinkMode: 'autofill' },
  { id: 'icb', name: 'VietinBank iPay', bankName: 'VietinBank', logo: cdnLogo('icb'), category: 'bank', supportsDeeplink: true, autofill: true, deeplinkMode: 'autofill' },
  { id: 'bidv', name: 'BIDV SmartBanking', bankName: 'BIDV', logo: cdnLogo('bidv'), category: 'bank', supportsDeeplink: true, autofill: true, deeplinkMode: 'autofill' },
  { id: 'acb', name: 'ACB ONE', bankName: 'ACB', logo: cdnLogo('acb'), category: 'bank', supportsDeeplink: true, autofill: true, deeplinkMode: 'autofill' },
  { id: 'vpb', name: 'VPBank NEO', bankName: 'VPBank', logo: cdnLogo('vpb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'tpb', name: 'TPBank Mobile', bankName: 'TPBank', logo: cdnLogo('tpb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'vib-2', name: 'MyVIB', bankName: 'VIB', logo: cdnLogo('vib-2'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'hdb', name: 'HDBank', bankName: 'HDBank', logo: cdnLogo('hdb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'shb', name: 'SHB SAHA', bankName: 'SHB', logo: cdnLogo('shb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'ocb', name: 'OCB OMNI', bankName: 'OCB', logo: cdnLogo('ocb'), category: 'bank', supportsDeeplink: true, autofill: true, deeplinkMode: 'autofill' },
  { id: 'vba', name: 'Agribank Plus', bankName: 'Agribank', logo: cdnLogo('vba'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'lpb', name: 'LPBank', bankName: 'LPBank', logo: cdnLogo('lpb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'cake', name: 'CAKE - Ngân hàng số', bankName: 'CAKE by VPBank', logo: cdnLogo('cake'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'timo', name: 'Timo by BVBank', bankName: 'Timo', logo: cdnLogo('timo'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'seab', name: 'SeAMobile', bankName: 'SeABank', logo: cdnLogo('seab'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'scb', name: 'SCB Mobile Banking', bankName: 'SCB', logo: cdnLogo('scb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'shbvn', name: 'Shinhan SOL Việt Nam', bankName: 'Shinhan Bank', logo: cdnLogo('shbvn'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'abb', name: 'ABBank', bankName: 'ABBank', logo: cdnLogo('abb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'eib', name: 'Eximbank EDigi', bankName: 'Eximbank', logo: cdnLogo('eib'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'pvcb', name: 'PVConnect', bankName: 'PVcomBank', logo: cdnLogo('pvcb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'wvn', name: 'Woori WON Vietnam', bankName: 'Woori Bank', logo: cdnLogo('wvn'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'klb', name: 'KienlongBank Plus', bankName: 'KienlongBank', logo: cdnLogo('klb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'bvb', name: 'BAOVIET Smart', bankName: 'BaoViet Bank', logo: cdnLogo('bvb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'vab', name: 'Vietbank Digital Plus', bankName: 'Vietbank', logo: cdnLogo('vab'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'ncb', name: 'NCB iziMobile', bankName: 'NCB', logo: cdnLogo('ncb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'acb-biz', name: 'ACB ONE Biz', bankName: 'ACB', logo: cdnLogo('acb-biz'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'mbv', name: 'MBV Bank', bankName: 'MBV Bank', logo: 'https://cdn.vietqr.io/bank-app-icon/oceanbank-android.webp', category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'pbvn', name: 'PB engage VN', bankName: 'Public Bank Vietnam', logo: cdnLogo('pbvn'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'sgicb', name: 'SAIGONBANK Smart Banking', bankName: 'SAIGONBANK', logo: cdnLogo('sgicb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'cimb', name: 'Octo by CIMB Vietnam', bankName: 'CIMB Vietnam', logo: cdnLogo('cimb'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
  { id: 'coopbank', name: 'Co-opBank Mobile Banking', bankName: 'Co-opBank', logo: cdnLogo('coopbank'), category: 'bank', supportsDeeplink: true, autofill: false, deeplinkMode: 'vietqr_open' },
];

/**
 * E-wallets and banks that are not in VietQR's deeplink list.
 * When selected, the app automatically downloads the QR image to the device
 * and launches the target app via its URL scheme / Android package intent.
 */
export const EXTRA_NON_DEEPLINK_APPS: BankAppOption[] = [
  // E-Wallets
  {
    id: 'momo',
    name: 'MoMo',
    bankName: 'Ví MoMo',
    category: 'wallet',
    supportsDeeplink: false,
    androidPackage: 'com.mservice.momotransfer',
    iosScheme: 'momo',
    urlScheme: 'momo',
    brandColor: '#AE2070',
    shortLabel: 'MoMo',
  },
  {
    id: 'zalopay',
    name: 'ZaloPay',
    bankName: 'Ví ZaloPay',
    category: 'wallet',
    supportsDeeplink: false,
    androidPackage: 'vn.com.vng.zalopay',
    iosScheme: 'zalopay',
    urlScheme: 'zalopay',
    brandColor: '#0068FF',
    shortLabel: 'ZP',
  },
  {
    id: 'vnpay',
    name: 'VNPAY',
    bankName: 'Ví VNPAY',
    category: 'wallet',
    supportsDeeplink: false,
    androidPackage: 'vn.vnpay.ewallet',
    iosScheme: 'vnpay',
    urlScheme: 'vnpay',
    brandColor: '#005BAA',
    shortLabel: 'VNP',
  },
  {
    id: 'viettelmoney',
    name: 'Viettel Money',
    bankName: 'Viettel Money',
    category: 'wallet',
    supportsDeeplink: false,
    androidPackage: 'com.bplus.vtpay',
    iosScheme: 'viettelmoney',
    urlScheme: 'viettelmoney',
    brandColor: '#EE0033',
    shortLabel: 'VTM',
  },
  {
    id: 'shopeepay',
    name: 'ShopeePay',
    bankName: 'Ví ShopeePay',
    category: 'wallet',
    supportsDeeplink: false,
    androidPackage: 'com.beeasy.toppay',
    iosScheme: 'shopeepay',
    urlScheme: 'shopeepay',
    brandColor: '#EE4D2D',
    shortLabel: 'SPP',
  },
  {
    id: 'vnptmoney',
    name: 'VNPT Money',
    bankName: 'VNPT Money',
    category: 'wallet',
    supportsDeeplink: false,
    androidPackage: 'com.vnpt.vnptpay',
    iosScheme: 'vnptmoney',
    urlScheme: 'vnptmoney',
    brandColor: '#0066B3',
    shortLabel: 'VNPT',
  },
  // Banks without VietQR deeplink
  {
    id: 'stb',
    name: 'Sacombank Pay',
    bankName: 'Sacombank',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'com.sacombank.ewallet',
    iosScheme: 'sacombankpay',
    urlScheme: 'sacombankpay',
    brandColor: '#004B87',
    shortLabel: 'STB',
  },
  {
    id: 'msb',
    name: 'MSB mBank',
    bankName: 'MSB',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'vn.com.msb.smartBanking',
    iosScheme: 'msb',
    urlScheme: 'msb',
    brandColor: '#EA580C',
    shortLabel: 'MSB',
  },
  {
    id: 'nab',
    name: 'Nam A Bank Open Banking',
    bankName: 'Nam A Bank',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'ops.namabank.com.vn',
    iosScheme: 'namabank',
    urlScheme: 'namabank',
    brandColor: '#CA8A04',
    shortLabel: 'NAB',
  },
  {
    id: 'bab',
    name: 'BAC A BANK Mobile',
    bankName: 'Bac A Bank',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'com.bacabank.mobile',
    iosScheme: 'bacabank',
    urlScheme: 'bacabank',
    brandColor: '#B45309',
    shortLabel: 'BAB',
  },
  {
    id: 'hsbc',
    name: 'HSBC Vietnam',
    bankName: 'HSBC',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'vn.com.hsbc.hsbcvietnam',
    iosScheme: 'hsbc',
    urlScheme: 'hsbc',
    brandColor: '#DB0011',
    shortLabel: 'HSBC',
  },
  {
    id: 'uob',
    name: 'UOB TMRW',
    bankName: 'UOB Vietnam',
    category: 'bank',
    supportsDeeplink: false,
    autofill: false,
    deeplinkMode: 'custom_open',
    androidPackage: 'com.uob.mighty.vn',
    iosScheme: 'uobtmrw',
    urlScheme: 'uobtmrw',
    brandColor: '#00377B',
    shortLabel: 'UOB',
  },
  {
    id: 'scvn',
    name: 'SC Mobile Vietnam',
    bankName: 'Standard Chartered',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'com.sc.mobilebanking.vn',
    iosScheme: 'scmobile',
    urlScheme: 'scmobile',
    brandColor: '#0473EA',
    shortLabel: 'SC',
  },
  {
    id: 'hlb',
    name: 'HLB Connect Vietnam',
    bankName: 'Hong Leong Bank',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'my.com.hongleong.hlbconnect.vn',
    iosScheme: 'hlbconnect',
    urlScheme: 'hlbconnect',
    brandColor: '#002D72',
    shortLabel: 'HLB',
  },
  {
    id: 'gpbank',
    name: 'GP.DigiPlus',
    bankName: 'GPBank',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'com.gpbank.ebanking',
    iosScheme: 'gpbank',
    urlScheme: 'gpbank',
    brandColor: '#0F766E',
    shortLabel: 'GPB',
  },
  {
    id: 'pgbank',
    name: 'PGBank App',
    bankName: 'PGBank',
    category: 'bank',
    supportsDeeplink: false,
    androidPackage: 'com.pgbank.app',
    iosScheme: 'pgbank',
    urlScheme: 'pgbank',
    brandColor: '#0284C7',
    shortLabel: 'PGB',
  },
];

/** Backwards-compatible alias */
export const BANK_APPS = FALLBACK_BANK_APPS;

export function detectMobilePlatform(userAgent?: string): MobilePlatform {
  const ua =
    userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  return 'desktop';
}

export interface RawVietQrApp {
  appId?: string;
  appName?: string;
  bankName?: string;
  appLogo?: string;
  autofill?: number | boolean;
}

export function getBankDeeplinkMode(app: BankAppOption): DeeplinkMode {
  if (app.deeplinkMode) return app.deeplinkMode;
  if (app.supportsDeeplink === false) return 'custom_open';
  if (app.autofill || AUTOFILL_VIETQR_APP_IDS.has(app.id)) return 'autofill';
  return 'vietqr_open';
}

export function normalizeVietQrApps(rawApps: readonly RawVietQrApp[]): BankAppOption[] {
  const byId = new Map<string, BankAppOption>();

  for (const item of rawApps) {
    const id = item.appId?.trim();
    const name = item.appName?.trim();
    if (!id || !name) continue;
    const isAutofill =
      item.autofill === 1 ||
      item.autofill === true ||
      (item.autofill === undefined && AUTOFILL_VIETQR_APP_IDS.has(id));
    if (!byId.has(id)) {
      byId.set(id, {
        id,
        name,
        bankName: item.bankName?.trim() || undefined,
        logo: item.appLogo?.trim() || undefined,
        category: 'bank',
        supportsDeeplink: true,
        autofill: isAutofill,
        deeplinkMode: isAutofill ? 'autofill' : 'vietqr_open',
      });
    }
  }

  // VietQR Android list includes both `vib` (legacy) and `vib-2`; prefer `vib-2`.
  if (byId.has('vib-2') && byId.has('vib')) {
    byId.delete('vib');
  }

  return Array.from(byId.values()).sort((a, b) => {
    const rankA = POPULAR_RANK.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const rankB = POPULAR_RANK.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
    return a.name.localeCompare(b.name, 'vi');
  });
}

export function mergeWithExtraBankApps(
  vietQrApps: readonly BankAppOption[]
): BankAppOption[] {
  const byId = new Map<string, BankAppOption>();

  for (const app of vietQrApps) {
    const deeplinkMode = getBankDeeplinkMode(app);
    byId.set(app.id, {
      ...app,
      category: app.category ?? 'bank',
      supportsDeeplink: app.supportsDeeplink ?? true,
      autofill: deeplinkMode === 'autofill',
      deeplinkMode,
    });
  }

  for (const extra of EXTRA_NON_DEEPLINK_APPS) {
    if (!byId.has(extra.id)) {
      byId.set(extra.id, {
        ...extra,
        autofill: false,
        deeplinkMode: 'custom_open',
      });
    }
  }

  return Array.from(byId.values()).sort((a, b) => {
    const rankA = POPULAR_RANK.get(a.id) ?? Number.MAX_SAFE_INTEGER;
    const rankB = POPULAR_RANK.get(b.id) ?? Number.MAX_SAFE_INTEGER;
    if (rankA !== rankB) return rankA - rankB;
    return a.name.localeCompare(b.name, 'vi');
  });
}

export function buildFallbackAppLaunchUrl(
  app: BankAppOption,
  platform: MobilePlatform
): string | null {
  if (platform === 'android' && app.androidPackage) {
    const schemePart = app.urlScheme ? `scheme=${app.urlScheme};` : '';
    return `intent://#Intent;${schemePart}package=${app.androidPackage};end`;
  }
  if (platform === 'ios' && (app.iosScheme || app.urlScheme)) {
    return `${app.iosScheme ?? app.urlScheme}://`;
  }
  return null;
}

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

export function filterBankApps(
  apps: readonly BankAppOption[],
  query: string
): BankAppOption[] {
  const q = normalizeSearchText(query);
  if (!q) return [...apps];

  return apps.filter((app) => {
    const haystack = normalizeSearchText(
      `${app.id} ${app.name} ${app.bankName ?? ''}`
    );
    return haystack.includes(q);
  });
}

export function resolveReturnUrl(explicitUrl?: string): string {
  const candidate = explicitUrl?.trim();
  if (candidate && candidate.startsWith('https://')) {
    return candidate;
  }
  if (typeof window !== 'undefined' && window.location?.href?.startsWith('https://')) {
    return window.location.href;
  }
  if (siteConfig.siteUrl && siteConfig.siteUrl.startsWith('https://')) {
    return siteConfig.siteUrl;
  }
  return DEFAULT_RETURN_URL;
}

export const BIN_TO_VIETQR_BANK_CODE: Readonly<Record<string, string>> = {
  '970415': 'icb',
  '970436': 'vcb',
  '970418': 'bidv',
  '970405': 'vba',
  '970448': 'ocb',
  '970422': 'mb',
  '970407': 'tcb',
  '970416': 'acb',
  '970432': 'vpb',
  '970423': 'tpb',
  '970403': 'stb',
  '970437': 'hdb',
  '970454': 'vccb',
  '970429': 'scb',
  '970441': 'vib',
  '970443': 'shb',
  '970431': 'eib',
  '970426': 'msb',
  '546034': 'cake',
  '546035': 'ubank',
  '971005': 'vtlmoney',
  '963388': 'timo',
  '971011': 'vnptmoney',
  '970400': 'sgicb',
  '970409': 'bab',
  '970412': 'pvcb',
  '971133': 'pvdb',
  '971025': 'momo',
  '970414': 'mbv',
  '970419': 'ncb',
  '970424': 'shbvn',
  '970425': 'abb',
  '970427': 'vab',
  '970428': 'nab',
  '970430': 'pgb',
  '970433': 'vietbank',
  '970438': 'bvb',
  '970440': 'seab',
  '970446': 'coopbank',
  '970449': 'lpb',
  '970452': 'klb',
  '668888': 'kbank',
  '970467': 'kebhanahn',
  '168999': 'cubhcm',
  '977777': 'mafc',
  '963326': 'tnex',
  '971101': 'zalopay',
  '971022': 'baokim',
  '970466': 'kebhanahcm',
  '999888': 'vbsp',
  '971032': 'mvas',
  '963669': 'icbc',
  '963686': 'esun',
  '970465': 'bsp',
  '963688': 'bochk',
  '555666': 'bidc',
  '970434': 'ivb',
  '970444': 'cbb',
  '422589': 'cimb',
  '796500': 'dbs',
  '970406': 'vikki',
  '970408': 'gpb',
  '970442': 'hlbvn',
  '458761': 'hsbc',
  '533948': 'citibank',
  '970439': 'pbvn',
  '970410': 'scvn',
  '970458': 'uob',
  '970421': 'vrb',
  '970457': 'wvn',
  '970462': 'kbhn',
  '970463': 'kbhcm',
};

export function resolveVietQrBankCode(binOrCode: string): string {
  const clean = binOrCode.trim().replace(/\s+/g, '');
  return BIN_TO_VIETQR_BANK_CODE[clean] ?? clean.toLowerCase();
}

export function buildBankDeepLink(
  appId: string,
  params: {
    bin: string;
    accountNumber: string;
    amount: number;
    memo: string;
    accountName?: string;
    returnUrl?: string;
  }
): string {
  const { bin, accountNumber, amount, memo, accountName, returnUrl } = params;
  const cleanAccount = accountNumber.trim().replace(/\s+/g, '');
  const bankCode = resolveVietQrBankCode(bin);
  const parts: string[] = [
    `app=${encodeURIComponent(appId.trim())}`,
    `ba=${encodeURIComponent(cleanAccount)}@${encodeURIComponent(bankCode)}`,
  ];
  const roundedAmount = Math.round(amount);
  if (roundedAmount > 0) {
    parts.push(`am=${roundedAmount}`);
  }
  const cleanMemo = sanitizeMemo(memo);
  if (cleanMemo) {
    parts.push(`tn=${encodeURIComponent(cleanMemo)}`);
  }
  const cleanAccountName = accountName ? sanitizeMemo(accountName, 70) : '';
  if (cleanAccountName) {
    parts.push(`bn=${encodeURIComponent(cleanAccountName)}`);
  }
  parts.push(`url=${encodeURIComponent(resolveReturnUrl(returnUrl))}`);
  return `https://dl.vietqr.io/pay?${parts.join('&')}`;
}

export function buildVietQrOpenAppLink(appId: string, returnUrl?: string): string {
  return `https://dl.vietqr.io/pay?app=${encodeURIComponent(appId.trim())}&url=${encodeURIComponent(resolveReturnUrl(returnUrl))}`;
}
