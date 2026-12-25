import { JobPhoto } from '@/components/shared/JobPhoto';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';

/** Every service as a large picture that leads to its own page. The picture travels along (page-motion.ts). */
export function ServiceTiles({ services, lang }: Pick<Site, 'services' | 'lang'>) {
  return (
    <ul className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-12">
      {services.map(({ slug, data }, i) => (
        // Wide and narrow take turns, like the passes of a mower that overlap.
        <li
          key={slug}
          id={slug}
          className={i % 4 === 0 || i % 4 === 3 ? 'lg:col-span-7' : 'lg:col-span-5'}
        >
          <a href={localHref(lang, `/services/${slug}`)} className="group block rounded-xl">
            <JobPhoto
              job={data}
              sizes="(min-width: 1024px) 45rem, (min-width: 768px) 50vw, 100vw"
              className="aspect-[3/2] rounded-xl lg:aspect-auto lg:h-96"
            />
            <h2 className="display mt-5 text-3xl transition-colors group-hover:text-brand">
              {data.name}
            </h2>
            <p className="mt-2 max-w-prose text-lg text-ink-soft">
              {data.problem} <span className="font-semibold text-brand">{data.result}</span>
            </p>
          </a>
        </li>
      ))}
    </ul>
  );
}
