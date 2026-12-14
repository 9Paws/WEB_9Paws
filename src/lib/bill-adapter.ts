import type { BillPublic, MemberShare, PaymentStatus } from '@/types/bill';
import { extractMemo, sanitizeMemo } from '@/lib/vietqr';

export interface BackendPublicParticipant {
  id: string;
  name: string;
  avatarUrl?: string;
  isHost?: boolean;
  amountOwed: number;
  customNote?: string;
  paymentStatus:
    | 'PAID_BY_HOST'
    | 'UNPAID'
    | 'PENDING_CONFIRMATION'
    | 'PENDING'
    | 'PAID_TRANSFER'
    | 'PAID_CASH';
  paidAt?: string;
  vietqrPayload?: string;
}

export interface BackendSplitBillItem {
  id?: string;
  name: string;
  quantity?: number;
  unitPrice?: number;
  totalPrice?: number;
  shares?: Array<{
    participantId: string;
    participantName?: string;
    sharedAmount: number;
  }>;
}

export interface BackendPublicSplitBill {
  title: string;
  tag?: string;
  totalAmount: number;
  splitMethod?: 'EQUAL' | 'BY_ITEM' | 'CUSTOM';
  eventDate?: string;
  locationName?: string;
  locationAddress?: string;
  latitude?: number;
  longitude?: number;
  status?: 'COLLECTING' | 'COMPLETED';
  vietqrBankBin?: string;
  vietqrBankName?: string;
  vietqrAccountNo?: string;
  vietqrAccountName?: string;
  vietqrTransferMessage?: string;
  participants?: BackendPublicParticipant[];
  items?: BackendSplitBillItem[];
}

const BIN_TO_BANK_NAME: Record<string, string> = {
  '970436': 'Vietcombank',
  '970407': 'Techcombank',
  '970422': 'MB Bank',
  '970415': 'VietinBank',
  '970418': 'BIDV',
  '970416': 'ACB',
  '970432': 'VPBank',
  '970423': 'TPBank',
  '970403': 'Sacombank',
  '970441': 'VIB',
  '970437': 'HDBank',
  '970443': 'SHB',
  '970448': 'OCB',
  '970426': 'MSB',
  '970405': 'Agribank',
  '971025': 'MoMo',
};

function formatShortDayMonth(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}`;
}

function hasTransferTemplate(template?: string): boolean {
  if (!template) return false;
  return /\{(tên|ten|name|hóa đơn|hoa don|bill|ngày|ngay|date)\}/i.test(template);
}

function resolveTransferTemplate(
  template: string,
  params: { memberName: string; billTitle: string; eventDate?: string }
): string {
  const shortDate = formatShortDayMonth(params.eventDate);
  const replaced = template
    .replace(/\{(tên|ten|name)\}/gi, params.memberName)
    .replace(/\{(hóa đơn|hoa don|bill)\}/gi, params.billTitle)
    .replace(/\{(ngày|ngay|date)\}/gi, shortDate);

  return replaced
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z0-9 /_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 50);
}

function mapPaymentStatus(status: BackendPublicParticipant['paymentStatus']): PaymentStatus {
  if (status === 'UNPAID') return 'UNPAID';
  if (status === 'PENDING_CONFIRMATION' || status === 'PENDING') return 'PENDING';
  return 'PAID';
}

export function adaptPublicBill(token: string, data: BackendPublicSplitBill): BillPublic {
  const participants = data.participants ?? [];
  const hostParticipant = participants.find((p) => p.isHost);
  const hostName = hostParticipant?.name || data.vietqrAccountName || 'Host';

  const billItems = data.items ?? [];
  const nonHostParticipants = participants.filter((p) => !p.isHost);

  const members: MemberShare[] = nonHostParticipants.map((p) => {
    const amountDue = Math.round(p.amountOwed ?? 0);
    const memberItems: MemberShare['items'] = [];

    for (const item of billItems) {
      const share = item.shares?.find((s) => s.participantId === p.id);
      if (share) {
        memberItems.push({
          name: item.name,
          quantity: item.quantity ?? 1,
          amount: Math.round(share.sharedAmount ?? 0),
        });
      }
    }

    const itemsSum = memberItems.reduce((acc, it) => acc + it.amount, 0);
    const rounding = memberItems.length > 0 ? amountDue - itemsSum : 0;

    const useTemplate = hasTransferTemplate(data.vietqrTransferMessage);
    const memo = useTemplate
      ? resolveTransferTemplate(data.vietqrTransferMessage!, {
          memberName: p.name,
          billTitle: data.title,
          eventDate: data.eventDate,
        })
      : (extractMemo(p.vietqrPayload) ??
        sanitizeMemo(`${data.vietqrTransferMessage ?? ''} ${p.name}`));

    return {
      id: p.id,
      name: p.name,
      avatarUrl: p.avatarUrl,
      customNote: p.customNote,
      amountDue,
      status: mapPaymentStatus(p.paymentStatus),
      paidAt: p.paidAt,
      memo,
      qrPayload: useTemplate ? undefined : p.vietqrPayload,
      items: memberItems,
      allocations: {
        vat: 0,
        serviceCharge: 0,
        voucher: 0,
        rounding,
      },
    };
  });

  const subtotal = Math.round(
    billItems.reduce((acc, item) => acc + (item.totalPrice ?? 0), 0)
  );
  const totalAmount = Math.round(data.totalAmount ?? 0);
  const summaryRounding = billItems.length > 0 ? totalAmount - subtotal : 0;

  return {
    token,
    title: data.title,
    tag: data.tag,
    splitMethod: data.splitMethod,
    createdAt: data.eventDate ?? '',
    locationName: data.locationName,
    locationAddress: data.locationAddress,
    latitude: data.latitude,
    longitude: data.longitude,
    billStatus: data.status,
    hostName,
    totalAmount,
    currency: 'VND',
    bank: {
      bin: data.vietqrBankBin ?? '',
      name:
        data.vietqrBankName ||
        (data.vietqrBankBin ? BIN_TO_BANK_NAME[data.vietqrBankBin] : '') ||
        data.vietqrBankBin ||
        '',
      accountNumber: data.vietqrAccountNo ?? '',
      accountName: data.vietqrAccountName ?? '',
    },
    members,
    items: billItems.map((it) => ({
      id: it.id,
      name: it.name,
      quantity: it.quantity ?? 1,
      unitPrice: Math.round(it.unitPrice ?? 0),
      totalPrice: Math.round(it.totalPrice ?? 0),
    })),
    summary: {
      subtotal,
      vat: 0,
      serviceCharge: 0,
      voucher: 0,
      rounding: summaryRounding,
    },
  };
}
