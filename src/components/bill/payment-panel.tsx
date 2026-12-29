'use client';

import * as React from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useCopy } from '@/hooks/use-copy';
import { slugify } from '@/lib/bill-logic';
import { formatAccountNumber, formatTime, formatVnd } from '@/lib/format';
import { buildVietQrImageUrl, getMemberQrPayload } from '@/lib/vietqr';
import { renderVietQrPngDataUrl } from '@/lib/vietqr-image';
import { siteConfig } from '@/site.config';
import { BankPickerDialog } from '@/components/bill/bank-picker-dialog';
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
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    if (!copyValue || !copyLabel) return;
    await copy(copyValue, copyLabel);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-border/60 last:border-b-0">
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-muted">{label}</p>
        <p
          className={`mt-0.5 text-sm font-bold text-foreground break-all ${
            mono ? 'font-mono tracking-tight' : ''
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
          onClick={() => void handleCopy()}
          className={`shrink-0 h-8 rounded-xl px-3 text-xs transition-all ${
            copied
              ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
              : 'hover:border-primary-300 hover:bg-primary-50/70'
          }`}
        >
          {copied ? 'Đã chép ✓' : 'Sao chép'}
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
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [vietQrDownload, setVietQrDownload] = React.useState<{
    url: string;
    dataUrl: string;
  } | null>(null);
  const [bankPickerOpen, setBankPickerOpen] = React.useState(false);

  const compact2Url = React.useMemo(() => {
    if (!member || member.amountDue <= 0 || status === 'PAID') return null;
    if (!bill.bank.bin.trim() || !bill.bank.accountNumber.trim()) return null;
    return buildVietQrImageUrl({
      bin: bill.bank.bin,
      accountNumber: bill.bank.accountNumber,
      amount: member.amountDue,
      memo: member.memo,
      accountName: bill.bank.accountName,
      template: 'compact2',
    });
  }, [bill.bank.accountName, bill.bank.accountNumber, bill.bank.bin, member, status]);

  React.useEffect(() => {
    if (!compact2Url) return;
    let active = true;
    void renderVietQrPngDataUrl(compact2Url)
      .then((dataUrl) => {
        if (active) {
          setVietQrDownload({ url: compact2Url, dataUrl });
        }
      })
      .catch(() => {
        // Fallback to local QR dataUrl if img.vietqr.io is unreachable
      });
    return () => {
      active = false;
    };
  }, [compact2Url]);

  if (!member || !status) {
    return (
      <Card className="animate-fade-up p-6 text-center border-primary-100/90 bg-white/95 shadow-sm">
        <div className="animate-float mx-auto mb-3.5 flex h-18 w-18 items-center justify-center rounded-full bg-gradient-to-tr from-orange-100 via-rose-100 to-amber-100 ring-4 ring-primary-50">
          <Image
            src={siteConfig.logo}
            alt={siteConfig.name}
            width={52}
            height={52}
            className="h-13 w-13 rounded-full object-cover"
          />
        </div>
        <p className="text-base font-extrabold text-foreground">
          Chọn tên của bạn để xem mã thanh toán
        </p>
        <p className="mt-1.5 text-xs text-muted leading-relaxed">
          Mã VietQR và nội dung chuyển khoản sẽ tự động điền sẵn cho bạn.
        </p>
      </Card>
    );
  }

  if (member.amountDue === 0) {
    return (
      <Card className="animate-pop p-6 text-center border-emerald-200 bg-gradient-to-br from-emerald-50/80 to-teal-50/60">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl">
          🎉
        </div>
        <p className="text-base font-extrabold text-emerald-950">
          Bạn không cần thanh toán khoản nào
        </p>
        <p className="mt-1 text-xs text-emerald-700">Phần của bạn trong hóa đơn này là 0 ₫.</p>
      </Card>
    );
  }

  if (status === 'PAID') {
    const time = formatTime(member.paidAt);
    return (
      <Card className="animate-pop p-6 text-center border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 shadow-sm">
        <div
          aria-hidden="true"
          className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-teal-500 text-2xl font-bold text-white shadow-md shadow-emerald-200 animate-pop"
        >
          ✓
        </div>
        <p className="text-lg font-extrabold text-emerald-950">
          {time ? `Đã thanh toán lúc ${time}` : 'Đã thanh toán'}
        </p>
        <p className="mt-1 text-base font-extrabold text-emerald-700 tabular-nums">
          {formatVnd(member.amountDue)}
        </p>
      </Card>
    );
  }

  const qrPayload = getMemberQrPayload(bill, member);
  const resolvedVietQrDataUrl =
    compact2Url && vietQrDownload?.url === compact2Url
      ? vietQrDownload.dataUrl
      : null;
  const downloadDataUrl = resolvedVietQrDataUrl ?? qrDataUrl;

  const handleSaveQr = () => {
    if (!downloadDataUrl) return;
    const link = document.createElement('a');
    link.href = downloadDataUrl;
    link.download = `vietqr-9paws-${slugify(member.name)}-${Math.round(member.amountDue)}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isEWallet =
    ['971025', '971101', '971005', '971011'].includes(bill.bank.bin) ||
    /momo|zalopay|viettel|vnpt|shopee/i.test(bill.bank.name);

  return (
    <Card className="animate-fade-up overflow-hidden border-primary-100/90 bg-white/95 shadow-md shadow-orange-100/50">
      {/* Vibrant Gradient Header Strip */}
      <div className="bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 px-5 py-4 text-white animate-gradient-x">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-white/90">Số tiền cần trả</span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-sm ${
              status === 'PENDING'
                ? 'bg-amber-300/25 text-white border border-white/30'
                : 'bg-white/20 text-white border border-white/25'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            {status === 'PENDING' ? 'Chờ xác nhận' : 'Chưa thanh toán'}
          </span>
        </div>
        <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">
          {formatVnd(member.amountDue)}
        </p>
      </div>

      <div className="p-5 space-y-4">
        {status === 'PENDING' && (
          <div className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/70 p-3.5 text-amber-950">
            <p className="text-sm font-extrabold">⏳ Chờ chủ bill xác nhận</p>
            <p className="mt-0.5 text-xs text-amber-800 leading-relaxed">
              Chủ bill sẽ nhận được thông báo để kiểm tra tài khoản và xác nhận đã nhận tiền.
            </p>
          </div>
        )}

        <div className="md:grid md:grid-cols-[230px_1fr] md:gap-6 lg:block">
          {/* Premium QR Frame */}
          <div className="flex flex-col items-center">
            <div id="payment-qr" className="scroll-mt-4 flex justify-center w-full">
              <div className="relative rounded-3xl bg-gradient-to-br from-orange-400/25 via-rose-400/20 to-amber-400/25 p-[2px] shadow-sm">
                <div className="relative overflow-hidden rounded-[22px] bg-white p-3">
                  {/* Corner Scanner Brackets */}
                  <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 rounded-tl-lg border-t-2 border-l-2 border-orange-500/80" />
                  <span aria-hidden="true" className="pointer-events-none absolute top-2.5 right-2.5 h-4 w-4 rounded-tr-lg border-t-2 border-r-2 border-rose-500/80" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-4 w-4 rounded-bl-lg border-b-2 border-l-2 border-amber-500/80" />
                  <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-4 w-4 rounded-br-lg border-b-2 border-r-2 border-orange-500/80" />

                  {/* Subtle animated scan line */}
                  <span
                    aria-hidden="true"
                    className="animate-scan-line pointer-events-none absolute inset-x-4 z-10 h-0.5 rounded-full bg-gradient-to-r from-transparent via-orange-500/60 to-transparent"
                  />

                  <div className={status === 'PENDING' ? 'w-44 lg:w-48' : 'w-full flex justify-center'}>
                    <QrCode
                      payload={qrPayload}
                      alt={`Mã VietQR thanh toán cho ${member.name}`}
                      onReady={setQrDataUrl}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary-50/80 px-3 py-1 text-[11px] font-semibold text-primary-700">
              <span>⚡ VietQR NAPAS 24/7</span>
            </div>
            <p className="hidden lg:block mt-1.5 text-center text-xs text-muted">
              Quét mã bằng app ngân hàng / ví điện tử trên điện thoại
            </p>
          </div>

          {/* Bank Details */}
          <div className="mt-4 md:mt-0 lg:mt-4 rounded-2xl border border-border/70 bg-primary-50/20 px-3.5 py-1">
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
          {/* Mobile-only: strictly hidden on tablet & desktop (>= 768px) */}
          <div className="md:hidden">
            <Button
              variant="secondary"
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:from-violet-700 hover:to-indigo-700 shadow-sm shadow-indigo-200/70"
              onClick={() => setBankPickerOpen(true)}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="14" height="20" x="5" y="2" rx="2" ry="2" />
                <path d="M12 18h.01" />
              </svg>
              <span>Mở app ngân hàng / ví thanh toán</span>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            <Button
              variant="outline"
              className="w-full h-11 rounded-2xl border-primary-200/90 hover:bg-primary-50/70"
              onClick={handleSaveQr}
              disabled={!downloadDataUrl}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" x2="12" y1="15" y2="3" />
              </svg>
              <span>Lưu mã QR</span>
            </Button>

            {status === 'PENDING' ? (
              <Button className="w-full h-12 rounded-2xl" disabled>
                Chờ chủ bill xác nhận
              </Button>
            ) : (
              <Button
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-orange-500 via-rose-500 to-orange-500 bg-[length:200%_auto] hover:bg-right animate-pulse-glow active:scale-[0.98] transition-all"
                onClick={onOpenConfirm}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span>Tôi đã chuyển khoản</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <BankPickerDialog
        open={bankPickerOpen}
        onClose={() => setBankPickerOpen(false)}
        bank={bill.bank}
        amount={member.amountDue}
        memo={member.memo}
        canSaveQr={Boolean(downloadDataUrl)}
        onSaveQr={handleSaveQr}
      />
    </Card>
  );
}
