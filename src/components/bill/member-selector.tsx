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
      <Card className="animate-fade-up stagger-1 p-4 sm:p-5 border-primary-100/90 bg-gradient-to-r from-white via-white to-primary-50/40 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="rounded-full bg-gradient-to-tr from-orange-400 to-rose-400 p-0.5 shadow-xs">
              <Avatar name={selectedMember.name} size="md" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted">Xin chào,</p>
              <p className="text-base font-extrabold text-foreground truncate">
                {selectedMember.name}
              </p>
              {selectedMember.customNote && (
                <p className="mt-0.5 text-xs text-muted truncate">{selectedMember.customNote}</p>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl border-primary-200/80 hover:bg-primary-50"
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
    <Card className="animate-fade-up stagger-1 p-5 border-primary-100/90 bg-white/95 shadow-sm">
      <h2
        ref={headingRef}
        tabIndex={-1}
        className="text-base font-extrabold text-foreground outline-none"
      >
        Bạn là ai?
      </h2>
      <p className="mt-0.5 text-xs text-muted">
        Chọn tên của bạn để xem chi tiết và mã thanh toán
      </p>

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
                'group flex flex-col items-start gap-2.5 rounded-2xl border p-3.5 text-left transition-all duration-200 cursor-pointer',
                'min-h-[108px] hover:-translate-y-0.5 hover:border-primary-300 hover:bg-gradient-to-br hover:from-white hover:to-primary-50/70 hover:shadow-md',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 active:scale-[0.98]',
                isSelected
                  ? 'border-primary-500 bg-gradient-to-br from-primary-50/80 to-rose-50/50 shadow-sm'
                  : 'border-border bg-white'
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <Avatar name={member.name} size="sm" />
                <span className="text-[10px] font-bold text-primary-500 opacity-0 transition-opacity group-hover:opacity-100">
                  Chọn →
                </span>
              </div>
              <div className="min-w-0 w-full">
                <p className="truncate text-sm font-extrabold text-foreground">{member.name}</p>
                <p className="text-xs font-bold text-primary-600 tabular-nums">
                  {formatVnd(member.amountDue)}
                </p>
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
