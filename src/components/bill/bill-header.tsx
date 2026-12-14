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
    <Card className="p-5 shadow-sm border-primary-100/80 bg-gradient-to-br from-white via-white to-primary-50/35">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {bill.tag && <Badge tone="primary">{bill.tag}</Badge>}
            {splitMethodLabel && <Badge tone="neutral">{splitMethodLabel}</Badge>}
          </div>
          <h1 className="mt-1.5 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            {bill.title}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted sm:text-sm">
            {formattedDate && <span>{formattedDate}</span>}
            <span>Host: {bill.hostName}</span>
            <span>{bill.members.length} thành viên</span>
          </div>
        </div>
      </div>

      {(bill.locationName || bill.locationAddress) && (
        <div className="mt-3 rounded-xl border border-border/80 bg-primary-50/30 px-3.5 py-2.5 text-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {bill.locationName && (
                <p className="font-semibold text-foreground">{bill.locationName}</p>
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
                className="shrink-0 font-semibold text-primary-600 hover:underline"
              >
                Xem bản đồ
              </a>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-border/70 pt-3">
        <span className="text-xs font-medium text-muted">Tổng hóa đơn</span>
        <span className="text-lg font-extrabold text-foreground tabular-nums">
          {formatVnd(bill.totalAmount)}
        </span>
      </div>
    </Card>
  );
}
