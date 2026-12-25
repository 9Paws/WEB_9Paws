'use client';

import * as React from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { siteConfig } from '@/site.config';

function StateShell({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="animate-fade-up w-full max-w-md p-8 text-center border-primary-100/90 bg-white/95 shadow-md">
        <div className="animate-float mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-orange-100 via-rose-100 to-amber-100 ring-4 ring-primary-50">
          <Image
            src={siteConfig.logo}
            alt={siteConfig.name}
            width={64}
            height={64}
            className="h-16 w-16 rounded-full object-cover"
          />
        </div>
        <h1 className="text-xl font-extrabold text-foreground">{title}</h1>
        <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>
        {action && <div className="mt-6 flex justify-center">{action}</div>}
      </Card>
    </main>
  );
}

export function BillNotFound() {
  return (
    <StateShell
      title="Không tìm thấy hóa đơn"
      description="Đường dẫn hóa đơn không tồn tại hoặc đã bị xóa. Hãy kiểm tra lại link với Host nhé."
    />
  );
}

export function BillExpired() {
  return (
    <StateShell
      title="Link đã hết hạn"
      description="Link đã hết hạn, hãy nhờ Host gửi lại link mới."
    />
  );
}

export function BillNetworkError() {
  const router = useRouter();
  const [isPending, startTransition] = React.useTransition();

  return (
    <StateShell
      title="Không thể tải hóa đơn"
      description="Kết nối đang gặp sự cố. Vui lòng kiểm tra mạng và thử lại."
      action={
        <Button
          onClick={() => startTransition(() => router.refresh())}
          loading={isPending}
          className="rounded-xl bg-gradient-to-r from-orange-500 to-rose-500"
        >
          Thử lại
        </Button>
      }
    />
  );
}
