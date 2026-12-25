import { PlainPage } from '@/components/shared/PlainPage';
import { Shell } from '@/components/shared/Shell';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage('/terms', (lang) => messages[lang].terms);
export { generateMetadata };

export default async function TermsPage(props: LangProps) {
  const site = await siteFor(props);
  return (
    <Shell site={site} path="/terms">
      <PlainPage settings={site.settings} {...site.t.terms} />
    </Shell>
  );
}
