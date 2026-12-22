import { QuoteSection } from '@/components/contact/QuoteSection';
import { BeforeAfter } from '@/components/shared/BeforeAfter';
import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { PageIntro } from '@/components/shared/PageIntro';
import { Section } from '@/components/shared/Section';
import { buildMetadata } from '@/lib/metadata';
import { getSiteContent } from '@/lib/site-content';
import { pageCopy } from '@/lib/website-data';

export const metadata = buildMetadata('services');

export default async function ServicesPage() {
  const content = await getSiteContent();
  const { services, seasons, addOns } = content;
  return (
    <>
      <PageIntro
        title={pageCopy.services.headline}
        body={pageCopy.services.body}
        photo="/tour/mow-after-1600.webp"
        alt="A front lawn mowed in straight stripes"
      >
        <LinkButton href="#quote" variant="accent" size="lg">
          Get a free quote
        </LinkButton>
      </PageIntro>

      <Section>
        <Container className="max-w-7xl space-y-20">
          {services.map(({ slug, title, data }) => (
            <article key={slug} id={slug} className="group scroll-mt-24 grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
              {data.beforeImageSrc && data.afterImageSrc ? (
                <BeforeAfter
                  alt={`${data.name}: the same yard before and after`}
                  beforeSrc={data.beforeImageSrc}
                  afterSrc={data.afterImageSrc}
                  className="lg:col-span-7 lg:group-even:order-2"
                />
              ) : null}
              <div className="lg:col-span-5">
                <h2 className="display text-3xl">{data.name}</h2>
                <p className="mt-3 text-lg">
                  <span className="sr-only">{title}. </span>
                  {data.problem} <span className="font-semibold text-brand">{data.result}</span>
                </p>
                <ul className="mt-5 border-t border-line">
                  {data.includes.map((item) => (
                    <li key={item} className="border-b border-line py-2">
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-ink-soft">
                  <strong className="font-semibold text-ink">{data.freq}.</strong> {data.quoteNote}
                </p>
              </div>
            </article>
          ))}
          <p className="text-ink-muted">
            The pictures are examples. I will swap in photos of real Bradford yards, with the owners&apos; okay, as
            the season goes on.
          </p>
        </Container>
      </Section>

      <Section tone="surface" labelledBy="seasons-title">
        <Container>
          <h2 id="seasons-title" className="display text-3xl sm:text-4xl">
            What a yard needs, season by season
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {seasons.map(({ slug, data }) => (
              <section key={slug} aria-labelledby={`season-${slug}`} className="border-t-4 border-brand pt-4">
                <h3 id={`season-${slug}`} className="title text-2xl">
                  {data.label} <span className="font-normal text-ink-muted">{data.months}</span>
                </h3>
                <p className="mt-2 text-ink-soft">{data.intro}</p>
                <ul className="mt-4 space-y-2">
                  {data.services.map(({ serviceSlug, detail }) => (
                    <li key={serviceSlug}>
                      <a href={`#${serviceSlug}`} className="font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-brand">
                        {detail}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          {addOns.length ? (
            <p className="mt-12 text-lg text-ink-soft">
              You can add these to any visit: {addOns.map(({ data }) => data.label.toLowerCase()).join(', ')}.
            </p>
          ) : null}
        </Container>
      </Section>

      <QuoteSection {...content} />
    </>
  );
}
