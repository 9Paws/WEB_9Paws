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
  },
  {
    icon: '🐱',
    title: 'Trợ lý AI Miu Miu',
    desc: 'Ghi chép chi tiêu bằng ngôn ngữ tự nhiên, hỏi đáp tài chính thông minh và phân tích thói quen chi tiêu.',
  },
  {
    icon: '📊',
    title: 'Ngân sách & Giao dịch định kỳ',
    desc: 'Đặt hạn mức theo tháng/danh mục, nhận cảnh báo sớm khi sắp vượt ngân sách và nhắc lịch hóa đơn định kỳ.',
  },
  {
    icon: '💾',
    title: 'Local-first & Sao lưu JSON',
    desc: 'Dữ liệu lưu trực tiếp trên thiết bị, hỗ trợ xuất và khôi phục bản sao lưu JSON đầy đủ khi đổi điện thoại.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Nhập mã shareToken hoặc mở link',
    desc: 'Dán mã shareToken do chủ bill gửi ngay ở ô tìm kiếm phía trên hoặc mở trực tiếp đường dẫn hóa đơn.',
  },
  {
    step: '02',
    title: 'Chọn tên & kiểm tra phần chia',
    desc: 'Xem chi tiết các món đã gọi, ghi chú riêng và số tiền chính xác bạn cần thanh toán.',
  },
  {
    step: '03',
    title: 'Quét VietQR & xác nhận',
    desc: 'Quét mã QR hoặc mở app ngân hàng / ví điện tử với nội dung chuyển khoản điền sẵn, sau đó nhấn xác nhận.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-primary-50/50 via-background to-background">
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
          <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-600">
            Cozy Ledger & Split Bill
          </span>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero + shareToken lookup */}
        <section className="mx-auto max-w-6xl px-4 md:px-6 pt-12 pb-14 md:pt-20 md:pb-20 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-primary-700 shadow-xs">
            <span aria-hidden="true">🐾</span>
            <span>Quản lý thu chi & chia hóa đơn nhóm cùng Miu Miu</span>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl leading-tight">
            Chi tiêu gọn gàng,
            <span className="block text-primary-600">chia bill nhóm nhẹ nhàng</span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-muted leading-relaxed">
            {siteConfig.description}. Nhập mã <code className="rounded bg-primary-50 px-1.5 py-0.5 font-mono text-xs text-primary-700">shareToken</code> hoặc dán link hóa đơn từ chủ bill để xem chi tiết và thanh toán qua VietQR.
          </p>

          <div className="mt-8">
            <BillLookupForm />
          </div>
        </section>

        {/* Features */}
        <section className="mx-auto max-w-6xl px-4 md:px-6 pb-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {FEATURES.map((f) => (
              <Card
                key={f.title}
                className="p-5 border-primary-100/80 bg-white/95 hover:border-primary-300 transition-colors"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-xl">
                  {f.icon}
                </div>
                <h2 className="mt-3.5 text-base font-bold text-foreground">{f.title}</h2>
                <p className="mt-1.5 text-xs sm:text-sm text-muted leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* 3-Step Split Bill Flow */}
        <section className="mx-auto max-w-6xl px-4 md:px-6 pb-16">
          <Card className="p-6 md:p-8 border-primary-100/80 bg-gradient-to-br from-white via-white to-primary-50/35">
            <div className="text-center max-w-xl mx-auto">
              <h2 className="text-xl sm:text-2xl font-extrabold text-foreground">
                Thanh toán bill nhóm trong 3 bước
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-muted">
                Không cần cài đặt ứng dụng hay tạo tài khoản để trả tiền cho chủ bill.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-border/80 bg-white p-5 space-y-2"
                >
                  <span className="inline-flex h-7 items-center rounded-lg bg-primary-50 px-2.5 font-mono text-xs font-bold text-primary-600">
                    Bước {s.step}
                  </span>
                  <h3 className="text-sm font-bold text-foreground">{s.title}</h3>
                  <p className="text-xs text-muted leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </section>
      </main>

      <footer className="border-t border-border/70 bg-white/70 py-5 text-center text-xs text-muted">
        © 2026 {siteConfig.name} · Cozy Ledger & Split Bill
      </footer>
    </div>
  );
}
