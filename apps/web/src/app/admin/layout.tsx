import type { Metadata } from 'next';
import { archivo } from '@/lib/font';
import '../../styles/globals.css';

export const metadata: Metadata = {
  title: 'Admin · The Lawn Guy Bradford',
  icons: { icon: '/favicon.ico' },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={archivo.variable}>
      <body className="min-h-screen bg-bg text-ink antialiased">{children}</body>
    </html>
  );
}
