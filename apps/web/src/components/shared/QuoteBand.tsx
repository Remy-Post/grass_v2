import { getTextHref } from '@/lib/contact-href';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';
import { LinkButton } from './Button';
import { Container } from './Container';
import { Section } from './Section';

type Props = Pick<Site, 'settings' | 'lang' | 't'> & {
  /** The service this page is about. The form picks it for the visitor. */
  service?: string;
};

/** Closes every page that is about the service, and leads to the form on the contact page. */
export function QuoteBand({ settings, lang, t, service }: Props) {
  const contact = service ? `/contact?service=${encodeURIComponent(service)}` : '/contact';
  return (
    <Section tone="mown" labelledBy="band-title">
      <Container className="grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
        <div>
          <h2 id="band-title" className="display text-4xl sm:text-6xl">
            {t.band.title}
          </h2>
          <p className="mt-5 max-w-prose text-lg text-paper/85">{t.band.body}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <LinkButton href={localHref(lang, contact)} variant="accent" size="lg">
            {t.freeQuote}
          </LinkButton>
          <LinkButton href={getTextHref(settings, t)} variant="on-photo" size="lg">
            {t.textRemy}
          </LinkButton>
        </div>
      </Container>
    </Section>
  );
}
