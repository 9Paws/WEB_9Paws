import { Card } from '@/components/ui/card';

export function SettledBanner() {
  return (
    <Card className="border-emerald-200 bg-emerald-50/80 px-5 py-4 text-emerald-900">
      <div className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white animate-pop"
        >
          ✓
        </span>
        <div>
          <p className="font-bold text-emerald-950">Cả nhóm đã thanh toán đủ! 🎉</p>
          <p className="text-xs text-emerald-800">
            Hóa đơn đã hoàn tất. Cảm ơn mọi người đã thanh toán đúng hẹn.
          </p>
        </div>
      </div>
    </Card>
  );
}
