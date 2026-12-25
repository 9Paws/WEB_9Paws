'use client';

import * as React from 'react';
import { Card } from '@/components/ui/card';
import { useMediaQuery } from '@/hooks/use-media-query';
import { buildBreakdownLines } from '@/lib/bill-logic';
import { cn } from '@/lib/cn';
import { formatSignedVnd, formatVnd } from '@/lib/format';
import type { MemberShare } from '@/types/bill';

export function DebtBreakdown({ member }: { member: MemberShare }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [userExpanded, setUserExpanded] = React.useState<boolean | null>(null);
  const expanded = userExpanded ?? isDesktop;
  const panelId = React.useId();

  const { items, subtotal, extras, total } = buildBreakdownLines(member);
  const visibleExtras = extras.filter((e) => e.visible);

  return (
    <Card className="animate-fade-up stagger-2 p-5 border-primary-100/90 bg-white/95 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-muted">Bạn cần trả</p>
          <p className="mt-0.5 text-2xl font-extrabold bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent tabular-nums">
            {formatVnd(member.amountDue)}
          </p>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setUserExpanded((prev) => !(prev ?? isDesktop))}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-primary-200/80 bg-primary-50/40 px-3 py-2 text-xs font-bold text-primary-700 transition-colors hover:bg-primary-100/60 cursor-pointer"
        >
          <span>{expanded ? 'Thu gọn chi tiết' : 'Xem chi tiết'}</span>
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
            className={cn('transition-transform duration-200', expanded && 'rotate-180')}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
      </div>

      {expanded && (
        <div id={panelId} className="mt-4 border-t border-border/70 pt-4 space-y-2.5 text-sm">
          {items.length > 0 ? (
            <>
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={`${item.name}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-xl bg-primary-50/35 px-3 py-2"
                  >
                    <span className="font-medium text-foreground">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-bold text-foreground tabular-nums">
                      {formatVnd(item.amount)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-dashed border-border pt-2.5 text-muted">
                <span>Tạm tính</span>
                <span className="tabular-nums font-medium">{formatVnd(subtotal)}</span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-3 text-muted">
              <span>Phần chia của bạn</span>
              <span className="tabular-nums font-medium">{formatVnd(total)}</span>
            </div>
          )}

          {visibleExtras.map((extra) => (
            <div
              key={extra.key}
              className={cn(
                'flex items-center justify-between gap-3',
                extra.key === 'voucher' ? 'text-emerald-600 font-semibold' : 'text-muted'
              )}
            >
              <span>{extra.label}</span>
              <span className="tabular-nums">
                {extra.key === 'voucher' || extra.amount < 0
                  ? formatSignedVnd(extra.amount)
                  : formatVnd(extra.amount)}
              </span>
            </div>
          ))}

          {member.customNote && (
            <p className="rounded-xl bg-amber-50/80 border border-amber-200/70 px-3 py-2 text-xs font-medium text-amber-900">
              📝 Ghi chú: {member.customNote}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5 font-extrabold text-foreground">
            <span>Tổng cộng</span>
            <span className="text-base text-primary-600 tabular-nums">{formatVnd(total)}</span>
          </div>
        </div>
      )}
    </Card>
  );
}
