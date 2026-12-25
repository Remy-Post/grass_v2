import { Container } from '@/components/shared/Container';
import { Photo } from '@/components/shared/Photo';
import { Section } from '@/components/shared/Section';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';

/** The home page only shows the way. Each of these pages has one thing to say. */
export function Signposts({ lang, t: { signposts } }: Pick<Site, 'lang' | 't'>) {
  return (
    <Section tone="surface" labelledBy="signposts-title">
      <Container>
        <h2 id="signposts-title" className="display text-3xl sm:text-5xl">
          {signposts.title}
        </h2>
        <ul className="mt-10 border-t border-line">
          {signposts.list.map(({ href, photo, title, body }) => (
            <li key={href}>
              <a
                href={localHref(lang, href)}
                className="group grid grid-cols-[1fr_6.5rem] items-center gap-x-5 border-b border-line py-5 sm:grid-cols-[1fr_12rem] lg:grid-cols-[1.25fr_1fr_16rem] lg:gap-x-12 lg:py-6"
              >
                <span className="display text-2xl transition-colors group-hover:text-brand sm:text-3xl lg:text-4xl">
                  {title}
                </span>
                <span className="col-start-1 mt-1.5 text-ink-soft lg:col-start-2 lg:mt-0 lg:text-lg">
                  {body}
                </span>
                <span className="relative col-start-2 row-span-2 row-start-1 aspect-[4/3] overflow-hidden rounded-lg sm:aspect-video lg:col-start-3 lg:row-span-1">
                  <Photo
                    src={photo}
                    alt=""
                    sizes="(min-width: 1024px) 16rem, (min-width: 640px) 12rem, 6.5rem"
                    className="transition-transform duration-500 ease-(--ease) group-hover:scale-105"
                  />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
