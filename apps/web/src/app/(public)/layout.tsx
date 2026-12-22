import { ChatWidget } from '@/components/chat/ChatWidget';
import { Footer } from '@/components/shared/Footer';
import { FooterDotGrid } from '@/components/shared/FooterDotGrid';
import { Header } from '@/components/shared/Header';
import { getTextHref } from '@/lib/contact-href';
import { getSiteContent } from '@/lib/site-content';
import { THEME_SCRIPT } from '@/lib/theme';

/** Pages are rebuilt with fresh content at most once a minute, and right after a save in the admin panel. */
export const revalidate = 60;

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const content = await getSiteContent();
  const button = content.ctaBlocks.find((block) => block.slug === 'mobile-sticky')?.data.buttonLabel;
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      <Header navItems={content.navItems} settings={content.settings} quoteLabel={button || 'Get a quote'} />
      <main id="content">{children}</main>
      <Footer settings={content.settings} groups={content.footerGroups} />
      {content.settings.footerDotAnimation ? <FooterDotGrid /> : null}
      <ChatWidget textHref={getTextHref(content.settings)} />
    </>
  );
}
