import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BeforeAfter } from '@/components/shared/BeforeAfter';
import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { JobPhoto } from '@/components/shared/JobPhoto';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { StructuredData } from '@/components/shared/StructuredData';
import { fill, localHref } from '@/lib/i18n';
import { buildMetadata } from '@/lib/metadata';
import { languageOf } from '@/lib/public-page';
import { getSite } from '@/lib/site-content';

type Props = { params: Promise<{ lang: string; slug: string }> };

async function read({ params }: Props) {
  const { slug } = await params;
  const lang = await languageOf({ params });
  const site = await getSite(lang);
  const service = site.services.find((item) => item.slug === slug)?.data;
  // A job that is no longer offered, or a typo
  if (!service) redirect(localHref(lang, '/services'));
  return { site, slug, service, path: `/services/${slug}` };
}

export const generateStaticParams = async () =>
  (await getSite('en')).services.map(({ slug }) => ({ slug }));

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { site, service, path } = await read(props);
  const title = fill(site.t.service.title, { service: service.name });
  const description = `${service.problem} ${service.result} ${service.quoteNote}`;
  return buildMetadata({ title, description }, path, site.lang);
}

/** One job and everything about it: how it looks, what is in it, how often, when, and what decides the price. */
export default async function ServicePage(props: Props) {
  const { site, slug, service, path } = await read(props);
  const { services, seasons, settings, lang, t } = site;
  const say = t.service;
  const tip = say.tips[slug];
  const when = seasons.flatMap(({ slug: season, data }) =>
    data.services
      .filter(({ serviceSlug }) => serviceSlug === slug)
      .map(({ detail }) => ({ season, label: data.label, months: data.months, detail })),
  );

  return (
    <Shell site={site} path={path}>
      <StructuredData
        data={{
          '@type': 'Service',
          name: service.name,
          description: service.result,
          provider: { '@type': 'HomeAndConstructionBusiness', name: settings.businessName },
          areaServed: { '@type': 'City', name: `${settings.serviceArea}, Ontario` },
        }}
      />
      <section className="mown grid lg:grid-cols-[1fr_1.5fr]">
        <div
          data-move="copy"
          className="flex flex-col justify-center px-5 pb-10 pt-[calc(var(--nav-space)+2rem)] sm:px-8 lg:min-h-[38rem] lg:pb-16 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:pr-12"
        >
          <p>
            <a
              href={localHref(lang, '/services')}
              className="inline-block py-1 font-semibold text-paper/85 underline decoration-paper/40 underline-offset-4 hover:text-paper"
            >
              {say.all}
            </a>
          </p>
          <h1 className="display mt-3 text-[clamp(2.4rem,1.4rem+3.6vw,4rem)]">{service.name}</h1>
          <p className="mt-5 text-lg text-paper/85">{service.problem}</p>
          <p className="mt-2 text-lg font-semibold">{service.result}</p>
          <div className="mt-7">
            <LinkButton
              href={localHref(lang, `/contact?service=${slug}`)}
              variant="accent"
              size="lg"
            >
              {t.freeQuote}
            </LinkButton>
          </div>
        </div>
        {service.beforeImageSrc && service.afterImageSrc ? (
          <div data-move="photo" className="relative grid min-h-72 sm:min-h-[26rem]">
            <BeforeAfter
              alt={fill(t.beforeAfter.serviceAlt, { service: service.name })}
              beforeSrc={service.beforeImageSrc}
              afterSrc={service.afterImageSrc}
              beforeLabel={t.beforeAfter.before}
              afterLabel={t.beforeAfter.after}
              sliderLabel={t.beforeAfter.compare}
              eager
              shape="h-full"
            />
          </div>
        ) : null}
      </section>

      <Section labelledBy="get-title">
        <Container className="grid gap-14 lg:grid-cols-[1.35fr_1fr] lg:gap-20">
          <div>
            <h2 id="get-title" className="display text-3xl sm:text-5xl">
              {say.get}
            </h2>
            <ul className="mt-8 border-t border-line">
              {service.includes.map((item) => (
                <li key={item} className="border-b border-line py-4 text-xl font-medium">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-ink-muted">{say.pictures}</p>
          </div>
          <dl className="space-y-8 border-t-4 border-brand pt-6 text-lg lg:mt-20">
            <Fact name={say.often}>{service.freq}</Fact>
            <Fact name={say.price}>{service.quoteNote}</Fact>
            {when.length ? (
              <Fact name={say.when}>
                {when.map(({ season, label, months, detail }) => (
                  <span key={season} className="mt-1 block">
                    <strong className="font-semibold text-ink">{label}</strong> ({months}). {detail}
                    .
                  </span>
                ))}
              </Fact>
            ) : null}
            {tip ? <Fact name={say.know}>{tip}</Fact> : null}
          </dl>
        </Container>
      </Section>

      <Section tone="surface" labelledBy="others-title">
        <Container>
          <h2 id="others-title" className="display text-3xl sm:text-4xl">
            {say.others}
          </h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-5">
            {services
              .filter((item) => item.slug !== slug)
              .map(({ slug: other, data }) => (
                <li key={other}>
                  <a href={localHref(lang, `/services/${other}`)} className="group block">
                    <JobPhoto
                      job={data}
                      sizes="(min-width: 1024px) 15rem, 50vw"
                      className="aspect-[4/3] rounded-lg"
                    />
                    <span className="title mt-3 block text-lg transition-colors group-hover:text-brand">
                      {data.name}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </Container>
      </Section>

      <QuoteBand {...site} service={slug} />
    </Shell>
  );
}

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="title text-xl">{name}</dt>
      <dd className="mt-1 text-ink-soft">{children}</dd>
    </div>
  );
}
