'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import {
  buildBankDeepLink,
  detectMobilePlatform,
  FALLBACK_BANK_APPS,
  filterBankApps,
  type BankAppOption,
  type MobilePlatform,
} from '@/lib/bank-apps';
import type { BillPublic } from '@/types/bill';

function BankLogo({ app }: { app: BankAppOption }) {
  const [errored, setErrored] = React.useState(false);

  if (!app.logo || errored) {
    const initials = app.name.slice(0, 2).toUpperCase();
    return (
      <span
        aria-hidden="true"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-50 text-xs font-bold text-primary-700"
      >
        {initials}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={app.logo}
      alt=""
      width={32}
      height={32}
      loading="lazy"
      onError={() => setErrored(true)}
      className="h-8 w-8 shrink-0 rounded-lg object-cover bg-white border border-border/60"
    />
  );
}

const emptySubscribe = () => () => {};

export function BankPickerDialog({
  open,
  onClose,
  bank,
  amount,
  memo,
  canSaveQr,
  onSaveQr,
}: {
  open: boolean;
  onClose: () => void;
  bank: BillPublic['bank'];
  amount: number;
  memo: string;
  canSaveQr: boolean;
  onSaveQr: () => void;
}) {
  const [apps, setApps] = React.useState<BankAppOption[]>(FALLBACK_BANK_APPS);
  const [query, setQuery] = React.useState('');
  const platform = React.useSyncExternalStore(
    emptySubscribe,
    () => detectMobilePlatform(),
    () => 'android' as MobilePlatform
  );
  const fetchedPlatformRef = React.useRef<string | null>(null);

  const handleClose = React.useCallback(() => {
    setQuery('');
    onClose();
  }, [onClose]);

  React.useEffect(() => {
    if (!open) {
      return;
    }

    const apiPlatform = platform === 'ios' ? 'ios' : 'android';
    if (fetchedPlatformRef.current === apiPlatform) {
      return;
    }

    let cancelled = false;
    fetchedPlatformRef.current = apiPlatform;

    fetch(`/api/vietqr/apps?platform=${apiPlatform}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { apps?: BankAppOption[] } | null) => {
        if (!cancelled && data?.apps && data.apps.length > 0) {
          setApps(data.apps);
        }
      })
      .catch(() => {
        // Keep FALLBACK_BANK_APPS on error
      });

    return () => {
      cancelled = true;
    };
  }, [open, platform]);

  const filteredApps = React.useMemo(
    () => filterBankApps(apps, query),
    [apps, query]
  );

  return (
    <Dialog open={open} onClose={handleClose} title="Chọn ứng dụng ngân hàng">
      <div className="space-y-3">
        {platform === 'desktop' && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-xs text-amber-900">
            Mở app ngân hàng hoạt động trên điện thoại Android / iOS. Trên máy tính, bạn hãy quét mã QR ở màn hình chính.
          </div>
        )}

        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ngân hàng (VD: Vietcombank, MB, Techcombank...)"
            aria-label="Tìm ứng dụng ngân hàng"
            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 pr-9 text-sm text-foreground placeholder:text-muted focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-xs text-muted hover:bg-primary-50 hover:text-foreground cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div className="max-h-[46vh] overflow-y-auto pr-1">
          {filteredApps.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              Không tìm thấy ngân hàng phù hợp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {filteredApps.map((app) => (
                <a
                  key={app.id}
                  href={buildBankDeepLink(app.id, {
                    bin: bank.bin,
                    accountNumber: bank.accountNumber,
                    amount,
                    memo,
                    accountName: bank.accountName,
                  })}
                  onClick={handleClose}
                  className="flex min-h-12 items-center gap-2.5 rounded-xl border border-border bg-white px-2.5 py-2 text-left text-xs font-semibold text-foreground transition-colors hover:border-primary-300 hover:bg-primary-50/60"
                >
                  <BankLogo app={app} />
                  <span className="min-w-0 truncate">{app.name}</span>
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 rounded-xl border border-border/80 bg-primary-50/40 px-3 py-2.5">
          <p className="text-[11px] leading-relaxed text-muted">
            Không thấy ngân hàng hoặc ví của bạn (Sacombank, MSB, MoMo, ZaloPay...)? Hãy lưu mã QR rồi mở app chọn Quét mã từ thư viện ảnh.
          </p>
          <Button
            variant="outline"
            size="sm"
            disabled={!canSaveQr}
            onClick={() => {
              onSaveQr();
              handleClose();
            }}
            className="shrink-0"
          >
            Lưu mã QR
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
