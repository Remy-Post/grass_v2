import { QuoteSection } from '@/components/contact/QuoteSection';
import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { OwnerSection } from '@/components/shared/OwnerSection';
import { PageIntro } from '@/components/shared/PageIntro';
import { Section } from '@/components/shared/Section';
import { buildMetadata } from '@/lib/metadata';
import { getSiteContent } from '@/lib/site-content';
import { pageCopy } from '@/lib/website-data';

export const metadata = buildMetadata('about');

const STANDARDS = [
  {
    title: 'Cut, trim, blow, check',
    body: 'Every standard mow ends with trimmed edges, clean pavement and a last look around.',
  },
  {
    title: 'It is in writing',
    body: 'After I see the yard, I text you what is included and what it costs. We both have it to look back on.',
  },
  {
    title: 'I will not mow a soaked lawn',
    body: 'It tears the grass and leaves ruts. If the weather is wrong, I move your visit to the next good day.',
  },
  {
    title: 'Missed spots get fixed',
    body: 'Tell me, and I come back within 48 hours when the weather allows.',
  },
];

export default async function AboutPage() {
  const content = await getSiteContent();
  const { settings, benefits } = content;
  return (
    <>
      <PageIntro
        title={pageCopy.about.headline}
        body={pageCopy.about.body}
        photo="/tour/arrive-after-1600.webp"
        alt="A brick home with a freshly mowed front lawn"
      >
        <LinkButton href="#quote" variant="accent" size="lg">
          Get a free quote
        </LinkButton>
      </PageIntro>

      <OwnerSection benefits={benefits} />

      <Section labelledBy="standards-title">
        <Container>
          <h2 id="standards-title" className="display text-3xl sm:text-4xl">
            What you can count on
          </h2>
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {STANDARDS.map(({ title, body }) => (
              <div key={title} className="border-t-4 border-brand pt-4">
                <dt className="title text-xl">{title}</dt>
                <dd className="mt-2 text-ink-soft">{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <Section id="service-area" tone="surface" labelledBy="area-title">
        <Container className="grid gap-6 lg:grid-cols-2 lg:gap-16">
          <h2 id="area-title" className="display text-3xl sm:text-4xl">
            Why only {settings.serviceArea}?
          </h2>
          <div className="space-y-4 text-lg text-ink-soft">
            <p>
              Less driving means more time on your lawn, and it is easier for me to come back when the weather
              changes the plan.
            </p>
            <p>If you live just outside the area, send me a text anyway. I will tell you honestly if I can help.</p>
          </div>
        </Container>
      </Section>

      <Section labelledBy="photos-title">
        <Container className="grid gap-6 lg:grid-cols-2 lg:gap-16">
          <h2 id="photos-title" className="display text-3xl sm:text-4xl">
            About the pictures on this site
          </h2>
          <p className="text-lg text-ink-soft">
            They are examples made to show what each job looks like. They are not photos of a customer&apos;s yard. I
            will add real ones this season, and only when the owner says yes.
          </p>
        </Container>
      </Section>

      <QuoteSection {...content} />
    </>
  );
}
