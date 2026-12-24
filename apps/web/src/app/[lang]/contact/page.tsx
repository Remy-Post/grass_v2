import { QuoteSection } from '@/components/contact/QuoteSection';
import { LinkButton } from '@/components/shared/Button';
import { FaqSection } from '@/components/shared/FaqSection';
import { PageIntro } from '@/components/shared/PageIntro';
import { Shell } from '@/components/shared/Shell';
import { getTextHref, hasPublicPhoneNumber } from '@/lib/contact-href';
import { fill } from '@/lib/i18n';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/contact', 'contact');
export { generateMetadata };

export default async function ContactPage(props: LangProps) {
  const site = await siteFor(props);
  const { settings, copy, t } = site;
  return (
    <Shell site={site} path="/contact">
      <PageIntro
        title={copy.contact.headline}
        body={copy.contact.body}
        photo="/tour/edge-after-1600.webp"
        alt={t.contact.photoAlt}
      >
        <LinkButton href="#quote" variant="accent" size="lg">
          {t.contact.form}
        </LinkButton>
        <LinkButton href={getTextHref(settings, t)} variant="on-photo" size="lg">
          {hasPublicPhoneNumber(settings)
            ? fill(t.contact.text, { phone: settings.phoneDisplay })
            : t.emailRemy}
        </LinkButton>
      </PageIntro>
      <QuoteSection {...site} />
      <FaqSection {...site} />
    </Shell>
  );
}
