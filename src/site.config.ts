export const siteConfig = {
  name: '9Paws',
  description: '9Paws — Chia hóa đơn nhóm minh bạch, thanh toán VietQR tức thì',
  logo: '/brand/9paws-cat.webp',
  primaryColor: '#FF7844',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? '',
  pollIntervalMs: 4000,
} as const;
