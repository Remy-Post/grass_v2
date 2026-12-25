import { PlainPage } from '@/components/shared/PlainPage';
import { Shell } from '@/components/shared/Shell';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage('/privacy', (lang) => messages[lang].privacy);
export { generateMetadata };

export default async function PrivacyPage(props: LangProps) {
  const site = await siteFor(props);
  return (
    <Shell site={site} path="/privacy">
      <PlainPage settings={site.settings} {...site.t.privacy} />
    </Shell>
  );
}
