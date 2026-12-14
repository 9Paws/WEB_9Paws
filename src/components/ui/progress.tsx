import * as React from 'react';
import { cn } from '@/lib/cn';

export interface ProgressProps {
  value: number;
  max: number;
  label?: string;
  className?: string;
}

export function Progress({ value, max, label, className }: ProgressProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(Math.max(value, 0), safeMax);
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={safeMax}
      aria-label={label}
      className={cn('h-2 w-full overflow-hidden rounded-full bg-primary-100', className)}
    >
      <div
        className="h-full rounded-full bg-primary-500 transition-[width] duration-300"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
