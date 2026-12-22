import { QuoteSection } from '@/components/contact/QuoteSection';
import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { PageIntro } from '@/components/shared/PageIntro';
import { QuoteSteps } from '@/components/shared/QuoteSteps';
import { Section } from '@/components/shared/Section';
import { buildMetadata } from '@/lib/metadata';
import { getSiteContent } from '@/lib/site-content';
import { pageCopy } from '@/lib/website-data';

export const metadata = buildMetadata('quoteVisit');

const FACTORS = [
  { title: 'Size and access', body: 'How big the yard is, and whether there are gates, slopes or tight spots.' },
  { title: 'How long the grass is', body: 'A very long lawn needs a slower first cut than one that is mowed often.' },
  { title: 'Cleanup', body: 'How many leaves or sticks there are, and whether you want them taken away.' },
  { title: 'How often I come', body: 'Weekly, every two weeks and one-time visits are priced differently.' },
  { title: 'Extras', body: 'Edging, seeding or a garden tidy can be part of the price or listed on their own.' },
];

export default async function QuoteVisitPage() {
  const content = await getSiteContent();
  return (
    <>
      <PageIntro
        title={pageCopy.quoteVisit.headline}
        body={pageCopy.quoteVisit.body}
        photo="/tour/mow-before-1600.webp"
        alt="A front lawn grown long, ready for a first cut"
      >
        <LinkButton href="#quote" variant="accent" size="lg">
          Ask for a visit
        </LinkButton>
      </PageIntro>

      <QuoteSteps steps={content.processSteps} title="How it goes" />

      <Section tone="surface" labelledBy="factors-title">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <h2 id="factors-title" className="display text-3xl sm:text-4xl">
              What changes the price
            </h2>
            <p className="mt-4 text-lg text-ink-soft">
              The visit is free and you do not have to say yes. If you want one cut and nothing else, that is what I
              price.
            </p>
          </div>
          <dl className="border-t border-line">
            {FACTORS.map(({ title, body }) => (
              <div key={title} className="grid gap-1 border-b border-line py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                <dt className="title text-lg">{title}</dt>
                <dd className="text-ink-soft">{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <QuoteSection {...content} />
    </>
  );
}
