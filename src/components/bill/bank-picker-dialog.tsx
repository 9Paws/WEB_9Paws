'use client';

import * as React from 'react';
import { Dialog } from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';
import {
  buildBankDeepLink,
  buildFallbackAppLaunchUrl,
  buildVietQrOpenAppLink,
  detectMobilePlatform,
  FALLBACK_BANK_APPS,
  filterBankApps,
  getBankDeeplinkMode,
  mergeWithExtraBankApps,
  type BankAppOption,
  type MobilePlatform,
} from '@/lib/bank-apps';
import { cn } from '@/lib/cn';
import type { BillPublic } from '@/types/bill';

function BankLogo({ app }: { app: BankAppOption }) {
  const [errored, setErrored] = React.useState(false);

  if (!app.logo || errored) {
    const label = app.shortLabel ?? app.name.slice(0, 2).toUpperCase();
    return (
      <span
        aria-hidden="true"
        style={app.brandColor ? { backgroundColor: app.brandColor } : undefined}
        className={cn(
          'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold tracking-tight shadow-xs',
          app.brandColor ? 'text-white' : 'bg-primary-50 text-primary-700'
        )}
      >
        {label}
      </span>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={app.logo}
      alt=""
      width={36}
      height={36}
      loading="lazy"
      onError={() => setErrored(true)}
      className="h-9 w-9 shrink-0 rounded-xl object-cover bg-white border border-border/60 shadow-2xs"
    />
  );
}

const emptySubscribe = () => () => {};

type CategoryTab = 'all' | 'bank' | 'wallet';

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
  const { toast } = useToast();
  const [apps, setApps] = React.useState<BankAppOption[]>(() =>
    mergeWithExtraBankApps(FALLBACK_BANK_APPS)
  );
  const [query, setQuery] = React.useState('');
  const [tab, setTab] = React.useState<CategoryTab>('all');
  const platform = React.useSyncExternalStore(
    emptySubscribe,
    () => detectMobilePlatform(),
    () => 'android' as MobilePlatform
  );
  const fetchedPlatformRef = React.useRef<string | null>(null);

  const handleClose = React.useCallback(() => {
    setQuery('');
    setTab('all');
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
          setApps(mergeWithExtraBankApps(data.apps));
        }
      })
      .catch(() => {
        // Keep merged FALLBACK_BANK_APPS on error
      });

    return () => {
      cancelled = true;
    };
  }, [open, platform]);

  const filteredApps = React.useMemo(() => {
    const byTab =
      tab === 'all'
        ? apps
        : apps.filter((a) => (a.category ?? 'bank') === tab);
    return filterBankApps(byTab, query);
  }, [apps, query, tab]);

  const handleSaveQrAndLaunch = (app: BankAppOption, launchUrl: string | null) => {
    if (canSaveQr) {
      onSaveQr();
    }
    toast(
      `Đã lưu mã QR vào ảnh! Đang mở ${app.name}, hãy chọn Quét QR từ thư viện ảnh.`,
      { tone: 'success' }
    );
    handleClose();

    if (launchUrl) {
      window.setTimeout(() => {
        window.location.href = launchUrl;
      }, 350);
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} title="Chọn ngân hàng / ví điện tử">
      <div className="space-y-3">
        <div className="relative">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ngân hàng hoặc ví (VD: VCB, MoMo, Sacombank...)"
            aria-label="Tìm ứng dụng thanh toán"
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

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-1.5 rounded-xl bg-primary-50/70 p-1">
          {(
            [
              { key: 'all', label: 'Tất cả' },
              { key: 'bank', label: 'Ngân hàng' },
              { key: 'wallet', label: 'Ví điện tử' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                'flex-1 rounded-lg py-1.5 text-xs font-bold transition-all cursor-pointer',
                tab === item.key
                  ? 'bg-white text-primary-600 shadow-xs'
                  : 'text-muted hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="max-h-[46vh] overflow-y-auto pr-1">
          {filteredApps.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">
              Không tìm thấy ứng dụng phù hợp với &ldquo;{query}&rdquo;.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {filteredApps.map((app) => {
                const mode = getBankDeeplinkMode(app);
                const hasRecipientBank = Boolean(
                  bank.bin.trim() && bank.accountNumber.trim()
                );
                if (mode === 'autofill' && hasRecipientBank) {
                  return (
                    <a
                      key={app.id}
                      href={buildBankDeepLink(app.id, {
                        bin: bank.bin,
                        accountNumber: bank.accountNumber,
                        amount,
                        memo,
                        accountName: bank.accountName,
                      })}
                      onClick={() => {
                        window.setTimeout(handleClose, 150);
                      }}
                      className="flex min-h-14 items-center gap-2.5 rounded-xl border border-border bg-white px-2.5 py-2 text-left transition-all hover:border-primary-300 hover:bg-primary-50/60 active:scale-[0.98]"
                    >
                      <BankLogo app={app} />
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-foreground">
                          {app.name}
                        </span>
                        <span className="block truncate text-[10px] font-medium text-emerald-600">
                          Tự điền VietQR
                        </span>
                      </div>
                    </a>
                  );
                }

                const launchUrl =
                  mode === 'vietqr_open'
                    ? buildVietQrOpenAppLink(app.id)
                    : buildFallbackAppLaunchUrl(app, platform);

                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => handleSaveQrAndLaunch(app, launchUrl)}
                    className="flex min-h-14 items-center gap-2.5 rounded-xl border border-border bg-white px-2.5 py-2 text-left transition-all hover:border-primary-300 hover:bg-primary-50/60 active:scale-[0.98] cursor-pointer"
                  >
                    <BankLogo app={app} />
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-bold text-foreground">
                        {app.name}
                      </span>
                      <span className="block truncate text-[10px] font-medium text-amber-600">
                        Lưu QR & mở app
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <p className="rounded-xl border border-border/80 bg-primary-50/40 px-3 py-2 text-[11px] leading-relaxed text-muted">
          Ngân hàng có nhãn <strong className="text-emerald-700">Tự điền VietQR</strong> (MB, VietinBank, BIDV, ACB, OCB) sẽ điền sẵn số tiền & nội dung. Các ngân hàng / ví khác sẽ tự động tải ảnh QR rồi mở app để bạn quét từ thư viện ảnh.
        </p>
      </div>
    </Dialog>
  );
}
