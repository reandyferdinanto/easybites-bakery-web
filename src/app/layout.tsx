import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

import '../styles/tokens.css';
import '../styles/base.css';

import { PAPER } from '../styles/tokens';

const geist = localFont({
  src: '../fonts/geist.ttf',
  variable: '--font-geist',
  weight: '100 900',
  display: 'swap'
});

export const metadata: Metadata = {
  title: {
    default: 'EasyBites Home-Baked · Kue kering & roti',
    template: '%s · EasyBites'
  },
  description:
    'Jelajahi pilihan kue kering dan roti rumahan EasyBites, serta tips dan resep dari dapur.',
  icons: { icon: '/images/logo.png' }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: PAPER
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
