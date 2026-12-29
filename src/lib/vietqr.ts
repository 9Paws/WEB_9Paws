import type { BillPublic, MemberShare } from '@/types/bill';

export function crc16ccitt(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

export function tlv(id: string, value: string): string {
  const len = value.length.toString().padStart(2, '0');
  return `${id}${len}${value}`;
}

export function parseTlv(payload: string): Map<string, string> {
  const map = new Map<string, string>();
  let idx = 0;
  while (idx + 4 <= payload.length) {
    const id = payload.slice(idx, idx + 2);
    const lenStr = payload.slice(idx + 2, idx + 4);
    const len = Number.parseInt(lenStr, 10);
    if (Number.isNaN(len) || len < 0 || idx + 4 + len > payload.length) {
      break;
    }
    const val = payload.slice(idx + 4, idx + 4 + len);
    map.set(id, val);
    idx += 4 + len;
  }
  return map;
}

export function sanitizeMemo(input: string, maxLength = 95): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength)
    .trim();
}

export function buildVietQrPayload(params: {
  bin: string;
  accountNumber: string;
  amount: number;
  memo: string;
}): string {
  const { bin, accountNumber, amount, memo } = params;
  const merchantAccount =
    tlv('00', 'A000000727') +
    tlv('01', tlv('00', bin) + tlv('01', accountNumber)) +
    tlv('02', 'QRIBFTTA');

  const parts = [
    tlv('00', '01'),
    tlv('01', '12'),
    tlv('38', merchantAccount),
    tlv('53', '704'),
  ];

  const roundedAmount = Math.round(amount);
  if (roundedAmount > 0) {
    parts.push(tlv('54', String(roundedAmount)));
  }

  parts.push(tlv('58', 'VN'));

  const cleanMemo = sanitizeMemo(memo);
  if (cleanMemo) {
    parts.push(tlv('62', tlv('08', cleanMemo)));
  }

  const bodyWithCrcTag = `${parts.join('')}6304`;
  return `${bodyWithCrcTag}${crc16ccitt(bodyWithCrcTag)}`;
}

export function extractMemo(payload?: string): string | undefined {
  if (!payload) return undefined;
  const top = parseTlv(payload);
  const tag62 = top.get('62');
  if (!tag62) return undefined;
  const sub = parseTlv(tag62);
  return sub.get('08');
}

export function isValidCrc(payload?: string): boolean {
  if (!payload || payload.length < 8) return false;
  const tag63Pos = payload.length - 8;
  if (payload.slice(tag63Pos, tag63Pos + 4) !== '6304') {
    return false;
  }
  const provided = payload.slice(tag63Pos + 4).toUpperCase();
  const computed = crc16ccitt(payload.slice(0, tag63Pos + 4));
  return provided === computed;
}

export function getMemberQrPayload(bill: BillPublic, member: MemberShare): string {
  const expectedMemo = sanitizeMemo(member.memo);
  if (member.qrPayload && isValidCrc(member.qrPayload)) {
    const payloadMemo = extractMemo(member.qrPayload);
    if (!expectedMemo || (payloadMemo && sanitizeMemo(payloadMemo) === expectedMemo)) {
      return member.qrPayload;
    }
  }
  return buildVietQrPayload({
    bin: bill.bank.bin,
    accountNumber: bill.bank.accountNumber,
    amount: member.amountDue,
    memo: member.memo,
  });
}

export interface VietQrImageParams {
  bin: string;
  accountNumber: string;
  amount?: number;
  memo?: string;
  accountName?: string;
  template?: 'compact2' | 'compact' | 'qr_only';
}

export function buildVietQrImageUrl(params: VietQrImageParams): string {
  const template = params.template ?? 'compact2';
  const cleanBin = params.bin.trim().replace(/\s+/g, '');
  const cleanAccount = params.accountNumber.trim().replace(/\s+/g, '');
  const base = `https://img.vietqr.io/image/${encodeURIComponent(cleanBin)}-${encodeURIComponent(cleanAccount)}-${template}.png`;
  const queryParts: string[] = [];

  const roundedAmount = params.amount ? Math.round(params.amount) : 0;
  if (roundedAmount > 0) {
    queryParts.push(`amount=${roundedAmount}`);
  }
  const cleanMemo = params.memo ? sanitizeMemo(params.memo) : '';
  if (cleanMemo) {
    queryParts.push(`addInfo=${encodeURIComponent(cleanMemo)}`);
  }
  const cleanName = params.accountName ? sanitizeMemo(params.accountName, 70) : '';
  if (cleanName) {
    queryParts.push(`accountName=${encodeURIComponent(cleanName)}`);
  }

  return queryParts.length > 0 ? `${base}?${queryParts.join('&')}` : base;
}
