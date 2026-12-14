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
    <Card className="overflow-hidden">
      <div className="border-b border-border px-5 py-3.5">
        <h2 className="text-sm font-bold text-foreground">Danh sách thành viên</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Danh sách thành viên</caption>
          <thead>
            <tr className="border-b border-border bg-primary-50/40 text-xs font-semibold text-muted">
              <th className="px-5 py-3">Thành viên</th>
              <th className="px-5 py-3 text-right">Số tiền</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {members.map((m) => {
              const isMe = m.id === selectedId;

              return (
                <tr key={m.id} className={isMe ? 'bg-primary-50/30' : undefined}>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={m.name} size="sm" />
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground">
                          {m.name}
                          {isMe && (
                            <span className="ml-1.5 text-xs font-medium text-primary-600">(bạn)</span>
                          )}
                        </span>
                        {m.customNote && (
                          <p className="text-xs text-muted truncate">{m.customNote}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right font-semibold tabular-nums text-foreground">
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
