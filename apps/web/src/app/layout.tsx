import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import { buildMetadata } from '@/lib/metadata';
import '../styles/globals.css';

/** One variable font. The width axis gives the headlines their wide cut without a second download. */
const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lawnguybradford.ca';
const home = buildMetadata('home');

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { template: '%s | The Lawn Guy Bradford', default: 'The Lawn Guy Bradford' },
  description: home.description,
  applicationName: 'The Lawn Guy Bradford',
  icons: { icon: '/favicon.ico' },
  openGraph: home.openGraph,
  twitter: home.twitter,
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#14321f',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Inline scripts set the theme and the tour mode on <html> before React starts.
  return (
    <html lang="en-CA" className={archivo.variable} suppressHydrationWarning>
      <body className="min-h-screen bg-bg text-ink antialiased">{children}</body>
    </html>
  );
}
