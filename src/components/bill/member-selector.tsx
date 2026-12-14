'use client';

import * as React from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/cn';
import { formatVnd } from '@/lib/format';
import type { MemberShare } from '@/types/bill';

export function MemberSelector({
  members,
  selectedId,
  onSelect,
  onReset,
}: {
  members: readonly MemberShare[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onReset: () => void;
}) {
  const headingRef = React.useRef<HTMLHeadingElement>(null);
  const selectedMember = selectedId ? members.find((m) => m.id === selectedId) : undefined;

  if (selectedMember) {
    return (
      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar name={selectedMember.name} size="md" />
            <div className="min-w-0">
              <p className="text-xs text-muted">Xin chào,</p>
              <p className="font-bold text-foreground truncate">{selectedMember.name}</p>
              {selectedMember.customNote && (
                <p className="mt-0.5 text-xs text-muted truncate">{selectedMember.customNote}</p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onReset();
              window.requestAnimationFrame(() => headingRef.current?.focus());
            }}
          >
            Không phải bạn? Đổi người
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-base font-bold text-foreground outline-none"
      >
        Bạn là ai?
      </h2>
      <p className="mt-0.5 text-xs text-muted">Chọn tên của bạn để xem chi tiết và mã thanh toán</p>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {members.map((member) => {
          const isSelected = member.id === selectedId;

          return (
            <button
              key={member.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelect(member.id)}
              className={cn(
                'flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all cursor-pointer',
                'min-h-[104px] hover:border-primary-300 hover:bg-primary-50/40',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
                isSelected ? 'border-primary-500 bg-primary-50/60' : 'border-border bg-white'
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <Avatar name={member.name} size="sm" />
              </div>
              <div className="min-w-0 w-full">
                <p className="truncate text-sm font-bold text-foreground">{member.name}</p>
                <p className="text-xs font-semibold text-primary-600">{formatVnd(member.amountDue)}</p>
                {member.customNote && (
                  <p className="mt-0.5 truncate text-[11px] text-muted">{member.customNote}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
