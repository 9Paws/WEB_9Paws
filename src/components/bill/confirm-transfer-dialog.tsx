'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import { formatVnd } from '@/lib/format';
import type { MemberShare } from '@/types/bill';

export function ConfirmTransferDialog({
  open,
  onClose,
  token,
  member,
  onConfirmed,
}: {
  open: boolean;
  onClose: () => void;
  token: string;
  member: MemberShare | undefined;
  onConfirmed: (memberId: string) => void;
}) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = React.useState(false);

  if (!member) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(
        `/api/bills/${encodeURIComponent(token)}/members/${encodeURIComponent(member.id)}/confirm`,
        { method: 'POST' }
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json().catch(() => null)) as { persisted?: boolean } | null;
      onConfirmed(member.id);
      toast(
        data?.persisted
          ? 'Đã báo cho chủ bill xác nhận'
          : 'Đã ghi nhận đã chuyển khoản. Chủ bill sẽ kiểm tra và xác nhận.',
        { tone: 'success' }
      );
      onClose();
    } catch {
      toast('Không thể gửi xác nhận, vui lòng thử lại', { tone: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} title="Xác nhận đã chuyển khoản">
      <div className="space-y-4">
        <p className="text-sm text-muted">
          Hãy chắc chắn bạn đã chuyển khoản đúng số tiền và nội dung bên dưới để Host dễ đối chiếu nhé.
        </p>

        <div className="rounded-xl border border-border bg-primary-50/40 p-3.5 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Số tiền</span>
            <span className="font-extrabold text-primary-600 tabular-nums">
              {formatVnd(member.amountDue)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-muted">Nội dung CK</span>
            <span className="font-mono font-semibold text-foreground">{member.memo}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button onClick={handleConfirm} loading={submitting}>
            Xác nhận đã chuyển
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
