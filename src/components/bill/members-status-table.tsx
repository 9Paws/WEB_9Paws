import { Avatar } from '@/components/ui/avatar';
import { Card } from '@/components/ui/card';
import { formatVnd } from '@/lib/format';
import type { MemberShare } from '@/types/bill';

export function MembersStatusTable({
  members,
  selectedId,
}: {
  members: readonly MemberShare[];
  selectedId: string | null;
}) {
  return (
    <Card className="animate-fade-up stagger-3 overflow-hidden border-primary-100/90 bg-white/95 shadow-sm">
      <div className="border-b border-border/80 bg-gradient-to-r from-primary-50/60 via-white to-rose-50/40 px-5 py-3.5">
        <h2 className="text-sm font-extrabold text-foreground">Danh sách thành viên</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Danh sách thành viên</caption>
          <thead>
            <tr className="border-b border-border bg-primary-50/30 text-xs font-bold text-muted">
              <th className="px-5 py-3">Thành viên</th>
              <th className="px-5 py-3 text-right">Số tiền</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {members.map((m) => {
              const isMe = m.id === selectedId;

              return (
                <tr
                  key={m.id}
                  className={
                    isMe
                      ? 'bg-gradient-to-r from-primary-50/60 to-rose-50/30'
                      : 'transition-colors hover:bg-primary-50/25'
                  }
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={m.name} size="sm" />
                      <div className="min-w-0">
                        <span className="font-bold text-foreground">
                          {m.name}
                          {isMe && (
                            <span className="ml-2 inline-flex items-center rounded-full bg-primary-100 px-2 py-0.5 text-[10px] font-bold text-primary-700">
                              bạn
                            </span>
                          )}
                        </span>
                        {m.customNote && (
                          <p className="text-xs text-muted truncate">{m.customNote}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right font-extrabold tabular-nums text-foreground">
                    {formatVnd(m.amountDue)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
