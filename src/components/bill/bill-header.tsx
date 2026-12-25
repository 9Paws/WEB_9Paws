import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatDate, formatVnd } from '@/lib/format';
import type { BillPublic } from '@/types/bill';

const SPLIT_METHOD_LABELS: Record<NonNullable<BillPublic['splitMethod']>, string> = {
  EQUAL: 'Chia đều',
  BY_ITEM: 'Chia theo món',
  CUSTOM: 'Tùy chỉnh',
};

export function BillHeader({ bill }: { bill: BillPublic }) {
  const formattedDate = formatDate(bill.createdAt);
  const splitMethodLabel = bill.splitMethod ? SPLIT_METHOD_LABELS[bill.splitMethod] : null;
  const hasCoordinates =
    typeof bill.latitude === 'number' &&
    typeof bill.longitude === 'number' &&
    Number.isFinite(bill.latitude) &&
    Number.isFinite(bill.longitude);
  const mapsUrl = hasCoordinates
    ? `https://www.google.com/maps/search/?api=1&query=${bill.latitude},${bill.longitude}`
    : bill.locationAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(bill.locationAddress)}`
      : null;

  return (
    <Card className="animate-fade-up overflow-hidden border-primary-100/90 bg-white/95 shadow-sm">
      <div className="h-1.5 w-full bg-gradient-to-r from-orange-500 via-rose-500 to-amber-400 animate-gradient-x" />

      <div className="p-5 bg-gradient-to-br from-white via-white to-primary-50/40">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {bill.tag && <Badge tone="primary">{bill.tag}</Badge>}
              {splitMethodLabel && <Badge tone="neutral">{splitMethodLabel}</Badge>}
            </div>
            <h1 className="mt-2 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
              {bill.title}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium text-muted sm:text-sm">
              {formattedDate && <span>📅 {formattedDate}</span>}
              <span>👑 Host: {bill.hostName}</span>
              <span>👥 {bill.members.length} thành viên</span>
            </div>
          </div>
        </div>

        {(bill.locationName || bill.locationAddress) && (
          <div className="mt-3.5 rounded-2xl border border-primary-100/80 bg-gradient-to-r from-primary-50/60 to-rose-50/35 px-3.5 py-2.5 text-xs">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                {bill.locationName && (
                  <p className="font-bold text-foreground">📍 {bill.locationName}</p>
                )}
                {bill.locationAddress && (
                  <p className="mt-0.5 text-muted break-words">{bill.locationAddress}</p>
                )}
              </div>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 rounded-xl bg-white border border-primary-200 px-3 py-1.5 text-xs font-bold text-primary-600 shadow-2xs transition-colors hover:bg-primary-50"
                >
                  Xem bản đồ
                </a>
              )}
            </div>
          </div>
        )}

        <div className="mt-4 flex items-center justify-between gap-2 rounded-2xl bg-gradient-to-r from-orange-50/80 via-rose-50/60 to-amber-50/70 border border-primary-100/70 px-4 py-3">
          <span className="text-xs font-bold text-muted">Tổng hóa đơn</span>
          <span className="text-lg font-extrabold bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent tabular-nums">
            {formatVnd(bill.totalAmount)}
          </span>
        </div>
      </div>
    </Card>
  );
}
