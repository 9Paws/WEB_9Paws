'use client';

import * as React from 'react';
import { useToast } from '@/components/ui/toast';
import { useBillLive } from '@/hooks/use-bill-live';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { getEffectiveStatus } from '@/lib/bill-logic';
import { BillHeader } from '@/components/bill/bill-header';
import { ConfirmTransferDialog } from '@/components/bill/confirm-transfer-dialog';
import { DebtBreakdown } from '@/components/bill/debt-breakdown';
import { MemberSelector } from '@/components/bill/member-selector';
import { MembersStatusTable } from '@/components/bill/members-status-table';
import { PaymentPanel } from '@/components/bill/payment-panel';
import { StickyPayBar } from '@/components/bill/sticky-pay-bar';
import type { BillPublic, PaymentStatus } from '@/types/bill';

export function BillView({ initialBill }: { initialBill: BillPublic }) {
  const { bill, refresh } = useBillLive(initialBill.token, initialBill);
  const { toast } = useToast();

  const [selectedId, setSelectedId, clearSelectedId] = useLocalStorage<string | null>(
    `9paws:bill:${bill.token}:member`,
    null
  );
  const [localPendingIds, setLocalPendingIds] = useLocalStorage<string[]>(
    `9paws:bill:${bill.token}:pending`,
    []
  );
  const [confirmOpen, setConfirmOpen] = React.useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState('');

  // Prune local pending IDs once the server confirms PAID
  React.useEffect(() => {
    setLocalPendingIds((prev) => {
      const next = prev.filter((id) => {
        const m = bill.members.find((item) => item.id === id);
        return m ? m.status !== 'PAID' : false;
      });
      return next.length === prev.length ? prev : next;
    });
  }, [bill.members, setLocalPendingIds]);

  const visibleMembers = React.useMemo(
    () => bill.members.filter((m) => m.status !== 'PAID'),
    [bill.members]
  );

  const validSelectedId =
    selectedId && visibleMembers.some((m) => m.id === selectedId) ? selectedId : null;

  const selectedMember = validSelectedId
    ? visibleMembers.find((m) => m.id === validSelectedId)
    : undefined;

  const effectiveStatus: PaymentStatus | null = selectedMember
    ? getEffectiveStatus(selectedMember, localPendingIds)
    : null;

  const prevSelectedPaidRef = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (!selectedId) {
      prevSelectedPaidRef.current = null;
      return;
    }
    const rawMember = bill.members.find((m) => m.id === selectedId);
    if (rawMember?.status === 'PAID' && prevSelectedPaidRef.current !== selectedId) {
      prevSelectedPaidRef.current = selectedId;
      toast('Đã nhận thanh toán ✓', { tone: 'success' });
      setLiveAnnouncement(`Đã nhận thanh toán cho ${rawMember.name}`);
      clearSelectedId();
    }
  }, [selectedId, bill.members, toast, clearSelectedId]);

  const handleConfirmed = (memberId: string) => {
    setLocalPendingIds((prev) => (prev.includes(memberId) ? prev : [...prev, memberId]));
    void refresh();
  };

  return (
    <>
      <div className="sr-only" aria-live="polite">
        {liveAnnouncement}
      </div>

      <main className="mx-auto w-full max-w-[640px] lg:max-w-6xl px-4 md:px-6 pt-5 pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-12 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8 lg:items-start">
        <div className="space-y-4 lg:col-start-1">
          <BillHeader bill={bill} />

          {visibleMembers.length === 0 ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center shadow-sm">
              <p className="text-base font-extrabold text-emerald-900">
                Tất cả thành viên đã hoàn tất thanh toán ✓
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                Không còn khoản nào cần thanh toán trong hóa đơn này.
              </p>
            </div>
          ) : (
            <>
              <MemberSelector
                members={visibleMembers}
                selectedId={validSelectedId}
                onSelect={(id) => setSelectedId(id)}
                onReset={() => clearSelectedId()}
              />

              {selectedMember && <DebtBreakdown member={selectedMember} />}

              <div className="hidden md:block">
                <MembersStatusTable
                  members={visibleMembers}
                  selectedId={validSelectedId}
                />
              </div>
            </>
          )}
        </div>

        <aside
          id="payment"
          className="mt-4 lg:mt-0 lg:col-start-2 lg:sticky lg:top-6 lg:self-start"
        >
          <PaymentPanel
            bill={bill}
            member={selectedMember}
            status={effectiveStatus}
            onOpenConfirm={() => setConfirmOpen(true)}
          />
        </aside>
      </main>

      <StickyPayBar member={selectedMember} status={effectiveStatus} />

      <ConfirmTransferDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        token={bill.token}
        member={selectedMember}
        onConfirmed={handleConfirmed}
      />
    </>
  );
}
