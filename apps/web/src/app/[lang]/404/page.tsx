import { LinkButton } from '@/components/shared/Button';
import { Scene } from '@/components/shared/Scene';
import { Shell } from '@/components/shared/Shell';
import { localHref } from '@/lib/i18n';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage(
  '/404',
  (lang) => ({ title: messages[lang].missing.title, description: messages[lang].missing.body }),
  { unlisted: true },
);
export { generateMetadata };

/**
 * Any address without a page ends up here (middleware.ts). It keeps the nav and shows the ways back.
 * Next's own not-found.tsx would be blank until its scripts have run, and would not know the language.
 */
export default async function MissingPage(props: LangProps) {
  const site = await siteFor(props);
  const { navItems, lang, t } = site;
  const say = t.missing;
  return (
    <Shell site={site} path={null} bare>
      <Scene title={say.heading} body={say.body} word={say.scene}>
        <ul className="flex flex-wrap items-center gap-x-7 gap-y-1">
          <li>
            <LinkButton href={localHref(lang, '/')} size="lg">
              {say.home}
            </LinkButton>
          </li>
          {navItems.map(({ slug, data }) => (
            <li key={slug}>
              <a
                href={localHref(lang, data.href)}
                className="title inline-block py-1.5 text-xl underline decoration-line decoration-2 underline-offset-[6px] transition-colors hover:text-brand hover:decoration-brand"
              >
                {data.label}
              </a>
            </li>
          ))}
        </ul>
      </Scene>
    </Shell>
  );
}
