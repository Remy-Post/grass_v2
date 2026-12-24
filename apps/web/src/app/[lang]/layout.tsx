import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { LANGUAGES } from '@lawnguy/brand';
import { archivo } from '@/lib/font';
import { HTML_LANG, isLanguage } from '@/lib/i18n';
import { PAGE_MOTION_SCRIPT, SPECULATION_RULES } from '@/lib/page-motion';
import { THEME_SCRIPT } from '@/lib/theme';
import '../../styles/globals.css';

/** Pages are rebuilt with fresh content at most once a minute, and right after a save in the admin panel. */
export const revalidate = 60;

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lawnguybradford.ca'),
  title: { template: '%s | The Lawn Guy Bradford', default: 'The Lawn Guy Bradford' },
  applicationName: 'The Lawn Guy Bradford',
  icons: { icon: '/favicon.ico' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#14321f',
};

export const generateStaticParams = () => LANGUAGES.map((lang) => ({ lang }));

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

/** next.config.ts sends /services here as /en/services. French pages keep their /fr. */
export default async function PublicLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  // The scripts set the theme and the tour mode on <html> before React starts.
  return (
    <html lang={HTML_LANG[lang]} className={archivo.variable} suppressHydrationWarning>
      <head>
        {/* Browsers that know this wait for the whole page before they show it, so a transition has its target. */}
        <link rel="expect" href="#page-end" blocking="render" />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <script dangerouslySetInnerHTML={{ __html: `${THEME_SCRIPT};${PAGE_MOTION_SCRIPT}` }} />
        {children}
        <span id="page-end" hidden />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }} />
      </body>
    </html>
  );
}
