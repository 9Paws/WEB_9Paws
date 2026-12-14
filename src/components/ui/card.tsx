import * as React from 'react';
import { cn } from '@/lib/cn';

export function Card({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-border bg-white shadow-[0_1px_3px_rgba(31,26,23,0.04)]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
