import { QuoteSection } from '@/components/contact/QuoteSection';
import { LinkButton } from '@/components/shared/Button';
import { FaqSection } from '@/components/shared/FaqSection';
import { PageIntro } from '@/components/shared/PageIntro';
import { getTextHref, hasPublicPhoneNumber } from '@/lib/contact-href';
import { buildMetadata } from '@/lib/metadata';
import { getSiteContent } from '@/lib/site-content';
import { pageCopy } from '@/lib/website-data';

export const metadata = buildMetadata('contact');

export default async function ContactPage() {
  const content = await getSiteContent();
  const { settings, faqs } = content;
  return (
    <>
      <PageIntro
        title={pageCopy.contact.headline}
        body={pageCopy.contact.body}
        photo="/tour/edge-after-1600.webp"
        alt="A sharp lawn edge along a driveway"
      >
        <LinkButton href="#quote" variant="accent" size="lg">
          Fill in the form
        </LinkButton>
        <LinkButton href={getTextHref(settings)} variant="on-photo" size="lg">
          {hasPublicPhoneNumber(settings) ? `Text ${settings.phoneDisplay}` : 'Email Remy'}
        </LinkButton>
      </PageIntro>
      <QuoteSection {...content} />
      <FaqSection faqs={faqs} />
    </>
  );
}
