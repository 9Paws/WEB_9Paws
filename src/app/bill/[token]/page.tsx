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
    <div className="relative min-h-screen flex flex-col overflow-x-clip bg-[#FFFAF7]">
      {/* Ambient Colorful Aurora */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-blob absolute -top-24 -left-20 h-80 w-80 rounded-full bg-gradient-to-br from-orange-200/50 via-rose-200/40 to-amber-100/25 blur-3xl" />
        <div className="animate-blob stagger-4 absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-gradient-to-bl from-violet-200/40 via-pink-200/35 to-orange-100/25 blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-primary-100/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="group inline-flex items-center gap-2.5 font-extrabold text-foreground">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-400 p-0.5 shadow-xs transition-transform group-hover:scale-105">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.name}
                width={30}
                height={30}
                className="h-full w-full rounded-full object-cover bg-white"
                priority
              />
            </span>
            <span className="text-lg tracking-tight">{siteConfig.name}</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 border border-primary-200/60 px-3 py-1 text-xs font-bold text-primary-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Chia hóa đơn nhóm
          </span>
        </div>
      </header>

      <Suspense fallback={<BillSkeleton />}>
        <BillContent params={params} />
      </Suspense>
    </div>
  );
}
