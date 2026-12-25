import { Container } from '@/components/shared/Container';
import { LinkButton } from '@/components/shared/Button';
import { Photo } from '@/components/shared/Photo';
import { Section } from '@/components/shared/Section';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';

/** The services side by side, like passes of the mower. Opening one closes the others. */
export function ServiceLanes({ services, lang, t }: Pick<Site, 'services' | 'lang' | 't'>) {
  return (
    <Section id="services" labelledBy="services-title">
      <Container>
        <h2 id="services-title" className="display text-3xl sm:text-5xl">
          {t.lanes.title}
        </h2>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{t.lanes.body}</p>
      </Container>
      <div className="lanes mx-auto mt-10 max-w-7xl lg:px-8">
        {services.map(({ slug, data }, i) => (
          <details key={slug} id={slug} name="services" className="lane" open={i === 0}>
            <summary className="lane-name">
              {data.afterImageSrc ? (
                <Photo src={data.afterImageSrc} alt="" sizes="(min-width: 1024px) 50vw, 100vw" />
              ) : null}
              <span className="title text-xl lg:text-2xl">{data.name}</span>
            </summary>
            <div className="lane-body">
              <p className="title text-xl">{data.result}</p>
              <p className="mt-2 max-w-prose text-lg text-paper/85">{data.problem}</p>
              <p className="mt-2 font-semibold">{data.freq}</p>
              <p className="mt-5 flex flex-wrap items-center gap-3">
                <LinkButton href={localHref(lang, `/services/${slug}`)} variant="on-photo">
                  {t.lanes.more}
                </LinkButton>
                <LinkButton href={localHref(lang, `/contact?service=${slug}`)} variant="accent">
                  {t.lanes.ask}
                </LinkButton>
              </p>
            </div>
          </details>
        ))}
      </div>
    </Section>
  );
}
