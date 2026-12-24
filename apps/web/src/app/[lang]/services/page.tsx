import { ServiceTiles } from '@/components/services/ServiceTiles';
import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { PageIntro } from '@/components/shared/PageIntro';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { fill, localHref } from '@/lib/i18n';
import { seoWords } from '@/lib/metadata';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/services', (lang) => seoWords('services', lang));
export { generateMetadata };

/** Helps a visitor pick a job. What is in each job is on its own page. */
export default async function ServicesPage(props: LangProps) {
  const site = await siteFor(props);
  const { services, seasons, addOns, copy, lang, t } = site;
  const say = t.services;
  const offered = new Set(services.map(({ slug }) => slug));
  return (
    <Shell site={site} path="/services">
      <PageIntro
        title={copy.services.headline}
        body={copy.services.body}
        photo="/tour/mow-after-1600.webp"
        alt={say.photoAlt}
      >
        <LinkButton href={localHref(lang, '/contact')} variant="accent" size="lg">
          {t.freeQuote}
        </LinkButton>
      </PageIntro>

      <Section>
        <Container>
          <ServiceTiles services={services} lang={lang} />
          <p className="mt-14 text-ink-muted">{say.pictures}</p>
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
                  {data.services
                    .filter(({ serviceSlug }) => offered.has(serviceSlug))
                    .map(({ serviceSlug, detail }) => (
                      <li key={serviceSlug}>
                        <a
                          href={localHref(lang, `/services/${serviceSlug}`)}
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

      <QuoteBand {...site} />
    </Shell>
  );
}
