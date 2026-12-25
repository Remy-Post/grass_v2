import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { PageIntro } from '@/components/shared/PageIntro';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { getTextHref } from '@/lib/contact-href';
import { fill } from '@/lib/i18n';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage('/service-area', (lang) => messages[lang].area);
export { generateMetadata };

/** Answers one question: do you come to my street? */
export default async function ServiceAreaPage(props: LangProps) {
  const site = await siteFor(props);
  const { settings, t } = site;
  const say = t.area;
  return (
    <Shell site={site} path="/service-area">
      <PageIntro
        title={fill(say.heading, { area: settings.serviceArea })}
        body={say.body}
        photo="/tour/arrive-after-1600.webp"
        alt={say.photoAlt}
      />

      <Section labelledBy="why-title">
        <Container>
          <h2 id="why-title" className="display text-3xl sm:text-5xl">
            {say.why}
          </h2>
          <dl className="mt-10 grid gap-10 md:grid-cols-3">
            {say.points.map(({ title, body }) => (
              <div key={title} className="border-t-4 border-brand pt-4">
                <dt className="title text-2xl">{title}</dt>
                <dd className="mt-2 text-lg text-ink-soft">{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <Section tone="surface" labelledBy="outside-title">
        <Container className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
          <div>
            <h2 id="outside-title" className="display text-3xl sm:text-4xl">
              {say.outside}
            </h2>
            <p className="mt-4 text-lg text-ink-soft">{say.outsideBody}</p>
          </div>
          <div className="lg:justify-self-end">
            <LinkButton href={getTextHref(settings, t)} size="lg">
              {t.textRemy}
            </LinkButton>
          </div>
        </Container>
      </Section>

      <QuoteBand {...site} />
    </Shell>
  );
}
