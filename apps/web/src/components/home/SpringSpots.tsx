import Image from 'next/image';
import { LinkButton } from '@/components/shared/Button';
import { fill } from '@/lib/i18n';
import { nextSpring } from '@/lib/season';
import type { Messages } from '@/messages';

export function SpringSpots({ t: { spring } }: { t: Messages }) {
  return (
    <section aria-labelledby="spring-title" className="grid bg-surface-alt lg:grid-cols-2">
      <div className="relative min-h-64 sm:min-h-80 lg:min-h-[30rem]">
        <Image
          src="/tour/spring-before-1600.webp"
          alt={spring.alt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col items-start justify-center px-5 py-14 sm:px-8 lg:px-14 lg:pr-[max(2rem,calc((100vw-72rem)/2))]">
        <h2 id="spring-title" className="display text-3xl sm:text-4xl">
          {fill(spring.title, { year: String(nextSpring()) })}
        </h2>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{spring.body}</p>
        <LinkButton href="#quote" variant="accent" size="lg" className="mt-7">
          {spring.button}
        </LinkButton>
      </div>
    </section>
  );
}
