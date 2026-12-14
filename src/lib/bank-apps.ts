export interface BankAppOption {
  id: string;
  name: string;
}

export const BANK_APPS: BankAppOption[] = [
  { id: 'vcb', name: 'Vietcombank' },
  { id: 'tcb', name: 'Techcombank' },
  { id: 'mb', name: 'MB Bank' },
  { id: 'icb', name: 'VietinBank' },
  { id: 'bidv', name: 'BIDV' },
  { id: 'acb', name: 'ACB' },
  { id: 'vpb', name: 'VPBank' },
  { id: 'tpb', name: 'TPBank' },
  { id: 'stb', name: 'Sacombank' },
  { id: 'vib', name: 'VIB' },
  { id: 'hdb', name: 'HDBank' },
  { id: 'shb', name: 'SHB' },
  { id: 'ocb', name: 'OCB' },
  { id: 'msb', name: 'MSB' },
  { id: 'vba', name: 'Agribank' },
  { id: 'momo', name: 'MoMo' },
];

export function buildBankDeepLink(
  appId: string,
  params: { bin: string; accountNumber: string; amount: number; memo: string }
): string {
  const { bin, accountNumber, amount, memo } = params;
  return `https://dl.vietqr.io/pay?app=${encodeURIComponent(appId)}&ba=${encodeURIComponent(
    `${accountNumber}@${bin}`
  )}&am=${Math.round(amount)}&tn=${encodeURIComponent(memo)}`;
}
