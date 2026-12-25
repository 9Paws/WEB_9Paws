# 9Paws Web — Landing Page & Thanh toán Chia Hóa Đơn Nhóm

Giao diện Web công khai của hệ sinh thái **9Paws (Cozy Ledger)** với thiết kế rực rỡ, nhiều hiệu ứng chuyển động mượt mà, cho phép người dùng tra cứu hóa đơn chia nhóm qua `shareToken` và thanh toán nhanh bằng mã **VietQR động** mà không cần cài đặt ứng dụng hay đăng nhập.

---

## Tính năng chính

- **Trang chủ Landing Page (`/`)**:
  - Thiết kế Aurora glassmorphism rực rỡ sắc màu cùng linh vật **Miu Miu**, hiệu ứng chuyển động mượt mà (`fade-up`, `float`, `aurora-blob`, `gradient-x`).
  - Tích hợp ô tra cứu `shareToken` hoặc dán trực tiếp link `/bill/...` để mở nhanh hóa đơn.
- **Chi tiết hóa đơn công khai (`/bill/[token]`)**:
  - Lấy dữ liệu trực tiếp từ API Backend `/api/v1/public/split-bills/{shareToken}` và cập nhật trạng thái realtime.
  - Hiển thị đầy đủ thông tin hóa đơn: nhãn (`tag`), phương thức chia (`Chia đều` / `Chia theo món` / `Tùy chỉnh`), ngày hẹn, địa điểm (kèm link Google Maps), tổng hóa đơn và chi tiết món ăn của từng thành viên.
  - **Bảo mật trạng thái**: Không hiển thị trạng thái đã trả/chưa trả của các thành viên khác; tự động ẩn thành viên đã được chủ bill xác nhận thanh toán.
- **Giao diện Thanh toán VietQR Nâng cao**:
  - Khung hiển thị mã QR với viền gradient, 4 góc quét & hiệu ứng quét sáng, kèm thanh tiêu đề số tiền và trạng thái trực quan.
  - Hỗ trợ lưu ảnh mã QR, sao chép từng thông tin chuyển khoản có phản hồi tức thì, và gửi xác nhận đã chuyển khoản.
- **Mở App Ngân hàng & Ví điện tử (Chỉ hiển thị trên Điện thoại)**:
  - Nút **Mở app ngân hàng / ví thanh toán** chỉ xuất hiện trên màn hình điện thoại (`< 768px`) và tự động ẩn trên máy tính / màn hình lớn.
  - Hiển thị **tất cả ngân hàng và ví điện tử** (có bộ lọc *Tất cả / Ngân hàng / Ví điện tử*):
    - Các ngân hàng được **VietQR hỗ trợ deeplink**: mở thẳng qua `dl.vietqr.io/pay` với số tiền và nội dung điền sẵn.
    - Các ngân hàng khác & ví điện tử (MoMo, ZaloPay, VNPAY, Viettel Money, Sacombank, MSB...): **tự động tải mã QR về thư viện ảnh/thiết bị và mở app tương ứng** để người dùng quét từ ảnh.

---

## Giao diện Web (Screenshots)

> Đặt các ảnh chụp màn hình vào thư mục `docs/screenshots/` với đúng tên file bên dưới để hiển thị trực tiếp trong README.

| Trang chủ Landing Page (Desktop) | Hóa đơn & Thanh toán VietQR (Desktop) |
| :---: | :---: |
| ![Landing Page](docs/screenshots/01-landing-page.png) | ![Bill Desktop](docs/screenshots/02-bill-desktop.png) |

| Thanh toán trên Điện thoại (Mobile) | Chọn Ngân hàng & Ví điện tử | Trạng thái Đã thanh toán |
| :---: | :---: | :---: |
| ![Bill Mobile](docs/screenshots/03-bill-mobile.png) | ![Bank Picker](docs/screenshots/04-bank-picker.png) | ![Bill Paid](docs/screenshots/05-bill-paid.png) |

---

## Công nghệ sử dụng

- **Framework**: Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript
- **Styling & Motion**: Tailwind CSS v4, CSS Keyframe Animations (`prefers-reduced-motion` compliant)
- **QR & Tiện ích**: `qrcode` (VietQR CRC16-CCITT), VietQR Deeplink & Bank App Catalog
- **Kiểm thử**: Vitest

---

## Cấu trúc thư mục

```text
WEB_9Paws/
├── docs/screenshots/           # Ảnh chụp màn hình hiển thị trong README
├── public/
│   └── brand/                  # Logo & favicon Miu Miu
├── src/
│   ├── app/
│   │   ├── api/bills/[token]/  # Route Handlers proxy tới Backend
│   │   ├── api/vietqr/apps/    # API hợp nhất danh sách ngân hàng VietQR + ví điện tử
│   │   ├── bill/[token]/       # Trang chi tiết hóa đơn công khai
│   │   ├── globals.css         # Theme tokens & keyframes animation
│   │   ├── layout.tsx          # Root layout & metadata/favicon
│   │   └── page.tsx            # Trang chủ Landing Page + tra cứu shareToken
│   ├── components/
│   │   ├── bill/               # BillHeader, MemberSelector, PaymentPanel, BankPickerDialog...
│   │   ├── home/               # Form tra cứu shareToken trên trang chủ
│   │   └── ui/                 # UI primitives (Button, Card, Dialog, Toast...)
│   ├── hooks/                  # useBillLive (polling), useCopy, useLocalStorage
│   ├── lib/                    # bill-api, bill-adapter, vietqr, bank-apps, format
│   ├── site.config.ts          # Cấu hình tên, mô tả, logo, màu chủ đạo
│   └── types/                  # TypeScript types cho BillPublic & MemberShare
├── .env.example                # Mẫu biến môi trường
└── vitest.config.mts           # Cấu hình unit test Vitest
```

---

## Biến môi trường

Sao chép `.env.example` thành `.env`:

```bash
cp .env.example .env
```

| Biến | Mô tả | Ví dụ |
| --- | --- | --- |
| `NEXT_PUBLIC_API_BASE_URL` | URL gốc của Backend API | `https://ninepaws.dpdns.org/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | URL public của Web FE (tùy chọn) | `https://app.ninepaws.dpdns.org` |

---

## Cài đặt & Chạy dự án

```bash
# Cài đặt dependencies
pnpm install

# Chạy môi trường phát triển (http://localhost:3000)
pnpm dev

# Chạy unit tests
npm test

# Kiểm tra TypeScript & Lint
npx tsc --noEmit
npm run lint

# Build production
pnpm build
pnpm start
```
