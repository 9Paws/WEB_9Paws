'use client';

import * as React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { useCopy } from '@/hooks/use-copy';
import { BANK_APPS, buildBankDeepLink } from '@/lib/bank-apps';
import { slugify } from '@/lib/bill-logic';
import { formatAccountNumber, formatTime, formatVnd } from '@/lib/format';
import { getMemberQrPayload } from '@/lib/vietqr';
import { siteConfig } from '@/site.config';
import { QrCode } from '@/components/bill/qr-code';
import type { BillPublic, MemberShare, PaymentStatus } from '@/types/bill';

function BankInfoRow({
  label,
  value,
  copyValue,
  copyLabel,
  mono,
}: {
  label: string;
  value: string;
  copyValue?: string;
  copyLabel?: string;
  mono?: boolean;
}) {
  const copy = useCopy();

  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-border/70 last:border-b-0">
      <div className="min-w-0">
        <p className="text-xs text-muted">{label}</p>
        <p
          className={`text-sm font-semibold text-foreground break-all ${
            mono ? 'font-mono' : ''
          }`}
        >
          {value}
        </p>
      </div>
      {copyValue && copyLabel && (
        <Button
          variant="outline"
          size="sm"
          aria-label={`Sao chép ${copyLabel}`}
          onClick={() => void copy(copyValue, copyLabel)}
          className="shrink-0"
        >
          Sao chép
        </Button>
      )}
    </div>
  );
}

export function PaymentPanel({
  bill,
  member,
  status,
  onOpenConfirm,
}: {
  bill: BillPublic;
  member: MemberShare | undefined;
  status: PaymentStatus | null;
  onOpenConfirm: () => void;
}) {
  const copy = useCopy();
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [bankPickerOpen, setBankPickerOpen] = React.useState(false);

  if (!member || !status) {
    return (
      <Card className="p-6 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary-50">
          <Image
            src={siteConfig.logo}
            alt={siteConfig.name}
            width={48}
            height={48}
            className="h-12 w-12 rounded-full object-cover"
          />
        </div>
        <p className="font-bold text-foreground">Chọn tên của bạn để xem mã thanh toán</p>
        <p className="mt-1 text-xs text-muted">
          Mã VietQR và nội dung chuyển khoản sẽ tự động điền sẵn cho bạn.
        </p>
      </Card>
    );
  }

  if (member.amountDue === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-base font-bold text-foreground">
          Bạn không cần thanh toán khoản nào 🎉
        </p>
        <p className="mt-1 text-xs text-muted">Phần của bạn trong hóa đơn này là 0 ₫.</p>
      </Card>
    );
  }

  if (status === 'PAID') {
    const time = formatTime(member.paidAt);
    return (
      <Card className="p-6 text-center border-emerald-200 bg-emerald-50/50">
        <div
          aria-hidden="true"
          className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-2xl font-bold text-white animate-pop"
        >
          ✓
        </div>
        <p className="text-lg font-extrabold text-emerald-950">
          {time ? `Đã thanh toán lúc ${time}` : 'Đã thanh toán'}
        </p>
        <p className="mt-1 text-sm font-semibold text-emerald-800 tabular-nums">
          {formatVnd(member.amountDue)}
        </p>
      </Card>
    );
  }

  const qrPayload = getMemberQrPayload(bill, member);

  const handleSaveQr = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `9paws-${slugify(member.name)}-${Math.round(member.amountDue)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyBillLink = () => {
    if (typeof window === 'undefined') return;
    void copy(window.location.href, 'link bill');
  };

  const isEWallet =
    bill.bank.bin === '971025' ||
    /momo|zalopay|viettel|vnpt|shopee/i.test(bill.bank.name);

  return (
    <Card className="p-5 space-y-4 shadow-sm border-primary-100/80">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs font-medium text-muted">Số tiền cần trả</span>
        <span className="text-2xl font-extrabold text-primary-600 tabular-nums">
          {formatVnd(member.amountDue)}
        </span>
      </div>

      {status === 'PENDING' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
          <p className="text-sm font-bold">Chờ chủ bill xác nhận</p>
          <p className="mt-0.5 text-xs text-amber-800">
            Chủ bill sẽ nhận được thông báo để kiểm tra tài khoản và xác nhận đã nhận tiền.
          </p>
        </div>
      )}

      <div className="md:grid md:grid-cols-[220px_1fr] md:gap-6 lg:block">
        <div className="flex flex-col items-center">
          <div id="payment-qr" className="scroll-mt-4 flex justify-center w-full">
            <div className={status === 'PENDING' ? 'w-44 lg:w-48' : 'w-full flex justify-center'}>
              <QrCode
                payload={qrPayload}
                alt={`Mã VietQR thanh toán cho ${member.name}`}
                onReady={setQrDataUrl}
              />
            </div>
          </div>
          <p className="hidden lg:block mt-2.5 text-center text-xs text-muted">
            Quét mã bằng app ngân hàng / ví điện tử trên điện thoại
          </p>
        </div>

        <div className="mt-4 md:mt-0 lg:mt-4">
          <BankInfoRow
            label={isEWallet ? 'Ví điện tử' : 'Ngân hàng'}
            value={bill.bank.name}
          />
          <BankInfoRow
            label={isEWallet ? 'Số tài khoản / SĐT' : 'Số tài khoản'}
            value={formatAccountNumber(bill.bank.accountNumber)}
            copyValue={bill.bank.accountNumber}
            copyLabel={isEWallet ? 'số tài khoản ví' : 'số tài khoản'}
            mono
          />
          <BankInfoRow label="Chủ tài khoản" value={bill.bank.accountName} />
          <BankInfoRow
            label="Số tiền"
            value={formatVnd(member.amountDue)}
            copyValue={String(Math.round(member.amountDue))}
            copyLabel="số tiền"
          />
          <BankInfoRow
            label="Nội dung CK"
            value={member.memo}
            copyValue={member.memo}
            copyLabel="nội dung chuyển khoản"
            mono
          />
        </div>
      </div>

      <div className="space-y-2.5 pt-1">
        <Button
          variant="secondary"
          className="w-full"
          onClick={() => setBankPickerOpen(true)}
        >
          Mở app thanh toán
        </Button>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          <Button
            variant="outline"
            className="w-full"
            onClick={handleSaveQr}
            disabled={!qrDataUrl}
          >
            Lưu mã QR
          </Button>

          {status === 'PENDING' ? (
            <Button className="w-full" disabled>
              Chờ chủ bill xác nhận
            </Button>
          ) : (
            <Button className="w-full" onClick={onOpenConfirm}>
              Tôi đã chuyển khoản
            </Button>
          )}
        </div>

        <Button
          variant="ghost"
          size="sm"
          className="hidden lg:inline-flex w-full"
          onClick={handleCopyBillLink}
        >
          Sao chép link bill
        </Button>
      </div>

      <Dialog
        open={bankPickerOpen}
        onClose={() => setBankPickerOpen(false)}
        title="Chọn ứng dụng thanh toán"
      >
        <div className="grid grid-cols-2 gap-2.5">
          {BANK_APPS.map((app) => (
            <a
              key={app.id}
              href={buildBankDeepLink(app.id, {
                bin: bill.bank.bin,
                accountNumber: bill.bank.accountNumber,
                amount: member.amountDue,
                memo: member.memo,
              })}
              onClick={() => setBankPickerOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-xl border border-border bg-white px-3 py-2.5 text-sm font-semibold text-foreground hover:border-primary-300 hover:bg-primary-50/60"
            >
              {app.name}
            </a>
          ))}
        </div>
      </Dialog>
    </Card>
  );
}
