import { Suspense } from 'react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { connection } from 'next/server';
import { getBill } from '@/lib/bill-api';
import { siteConfig } from '@/site.config';
import { BillView } from '@/components/bill/bill-view';
import { BillSkeleton } from '@/components/bill/bill-skeleton';
import { BillExpired, BillNetworkError, BillNotFound } from '@/components/bill/bill-states';

export const metadata: Metadata = {
  title: 'Hóa đơn nhóm · 9Paws',
  robots: { index: false, follow: false },
};

async function BillContent({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const result = await getBill(token);

  if (!result.ok) {
    if (result.reason === 'not_found') return <BillNotFound />;
    if (result.reason === 'expired') return <BillExpired />;
    return <BillNetworkError />;
  }

  return <BillView initialBill={result.bill} />;
}

export default function BillPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-primary-50/40 via-background to-background">
      <header className="sticky top-0 z-30 border-b border-border/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="inline-flex items-center gap-2.5 font-extrabold text-foreground">
            <Image
              src={siteConfig.logo}
              alt={siteConfig.name}
              width={32}
              height={32}
              className="h-8 w-8 rounded-full object-cover"
              priority
            />
            <span className="text-lg tracking-tight">{siteConfig.name}</span>
          </Link>
          <span className="text-xs font-medium text-muted">Chia hóa đơn nhóm</span>
        </div>
      </header>

      <Suspense fallback={<BillSkeleton />}>
        <BillContent params={params} />
      </Suspense>
    </div>
  );
}
