export const site = {
  brandName: 'Speed',
  companyName: 'Yuhuan Speed Technology Co., Ltd.',
  tagline: 'Precision Jet Ski & PWC Parts Manufacturer',
  domain: import.meta.env.SITE_URL || 'https://speed-pwc-parts.pages.dev',
  alibabaStoreUrl: 'https://yhspeed.en.alibaba.com/',
  email: 'shlqjx168@163.com',
  emails: ['shlqjx168@163.com', '2959492835@qq.com'],
  // QR source width and square scan window (x, y, side) in original pixels.
  whatsappNumbers: [
    { label: 'Sonya', display: '+86 15000364165', raw: '8615000364165', qr: { src: '/assets/contact/wa-qr-1.webp', width: 520, x: 150, y: 84, side: 219 } },
    { label: 'Speed Tech', display: '+86 15267270123', raw: '8615267270123', qr: { src: '/assets/contact/wa-qr-2.webp', width: 459, x: 111, y: 207, side: 240 } },
  ],
  location: 'Yuhuan, Zhejiang, China',
} as const;

export const companyProfile = {
  sourceLabel: 'Alibaba public company profile',
  sourceUrl: 'https://yhspeed.en.alibaba.com/',
  lastVerified: '2026-09-02',
  location: 'Yuhuan, Zhejiang, China',
  established: '2021',
  businessType: 'Precision Manufacturer',
  mainProducts: ['Jet Ski Drive Shafts', 'Wear Rings & Jet Pump Parts', 'Gear Unit Assemblies', 'Carbon Seal Kits'],
  markets: ['Middle East', 'Southeast Asia', 'North America', 'Domestic Market'],
  services: ['OEM Manufacturing', 'Design Engineering', 'Buyer Label Service'],
  racingProof:
    'Sponsored and mounted on competitive PWC racing craft, field-tested under real championship water loads.',
} as const;

export const trademarkDisclaimer =
  'All trademarks and brand names (Sea-Doo, Yamaha, Kawasaki, BRP) are the property of their respective owners. Products shown are aftermarket replacement parts unless otherwise stated.';
