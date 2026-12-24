import { LinkButton } from '@/components/shared/Button';
import { Photo } from '@/components/shared/Photo';
import { fill, localHref } from '@/lib/i18n';
import { nextSpring } from '@/lib/season';
import type { Site } from '@/lib/site-content';

export function SpringSpots({ lang, t: { spring } }: Pick<Site, 'lang' | 't'>) {
  return (
    <section aria-labelledby="spring-title" className="grid bg-surface-alt lg:grid-cols-2">
      <div className="relative min-h-64 sm:min-h-80 lg:min-h-[30rem]">
        <Photo
          src="/tour/spring-before-1600.webp"
          alt={spring.alt}
          sizes="(min-width: 1024px) 50vw, 100vw"
        />
      </div>
      <div className="flex flex-col items-start justify-center px-5 py-14 sm:px-8 lg:px-14 lg:pr-[max(2rem,calc((100vw-72rem)/2))]">
        <h2 id="spring-title" className="display text-3xl sm:text-4xl">
          {fill(spring.title, { year: String(nextSpring()) })}
        </h2>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{spring.body}</p>
        <LinkButton href={localHref(lang, '/contact')} variant="accent" size="lg" className="mt-7">
          {spring.button}
        </LinkButton>
      </div>
    </section>
  );
}
