import { QuoteSection } from '@/components/contact/QuoteSection';
import { BeforeAfter } from '@/components/shared/BeforeAfter';
import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { PageIntro } from '@/components/shared/PageIntro';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { fill } from '@/lib/i18n';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/services', 'services');
export { generateMetadata };

export default async function ServicesPage(props: LangProps) {
  const site = await siteFor(props);
  const { services, seasons, addOns, copy, t } = site;
  const say = t.services;
  return (
    <Shell site={site} path="/services">
      <PageIntro
        title={copy.services.headline}
        body={copy.services.body}
        photo="/tour/mow-after-1600.webp"
        alt={say.photoAlt}
      >
        <LinkButton href="#quote" variant="accent" size="lg">
          {t.freeQuote}
        </LinkButton>
      </PageIntro>

      <Section>
        <Container className="max-w-7xl space-y-20">
          {services.map(({ slug, data }) => (
            <article
              key={slug}
              id={slug}
              className="group grid items-center gap-8 lg:grid-cols-12 lg:gap-12"
            >
              {data.beforeImageSrc && data.afterImageSrc ? (
                <BeforeAfter
                  alt={fill(t.beforeAfter.serviceAlt, { service: data.name })}
                  beforeSrc={data.beforeImageSrc}
                  afterSrc={data.afterImageSrc}
                  beforeLabel={t.beforeAfter.before}
                  afterLabel={t.beforeAfter.after}
                  sliderLabel={t.beforeAfter.compare}
                  className="lg:col-span-7 lg:group-even:order-2"
                />
              ) : null}
              <div className="lg:col-span-5">
                <h2 className="display text-3xl">{data.name}</h2>
                <p className="mt-3 text-lg">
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
          <p className="text-ink-muted">{say.pictures}</p>
        </Container>
      </Section>

      <Section tone="surface" labelledBy="seasons-title">
        <Container>
          <h2 id="seasons-title" className="display text-3xl sm:text-4xl">
            {say.seasons}
          </h2>
          <div className="mt-10 grid gap-10 md:grid-cols-3">
            {seasons.map(({ slug, data }) => (
              <section
                key={slug}
                aria-labelledby={`season-${slug}`}
                className="border-t-4 border-brand pt-4"
              >
                <h3 id={`season-${slug}`} className="title text-2xl">
                  {data.label} <span className="font-normal text-ink-muted">{data.months}</span>
                </h3>
                <p className="mt-2 text-ink-soft">{data.intro}</p>
                <ul className="mt-4 space-y-2">
                  {data.services.map(({ serviceSlug, detail }) => (
                    <li key={serviceSlug}>
                      <a
                        href={`#${serviceSlug}`}
                        className="font-semibold underline decoration-line decoration-2 underline-offset-4 hover:decoration-brand"
                      >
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
              {fill(say.addOns, {
                list: addOns.map(({ data }) => data.label.toLowerCase()).join(', '),
              })}
            </p>
          ) : null}
        </Container>
      </Section>

      <QuoteSection {...site} />
    </Shell>
  );
}
