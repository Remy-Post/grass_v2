import type { ReactNode } from 'react';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { getTextHref } from '@/lib/contact-href';
import type { Site } from '@/lib/site-content';
import { Footer } from './Footer';
import { Header } from './Header';
import { MownSignOff } from './MownSignOff';

type Props = {
  site: Site;
  /** The page's address in English, such as /services */
  path: string;
  children: ReactNode;
};

/** Everything around the content of a public page. */
export function Shell({ site, path, children }: Props) {
  const { settings, footerGroups, lang, t } = site;
  return (
    <>
      <Header site={site} path={path} />
      <main id="content">{children}</main>
      <Footer settings={settings} groups={footerGroups} lang={lang} t={t} />
      {settings.footerDotAnimation ? <MownSignOff words={t.footer.signOff} /> : null}
      <ChatWidget
        textHref={getTextHref(settings, t)}
        lang={lang}
        text={{ ...t.chat, textRemy: t.textRemy, emailRemy: t.emailRemy }}
      />
    </>
  );
}
