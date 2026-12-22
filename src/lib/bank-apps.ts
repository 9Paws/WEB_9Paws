export interface BankAppOption {
  id: string;
  name: string;
  bankName?: string;
  logo?: string;
}

export type MobilePlatform = 'android' | 'ios' | 'desktop';

export const POPULAR_BANK_APP_IDS: readonly string[] = [
  'vcb',
  'tcb',
  'mb',
  'icb',
  'bidv',
  'acb',
  'vpb',
  'tpb',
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
 * Unsupported IDs such as `stb`, `msb`, and `momo` are intentionally omitted
 * because dl.vietqr.io rejects them with "Không tìm thấy ứng dụng ngân hàng".
 */
export const FALLBACK_BANK_APPS: BankAppOption[] = [
  { id: 'vcb', name: 'VCB Digibank', bankName: 'Vietcombank', logo: cdnLogo('vcb') },
  { id: 'tcb', name: 'Techcombank Mobile', bankName: 'Techcombank', logo: cdnLogo('tcb') },
  { id: 'mb', name: 'MB Bank', bankName: 'MB Bank', logo: cdnLogo('mb') },
  { id: 'icb', name: 'VietinBank iPay', bankName: 'VietinBank', logo: cdnLogo('icb') },
  { id: 'bidv', name: 'BIDV SmartBanking', bankName: 'BIDV', logo: cdnLogo('bidv') },
  { id: 'acb', name: 'ACB ONE', bankName: 'ACB', logo: cdnLogo('acb') },
  { id: 'vpb', name: 'VPBank NEO', bankName: 'VPBank', logo: cdnLogo('vpb') },
  { id: 'tpb', name: 'TPBank Mobile', bankName: 'TPBank', logo: cdnLogo('tpb') },
  { id: 'vib-2', name: 'MyVIB', bankName: 'VIB', logo: cdnLogo('vib-2') },
  { id: 'hdb', name: 'HDBank', bankName: 'HDBank', logo: cdnLogo('hdb') },
  { id: 'shb', name: 'SHB SAHA', bankName: 'SHB', logo: cdnLogo('shb') },
  { id: 'ocb', name: 'OCB OMNI', bankName: 'OCB', logo: cdnLogo('ocb') },
  { id: 'vba', name: 'Agribank Plus', bankName: 'Agribank', logo: cdnLogo('vba') },
  { id: 'lpb', name: 'LPBank', bankName: 'LPBank', logo: cdnLogo('lpb') },
  { id: 'cake', name: 'CAKE - Ngân hàng số', bankName: 'CAKE by VPBank', logo: cdnLogo('cake') },
  { id: 'timo', name: 'Timo by BVBank', bankName: 'Timo', logo: cdnLogo('timo') },
  { id: 'seab', name: 'SeAMobile', bankName: 'SeABank', logo: cdnLogo('seab') },
  { id: 'scb', name: 'SCB Mobile Banking', bankName: 'SCB', logo: cdnLogo('scb') },
  { id: 'shbvn', name: 'Shinhan SOL Việt Nam', bankName: 'Shinhan Bank', logo: cdnLogo('shbvn') },
  { id: 'abb', name: 'ABBank', bankName: 'ABBank', logo: cdnLogo('abb') },
  { id: 'eib', name: 'Eximbank EDigi', bankName: 'Eximbank', logo: cdnLogo('eib') },
  { id: 'pvcb', name: 'PVConnect', bankName: 'PVcomBank', logo: cdnLogo('pvcb') },
  { id: 'wvn', name: 'Woori WON Vietnam', bankName: 'Woori Bank', logo: cdnLogo('wvn') },
  { id: 'klb', name: 'KienlongBank Plus', bankName: 'KienlongBank', logo: cdnLogo('klb') },
  { id: 'bvb', name: 'BAOVIET Smart', bankName: 'BaoViet Bank', logo: cdnLogo('bvb') },
  { id: 'vab', name: 'Vietbank Digital Plus', bankName: 'Vietbank', logo: cdnLogo('vab') },
  { id: 'ncb', name: 'NCB iziMobile', bankName: 'NCB', logo: cdnLogo('ncb') },
  { id: 'acb-biz', name: 'ACB ONE Biz', bankName: 'ACB', logo: cdnLogo('acb-biz') },
  { id: 'mbv', name: 'MBV Bank', bankName: 'MBV Bank', logo: 'https://cdn.vietqr.io/bank-app-icon/oceanbank-android.webp' },
  { id: 'pbvn', name: 'PB engage VN', bankName: 'Public Bank Vietnam', logo: cdnLogo('pbvn') },
  { id: 'sgicb', name: 'SAIGONBANK Smart Banking', bankName: 'SAIGONBANK', logo: cdnLogo('sgicb') },
  { id: 'cimb', name: 'Octo by CIMB Vietnam', bankName: 'CIMB Vietnam', logo: cdnLogo('cimb') },
  { id: 'coopbank', name: 'Co-opBank Mobile Banking', bankName: 'Co-opBank', logo: cdnLogo('coopbank') },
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
}

export function normalizeVietQrApps(rawApps: readonly RawVietQrApp[]): BankAppOption[] {
  const byId = new Map<string, BankAppOption>();

  for (const item of rawApps) {
    const id = item.appId?.trim();
    const name = item.appName?.trim();
    if (!id || !name) continue;
    if (!byId.has(id)) {
      byId.set(id, {
        id,
        name,
        bankName: item.bankName?.trim() || undefined,
        logo: item.appLogo?.trim() || undefined,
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

export function buildBankDeepLink(
  appId: string,
  params: {
    bin: string;
    accountNumber: string;
    amount: number;
    memo: string;
    accountName?: string;
  }
): string {
  const { bin, accountNumber, amount, memo, accountName } = params;
  const search = new URLSearchParams({
    app: appId,
    ba: `${accountNumber}@${bin}`,
    am: String(Math.round(amount)),
    tn: memo,
  });
  if (accountName?.trim()) {
    search.set('bn', accountName.trim());
  }
  return `https://dl.vietqr.io/pay?${search.toString()}`;
}
