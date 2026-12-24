import { BeforeAfter } from '@/components/shared/BeforeAfter';
import { Container } from '@/components/shared/Container';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { fill, localHref } from '@/lib/i18n';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage(
  '/before-and-after',
  (lang) => messages[lang].results,
);
export { generateMetadata };

/** The pictures do the talking here. */
export default async function BeforeAndAfterPage(props: LangProps) {
  const site = await siteFor(props);
  const { services, lang, t } = site;
  const yard = site.transformations[0]?.data;
  return (
    <Shell site={site} path="/before-and-after">
      <section className="mown pb-16 sm:pb-24">
        <Container className="pt-[calc(var(--nav-space)+2.5rem)]">
          <div
            data-move="copy"
            className="grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:items-end lg:gap-16"
          >
            <h1 className="display text-[clamp(2.6rem,1.4rem+5vw,5.5rem)]">
              {yard ? `${yard.title} ${yard.emphasis}` : t.results.title}
            </h1>
            {yard ? <p className="max-w-prose text-lg text-paper/85">{yard.subtitle}</p> : null}
          </div>
          {yard?.beforeImageSrc && yard.afterImageSrc ? (
            <div data-move="photo" className="mt-10">
              <BeforeAfter
                alt={t.beforeAfter.lawnAlt}
                beforeSrc={yard.beforeImageSrc}
                afterSrc={yard.afterImageSrc}
                beforeLabel={yard.beforeLabel || t.beforeAfter.before}
                afterLabel={yard.afterLabel || t.beforeAfter.after}
                sliderLabel={t.beforeAfter.compare}
                sizes="(min-width: 1280px) 76rem, 100vw"
                eager
                shape="aspect-[4/3] rounded-xl sm:aspect-video"
              />
            </div>
          ) : null}
        </Container>
      </section>

      <Section>
        <Container className="space-y-20 sm:space-y-28">
          {services.map(({ slug, data }) =>
            data.beforeImageSrc && data.afterImageSrc ? (
              <article
                key={slug}
                id={slug}
                className="group grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-12"
              >
                <BeforeAfter
                  alt={fill(t.beforeAfter.serviceAlt, { service: data.name })}
                  beforeSrc={data.beforeImageSrc}
                  afterSrc={data.afterImageSrc}
                  beforeLabel={t.beforeAfter.before}
                  afterLabel={t.beforeAfter.after}
                  sliderLabel={`${t.beforeAfter.compare}: ${data.name}`}
                  sizes="(min-width: 1024px) 55rem, 100vw"
                  followScroll
                  shape="aspect-[4/3] rounded-xl sm:aspect-video"
                  className="lg:col-span-9 lg:group-even:order-2"
                />
                <div className="lg:col-span-3 lg:pb-2">
                  <h2 className="display text-3xl">{data.name}</h2>
                  <p className="mt-3 text-lg text-ink-soft">{data.result}</p>
                  <a
                    href={localHref(lang, `/services/${slug}`)}
                    className="mt-3 inline-block py-1 font-semibold text-brand underline underline-offset-4"
                  >
                    {t.results.more}
                    <span className="sr-only">: {data.name}</span>
                  </a>
                </div>
              </article>
            ) : null,
          )}
        </Container>
      </Section>

      <QuoteBand {...site} />
    </Shell>
  );
}
