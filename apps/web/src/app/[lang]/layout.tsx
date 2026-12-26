import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { LANGUAGES } from '@lawnguy/brand';
import { HelpProvider } from '@/components/shared/Trouble';
import { archivo } from '@/lib/font';
import { getTextHref } from '@/lib/contact-href';
import { HTML_LANG, isLanguage, localHref } from '@/lib/i18n';
import { NAV_MOTION_SCRIPT } from '@/lib/nav-motion';
import { PAGE_MOTION_SCRIPT, SPECULATION_RULES } from '@/lib/page-motion';
import { getSite } from '@/lib/site-content';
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

/** Keeps the offline page ready (app/sw.js). It waits until the page is done, so it never slows one down. */
const OFFLINE_SCRIPT =
  process.env.NODE_ENV === 'production'
    ? "navigator.serviceWorker&&addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}))"
    : '';

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

/** next.config.ts sends /services here as /en/services. French pages keep their /fr. */
export default async function PublicLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLanguage(lang)) notFound();
  const { settings, t } = await getSite(lang);
  // The scripts set the theme and the tour mode on <html> before React starts.
  return (
    <html lang={HTML_LANG[lang]} className={archivo.variable} suppressHydrationWarning>
      <head>
        {/* Browsers that know this wait for the whole page before they show it, so a transition has its target. */}
        <link rel="expect" href="#page-end" blocking="render" />
        {/* Counts visits without cookies, on our own server. Caddy serves /_a/ (infra/Caddyfile). */}
        {process.env.NODE_ENV === 'production' && <script defer src="/_a/a.js" />}
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `${THEME_SCRIPT};${NAV_MOTION_SCRIPT};${PAGE_MOTION_SCRIPT};${OFFLINE_SCRIPT}`,
          }}
        />
        <HelpProvider
          help={{
            text: { ...t.trouble, home: t.missing.home, textRemy: t.textRemy },
            homeHref: localHref(lang, '/'),
            textHref: getTextHref(settings, t),
          }}
        >
          {children}
        </HelpProvider>
        <span id="page-end" hidden />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: SPECULATION_RULES }} />
      </body>
    </html>
  );
}
