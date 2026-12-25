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
      <div className="rounded-[22px] bg-gradient-to-r from-orange-400 via-rose-400 to-amber-400 p-[2px] shadow-lg shadow-orange-200/50 transition-all focus-within:shadow-xl focus-within:shadow-orange-300/60">
        <div className="rounded-[20px] bg-white p-1.5 sm:p-2">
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
            <Button
              type="submit"
              className="shrink-0 sm:px-6 bg-gradient-to-r from-orange-500 via-rose-500 to-orange-500 bg-[length:200%_auto] hover:bg-right transition-all shadow-sm"
            >
              <span>Xem hóa đơn</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Button>
          </div>
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2.5 text-xs font-semibold text-red-600 text-left px-2">
          {error}
        </p>
      )}
    </form>
  );
}
