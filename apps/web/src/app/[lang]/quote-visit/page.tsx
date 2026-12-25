import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { PageIntro } from '@/components/shared/PageIntro';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { QuoteSteps } from '@/components/shared/QuoteSteps';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { localHref } from '@/lib/i18n';
import { seoWords } from '@/lib/metadata';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/quote-visit', (lang) =>
  seoWords('quoteVisit', lang),
);
export { generateMetadata };

export default async function QuoteVisitPage(props: LangProps) {
  const site = await siteFor(props);
  const { copy, lang, t } = site;
  const say = t.quoteVisit;
  return (
    <Shell site={site} path="/quote-visit">
      <PageIntro
        title={copy.quoteVisit.headline}
        body={copy.quoteVisit.body}
        photo="/tour/mow-before-1600.webp"
        alt={say.photoAlt}
      >
        <LinkButton href={localHref(lang, '/contact')} variant="accent" size="lg">
          {say.ask}
        </LinkButton>
      </PageIntro>

      <QuoteSteps
        title={t.steps}
        steps={site.processSteps.map(({ slug, data }) => ({ id: slug, ...data }))}
      />

      <Section tone="surface" labelledBy="factors-title">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 id="factors-title" className="display text-3xl sm:text-4xl">
              {say.factors}
            </h2>
            <p className="mt-4 text-lg text-ink-soft">{say.factorsBody}</p>
          </div>
          <dl className="border-t border-line">
            {say.factorList.map(({ title, body }) => (
              <div
                key={title}
                className="grid gap-1 border-b border-line py-4 sm:grid-cols-[12rem_1fr] sm:gap-6"
              >
                <dt className="title text-lg">{title}</dt>
                <dd className="text-ink-soft">{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <QuoteBand {...site} />
    </Shell>
  );
}
