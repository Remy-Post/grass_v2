import Image from 'next/image';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';

/** The services side by side, like passes of the mower. Opening one closes the others. */
export function ServiceLanes({ services, lang, t }: Pick<Site, 'services' | 'lang' | 't'>) {
  return (
    <Section id="services" labelledBy="services-title">
      <Container className="max-w-7xl">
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
                <Image
                  src={data.afterImageSrc}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="lane-photo"
                />
              ) : null}
              <span className="title text-xl lg:text-2xl">{data.name}</span>
            </summary>
            <div className="lane-body">
              <p className="title text-xl">{data.result}</p>
              <ul className="mt-3 grid gap-x-8 gap-y-1 text-paper/85 sm:grid-cols-2">
                {data.includes.map((item) => (
                  <li
                    key={item}
                    className="relative pl-4 before:absolute before:left-0 before:top-[0.7em] before:h-0.5 before:w-2 before:bg-accent"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-paper/85">
                <strong className="font-semibold text-paper">{data.freq}.</strong> {data.quoteNote}
              </p>
              <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2 font-semibold underline underline-offset-4">
                <a href="#quote" className="text-accent">
                  {t.lanes.ask}
                </a>
                <a href={localHref(lang, `/services#${slug}`)}>{t.lanes.compare}</a>
              </p>
            </div>
          </details>
        ))}
      </div>
    </Section>
  );
}
