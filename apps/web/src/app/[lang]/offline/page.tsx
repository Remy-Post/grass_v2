import { LinkButton } from '@/components/shared/Button';
import { Scene } from '@/components/shared/Scene';
import { Shell } from '@/components/shared/Shell';
import { getTextHref, hasPublicPhoneNumber } from '@/lib/contact-href';
import { fill } from '@/lib/i18n';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage(
  '/offline',
  (lang) => ({ title: messages[lang].offline.title, description: messages[lang].offline.body }),
  { unlisted: true },
);
export { generateMetadata };

/** The service worker (app/sw.js) keeps this page in the browser and shows it in place of a page it cannot load. */
export default async function OfflinePage(props: LangProps) {
  const site = await siteFor(props);
  const { settings, t } = site;
  const say = t.offline;
  return (
    <Shell site={site} path={null} bare>
      <script
        dangerouslySetInnerHTML={{ __html: "addEventListener('online',()=>location.reload())" }}
      />
      <Scene title={say.heading} body={say.body} word={say.scene}>
        <div className="flex flex-wrap gap-3">
          {/* An empty address loads this one again, also while the page's own scripts are missing. */}
          <LinkButton href="" size="lg">
            {t.trouble.again}
          </LinkButton>
          <LinkButton href={getTextHref(settings, t)} variant="secondary" size="lg">
            {t.textRemy}
          </LinkButton>
          {hasPublicPhoneNumber(settings) ? (
            <LinkButton href={settings.phoneHref} variant="secondary" size="lg">
              {fill(say.call, { phone: settings.phoneDisplay })}
            </LinkButton>
          ) : null}
        </div>
      </Scene>
    </Shell>
  );
}
