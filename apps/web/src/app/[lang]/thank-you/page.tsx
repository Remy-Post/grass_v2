import { LinkButton } from '@/components/shared/Button';
import { PageIntro } from '@/components/shared/PageIntro';
import { QuoteSteps } from '@/components/shared/QuoteSteps';
import { Shell } from '@/components/shared/Shell';
import { getTextHref } from '@/lib/contact-href';
import { publicPage, type LangProps } from '@/lib/public-page';
import { thanksScript } from '@/lib/thanks';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage('/thank-you', (lang) => messages[lang].thanks, {
  unlisted: true,
});
export { generateMetadata };

/** Where the quote form goes once the request is in. */
export default async function ThankYouPage(props: LangProps) {
  const site = await siteFor(props);
  const { settings, processSteps, t } = site;
  const say = t.thanks;
  // Telling me about the yard is done, so the list starts with what I do next.
  const [, ...ahead] = processSteps.map(({ slug, data }) => ({ id: slug, ...data }));
  return (
    <Shell site={site} path="/thank-you">
      <PageIntro
        title={say.heading}
        titleId="thanks-title"
        body={say.body}
        photo="/tour/home-after-1600.webp"
        alt={say.photoAlt}
      >
        <LinkButton href={getTextHref(settings, t)} variant="on-photo" size="lg">
          {say.photos}
        </LinkButton>
      </PageIntro>
      <script dangerouslySetInnerHTML={{ __html: thanksScript('thanks-title', say.named) }} />
      <QuoteSteps
        title={say.next}
        steps={[{ id: 'read', title: say.first, description: say.firstBody }, ...ahead]}
      />
    </Shell>
  );
}
