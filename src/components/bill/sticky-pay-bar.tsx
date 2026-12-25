'use client';

import { Button } from '@/components/ui/button';
import { formatTime, formatVnd } from '@/lib/format';
import type { MemberShare, PaymentStatus } from '@/types/bill';

export function StickyPayBar({
  member,
  status,
}: {
  member: MemberShare | undefined;
  status: PaymentStatus | null;
}) {
  if (!member || member.amountDue <= 0 || !status) {
    return null;
  }

  const handleScrollToQr = () => {
    const el = document.getElementById('payment-qr') ?? document.getElementById('payment');
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <div className="lg:hidden fixed inset-x-0 bottom-0 z-40 border-t border-primary-100 bg-white/90 backdrop-blur-xl px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(240,90,34,0.10)]">
      <div className="mx-auto flex max-w-[640px] items-center justify-between gap-3">
        {status === 'UNPAID' && (
          <>
            <div>
              <p className="text-[11px] font-semibold text-muted">Số tiền cần trả</p>
              <p className="text-lg font-extrabold bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent tabular-nums">
                {formatVnd(member.amountDue)}
              </p>
            </div>
            <Button
              onClick={handleScrollToQr}
              className="shrink-0 rounded-2xl bg-gradient-to-r from-orange-500 to-rose-500 shadow-sm shadow-orange-200"
            >
              Thanh toán
            </Button>
          </>
        )}

        {status === 'PENDING' && (
          <div className="flex w-full items-center justify-between gap-3 py-1">
            <span className="text-sm font-bold text-amber-800">⏳ Chờ Host xác nhận</span>
            <span className="text-sm font-extrabold text-foreground tabular-nums">
              {formatVnd(member.amountDue)}
            </span>
          </div>
        )}

        {status === 'PAID' && (
          <div className="flex w-full items-center justify-center gap-2 py-1 text-emerald-700 font-bold text-sm">
            <span aria-hidden="true">✓</span>
            <span>
              {member.paidAt
                ? `Đã thanh toán lúc ${formatTime(member.paidAt)}`
                : 'Đã thanh toán'}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
