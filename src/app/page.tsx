import Image from 'next/image';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { BillLookupForm } from '@/components/home/bill-lookup-form';
import { siteConfig } from '@/site.config';

const FEATURES = [
  {
    icon: '🧾',
    title: 'Chia bill nhóm & VietQR',
    desc: 'Chia đều, chia theo món hoặc tùy chỉnh. Tạo mã VietQR động kèm nội dung chuyển khoản riêng cho từng thành viên.',
    gradient: 'from-orange-500 to-rose-500',
    ring: 'hover:border-orange-300/90 hover:shadow-orange-100/80',
  },
  {
    icon: '🐱',
    title: 'Trợ lý AI Miu Miu',
    desc: 'Ghi chép chi tiêu bằng ngôn ngữ tự nhiên, hỏi đáp tài chính thông minh và phân tích thói quen chi tiêu.',
    gradient: 'from-amber-400 to-orange-500',
    ring: 'hover:border-amber-300/90 hover:shadow-amber-100/80',
  },
  {
    icon: '📊',
    title: 'Ngân sách & Giao dịch định kỳ',
    desc: 'Đặt hạn mức theo tháng/danh mục, nhận cảnh báo sớm khi sắp vượt ngân sách và nhắc lịch hóa đơn định kỳ.',
    gradient: 'from-violet-500 to-fuchsia-500',
    ring: 'hover:border-violet-300/90 hover:shadow-violet-100/80',
  },
  {
    icon: '☁️',
    title: 'Đồng bộ Server & Sao lưu JSON',
    desc: 'Dữ liệu đồng bộ hai chiều với server kèm hàng đợi offline, hỗ trợ xuất và khôi phục bản sao lưu JSON đầy đủ.',
    gradient: 'from-emerald-400 to-teal-500',
    ring: 'hover:border-emerald-300/90 hover:shadow-emerald-100/80',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Nhập mã shareToken hoặc mở link',
    desc: 'Dán mã shareToken do chủ bill gửi ngay ở ô tìm kiếm phía trên hoặc mở trực tiếp đường dẫn hóa đơn.',
    badge: 'from-orange-500 to-rose-500',
  },
  {
    step: '02',
    title: 'Chọn tên & kiểm tra phần chia',
    desc: 'Xem chi tiết các món đã gọi, ghi chú riêng và số tiền chính xác bạn cần thanh toán.',
    badge: 'from-amber-500 to-orange-500',
  },
  {
    step: '03',
    title: 'Quét VietQR & xác nhận',
    desc: 'Quét mã QR hoặc mở app ngân hàng / ví điện tử trên điện thoại với nội dung điền sẵn, sau đó nhấn xác nhận.',
    badge: 'from-emerald-500 to-teal-500',
  },
];

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-[#FFFAF7]">
      {/* Animated Aurora Ambient Orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="animate-blob absolute -top-28 -left-24 h-96 w-96 rounded-full bg-gradient-to-br from-orange-200/55 via-rose-200/45 to-amber-100/30 blur-3xl" />
        <div className="animate-blob stagger-3 absolute top-1/4 -right-24 h-96 w-96 rounded-full bg-gradient-to-bl from-violet-200/45 via-pink-200/40 to-orange-100/30 blur-3xl" />
        <div className="animate-blob stagger-5 absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-gradient-to-tr from-emerald-100/50 via-amber-100/40 to-rose-100/30 blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 border-b border-primary-100/70 bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex h-15 w-full max-w-6xl items-center justify-between px-4 md:px-6">
          <Link href="/" className="group inline-flex items-center gap-2.5 font-extrabold text-foreground">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-orange-500 via-rose-500 to-amber-400 p-0.5 shadow-sm transition-transform group-hover:scale-105">
              <Image
                src={siteConfig.logo}
                alt={siteConfig.name}
                width={34}
                height={34}
                className="h-full w-full rounded-full object-cover bg-white"
                priority
              />
            </span>
            <span className="text-lg tracking-tight">{siteConfig.name}</span>
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500/10 via-rose-500/10 to-amber-500/10 border border-primary-200/70 px-3.5 py-1 text-xs font-bold text-primary-600">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Cozy Ledger & Split Bill
          </span>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + shareToken lookup */}
        <section className="mx-auto max-w-6xl px-4 md:px-6 pt-12 pb-14 md:pt-20 md:pb-20 text-center">
          <div className="animate-fade-up mx-auto mb-5 flex justify-center">
            <div className="animate-float relative flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-tr from-orange-400 via-rose-400 to-amber-300 p-1 shadow-lg shadow-orange-200/60">
              <div className="flex h-full w-full items-center justify-center rounded-full bg-white p-1">
                <Image
                  src={siteConfig.logo}
                  alt={siteConfig.name}
                  width={68}
                  height={68}
                  className="h-full w-full rounded-full object-cover"
                  priority
                />
              </div>
              <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-md text-sm">
                ✨
              </span>
            </div>
          </div>

          <div className="animate-fade-up stagger-1 mx-auto inline-flex items-center gap-2 rounded-full border border-primary-200/80 bg-white/90 px-4 py-1.5 text-xs font-bold text-primary-700 shadow-xs backdrop-blur-sm">
            <span aria-hidden="true">🐾</span>
            <span>Quản lý thu chi & chia hóa đơn nhóm cùng Miu Miu</span>
          </div>

          <h1 className="animate-fade-up stagger-2 mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-[54px] leading-[1.15]">
            Chi tiêu gọn gàng,
            <span className="block mt-1 bg-gradient-to-r from-orange-500 via-rose-500 to-amber-500 bg-clip-text text-transparent animate-gradient-x">
              chia bill nhóm nhẹ nhàng
            </span>
          </h1>

          <p className="animate-fade-up stagger-3 mx-auto mt-4 max-w-2xl text-sm sm:text-base text-muted leading-relaxed">
            {siteConfig.description}. Nhập mã{' '}
            <code className="rounded-md bg-primary-100/70 px-1.5 py-0.5 font-mono text-xs font-semibold text-primary-700">
              shareToken
            </code>{' '}
            hoặc dán link hóa đơn từ chủ bill để xem chi tiết và thanh toán qua VietQR.
          </p>

          <div className="animate-fade-up stagger-4 mt-8">
            <BillLookupForm />
          </div>

          <div className="animate-fade-up stagger-5 mt-6 flex flex-wrap items-center justify-center gap-2.5 text-xs font-semibold text-muted">
            <span className="rounded-full bg-white/80 border border-border px-3 py-1 shadow-2xs">
              ⚡ Không cần đăng nhập
            </span>
            <span className="rounded-full bg-white/80 border border-border px-3 py-1 shadow-2xs">
              🔒 VietQR động chuẩn NAPAS
            </span>
            <span className="rounded-full bg-white/80 border border-border px-3 py-1 shadow-2xs">
              🔄 Cập nhật trạng thái realtime
            </span>
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 md:px-6 pb-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f, idx) => (
              <Card
                key={f.title}
                className={`animate-fade-up stagger-${idx + 1} group p-5 border-primary-100/80 bg-white/90 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg ${f.ring}`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.gradient} text-xl shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                >
                  {f.icon}
                </div>
                <h2 className="mt-4 text-base font-extrabold text-foreground">{f.title}</h2>
                <p className="mt-1.5 text-xs sm:text-sm text-muted leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* 3-Step Split Bill Flow */}
        <section className="mx-auto max-w-6xl px-4 md:px-6 pb-16">
          <Card className="animate-fade-up relative overflow-hidden p-6 md:p-9 border-primary-100/90 bg-gradient-to-br from-white via-white to-primary-50/50 shadow-sm">
            <div className="text-center max-w-xl mx-auto">
              <span className="inline-flex rounded-full bg-primary-100/80 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary-700">
                Nhanh chóng & Tiện lợi
              </span>
              <h2 className="mt-2.5 text-xl sm:text-2xl font-extrabold text-foreground">
                Thanh toán bill nhóm trong 3 bước
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-muted">
                Không cần cài đặt ứng dụng hay tạo tài khoản để trả tiền cho chủ bill.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-3 gap-4">
              {STEPS.map((s) => (
                <div
                  key={s.step}
                  className="group rounded-2xl border border-border/80 bg-white/95 p-5 space-y-2.5 transition-all duration-300 hover:-translate-y-1 hover:border-primary-200 hover:shadow-md"
                >
                  <span
                    className={`inline-flex h-7 items-center rounded-lg bg-gradient-to-r ${s.badge} px-3 font-mono text-xs font-extrabold text-white shadow-xs`}
                  >
                    Bước {s.step}
                  </span>
                  <h3 className="text-sm font-extrabold text-foreground">{s.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </main>

      <footer className="border-t border-primary-100/70 bg-white/75 backdrop-blur-sm py-5 text-center text-xs font-medium text-muted">
        © 2026 {siteConfig.name} · Cozy Ledger & Split Bill
      </footer>
    </div>
  );
}
