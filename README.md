# 9Paws Web — Landing Page & Thanh toán Chia Hóa Đơn Nhóm

Giao diện Web công khai của hệ sinh thái **9Paws (Cozy Ledger)**, cho phép người dùng tra cứu hóa đơn chia nhóm qua `shareToken` và thanh toán nhanh bằng mã **VietQR động** mà không cần cài đặt ứng dụng hay đăng nhập.

---

## Tính năng chính

- **Trang chủ Landing Page (`/`)**: Giới thiệu ứng dụng 9Paws và tích hợp ô nhập mã `shareToken` (hoặc dán trực tiếp link `/bill/...`) để mở nhanh hóa đơn.
- **Chi tiết hóa đơn công khai (`/bill/[token]`)**:
  - Lấy dữ liệu trực tiếp từ API Backend `/api/v1/public/split-bills/{shareToken}`.
  - Hiển thị đầy đủ thông tin hóa đơn: nhãn (`tag`), phương thức chia (`Chia đều` / `Chia theo món` / `Tùy chỉnh`), ngày hẹn, địa điểm (kèm link Google Maps), tổng hóa đơn và chi tiết món ăn của từng người.
  - **Bảo mật trạng thái**: Không hiển thị trạng thái đã trả/chưa trả của các thành viên khác; tự động ẩn thành viên đã được chủ bill xác nhận thanh toán.
- **Thanh toán VietQR & Deeplink**:
  - Tự động sinh mã VietQR động kèm số tiền và nội dung chuyển khoản theo mẫu của chủ bill (`{tên} trả tiền {hóa đơn} {ngày}`).
  - Hỗ trợ nút **Mở app thanh toán** với deeplink VietQR cho các ngân hàng & ví điện tử phổ biến (Vietcombank, Techcombank, MB, BIDV, ACB, MoMo, ...), tự nhận diện nhãn Ngân hàng / Ví điện tử.
  - Hỗ trợ lưu ảnh mã QR, sao chép từng thông tin chuyển khoản, và gửi xác nhận đã chuyển khoản.

---

## Công nghệ sử dụng

- **Framework**: Next.js 16 (App Router, `cacheComponents`), React 19, TypeScript
- **Styling**: Tailwind CSS v4
- **QR & Tiện ích**: `qrcode` (VietQR CRC16-CCITT)
- **Kiểm thử**: Vitest

---

## Cấu trúc thư mục

```text
WEB_9Paws/
├── public/
│   └── brand/                  # Logo & favicon Miu Miu
├── src/
│   ├── app/
│   │   ├── api/bills/[token]/  # Route Handlers proxy tới Backend & mock
│   │   ├── bill/[token]/       # Trang chi tiết hóa đơn công khai
│   │   ├── layout.tsx          # Root layout & metadata/favicon
│   │   └── page.tsx            # Trang chủ Landing Page + tra cứu shareToken
│   ├── components/
│   │   ├── bill/               # Các component hiển thị hóa đơn & thanh toán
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
| `NINEPAWS_MOCK` | Bật/tắt chế độ dữ liệu mock (`1` = mock, `0` = gọi BE thật) | `0` |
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

# Kiểm tra TypeScript
npx tsc --noEmit

# Build production
pnpm build
pnpm start
```
