import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function BillSkeleton() {
  return (
    <main className="mx-auto w-full max-w-[640px] lg:max-w-6xl px-4 md:px-6 pt-4 pb-12 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
      <div className="space-y-4 lg:col-start-1 lg:row-start-1">
        <Card className="p-5 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
          <Skeleton className="h-2 w-full rounded-full" />
          <Skeleton className="h-4 w-32" />
        </Card>

        <Card className="p-5 space-y-3">
          <Skeleton className="h-5 w-28" />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, idx) => (
              <Skeleton key={idx} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-3">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-full" />
        </Card>
      </div>

      <aside className="mt-4 lg:mt-0 lg:col-start-2 lg:row-start-1">
        <Card className="p-5 flex flex-col items-center gap-4">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-64 w-64 rounded-2xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-xl" />
        </Card>
      </aside>
    </main>
  );
}
