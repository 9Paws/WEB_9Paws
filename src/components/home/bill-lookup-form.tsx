'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

function extractShareToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  const match = trimmed.match(/\/bill\/([^/?#]+)/i);
  if (match?.[1]) {
    return decodeURIComponent(match[1]);
  }
  return trimmed.replace(/^\/+|\/+$/g, '');
}

export function BillLookupForm() {
  const router = useRouter();
  const [value, setValue] = React.useState('');
  const [error, setError] = React.useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const token = extractShareToken(value);
    if (!token) {
      setError('Vui lòng nhập mã shareToken hoặc dán đường dẫn hóa đơn.');
      return;
    }
    setError('');
    router.push(`/bill/${encodeURIComponent(token)}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div className="rounded-2xl border border-primary-200/80 bg-white p-2 shadow-sm focus-within:border-primary-500 focus-within:ring-2 focus-within:ring-primary-500/15 transition-all">
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              if (error) setError('');
            }}
            placeholder="Nhập mã shareToken hoặc dán link hóa đơn (vd: 8N44dnLp...)"
            aria-label="Mã shareToken hoặc link hóa đơn"
            className="flex-1 rounded-xl bg-transparent px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          <Button type="submit" className="shrink-0 sm:px-6">
            Xem hóa đơn
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600 text-left px-1">
          {error}
        </p>
      )}
    </form>
  );
}
