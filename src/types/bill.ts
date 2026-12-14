export type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID';

export interface BillPublic {
  token: string;
  title: string;
  tag?: string;
  splitMethod?: 'EQUAL' | 'BY_ITEM' | 'CUSTOM';
  createdAt: string; // ISO
  locationName?: string;
  locationAddress?: string;
  latitude?: number;
  longitude?: number;
  billStatus?: 'COLLECTING' | 'COMPLETED';
  hostName: string;
  totalAmount: number; // VND integer
  currency: 'VND';
  bank: { bin: string; name: string; accountNumber: string; accountName: string };
  members: MemberShare[];
  items?: { id?: string; name: string; quantity: number; unitPrice: number; totalPrice: number }[];
  summary: { subtotal: number; vat: number; serviceCharge: number; voucher: number; rounding: number };
}

export interface MemberShare {
  id: string;
  name: string;
  avatarUrl?: string;
  customNote?: string;
  amountDue: number;
  status: PaymentStatus;
  paidAt?: string;
  memo: string; // unique pre-generated transfer memo per member
  qrPayload?: string;
  items: { name: string; quantity: number; amount: number }[];
  allocations: { vat: number; serviceCharge: number; voucher: number; rounding: number };
}

export type BillResult =
  | { ok: true; bill: BillPublic }
  | { ok: false; reason: 'not_found' | 'expired' | 'network' };
