import type { ReactNode } from 'react';
import { LinkButton } from '@/components/shared/Button';
import { getTextHref } from '@/lib/contact-href';
import { fill, localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';
import { TOUR_MODE_SCRIPT } from './mode';
import type { Stop } from './path';
import { TourStage } from './TourStage';

/** How far to scroll while a job is done, in hundredths of the screen height. */
const HOLD: Record<Stop, number> = {
  arrive: 25,
  mow: 120,
  edge: 75,
  leaves: 85,
  garden: 75,
  home: 20,
};

/** The service each stop shows. Its words are in messages, under tour.jobs. */
const JOBS = [
  { stop: 'mow', service: 'mowing' },
  { stop: 'edge', service: 'trimming-edging' },
  { stop: 'leaves', service: 'leaf-cleanup' },
  { stop: 'garden', service: 'garden-maintenance' },
] as const;

function Picture({ name, alt, eager = false }: { name: string; alt: string; eager?: boolean }) {
  const loading = eager ? 'eager' : 'lazy';
  const tall = name.replace('-', '-tall-');
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 85/100)"
        type="image/avif"
        srcSet={`/tour/${tall}-720.avif 720w, /tour/${tall}-1080.avif 1080w`}
        // Phones start with the light copy, because the tour brings the sharp one a moment later.
        sizes="70vw"
      />
      <source media="(max-aspect-ratio: 85/100)" srcSet={`/tour/${tall}-1080.webp`} />
      <source
        type="image/avif"
        srcSet={`/tour/${name}-1600.avif 1600w, /tour/${name}-2560.avif 2560w`}
        sizes="100vw"
      />
      <img
        src={`/tour/${name}-1600.webp`}
        alt={alt}
        loading={loading}
        fetchPriority={eager ? 'high' : 'auto'}
        decoding="async"
      />
    </picture>
  );
}

type StopProps = { stop: Stop; still?: ReactNode; moves?: boolean; children: ReactNode };

function StopSection({ stop, still, moves = false, children }: StopProps) {
  return (
    <section
      id={`tour-${stop}`}
      className="tour-stop"
      data-stop={stop}
      aria-labelledby={`tour-${stop}-title`}
      style={{ '--hold': HOLD[stop] } as React.CSSProperties}
    >
      <div className="tour-frame">
        {still ? <div className="tour-still">{still}</div> : null}
        <div className="tour-copy" data-move={moves ? 'copy' : undefined}>
          {children}
        </div>
      </div>
    </section>
  );
}

export function Tour({
  settings,
  services,
  ctaBlocks,
  lang,
  t,
}: Pick<Site, 'settings' | 'services' | 'ctaBlocks' | 'lang' | 't'>) {
  const hero = ctaBlocks.find((block) => block.slug === 'hero')?.data;
  const quoteLabel = hero?.buttonLabel || t.freeQuote;
  const textHref = getTextHref(settings, t);
  const say = t.tour;
  const [beforeSkip, afterSkip] = say.scrollHint.split('{skip}');
  const actions = (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <LinkButton href={localHref(lang, '/contact')} variant="accent" size="lg">
        {quoteLabel}
      </LinkButton>
      <LinkButton href={textHref} variant="on-photo" size="lg">
        {t.textRemy}
      </LinkButton>
    </div>
  );

  return (
    <div className="tour">
      <script dangerouslySetInnerHTML={{ __html: TOUR_MODE_SCRIPT }} />
      <TourStage text={{ map: say.map, stops: say.stops }}>
        <div className="tour-poster">
          <Picture name="arrive-before" alt="" eager />
          <div className="tour-poster-finished">
            <Picture name="arrive-after" alt={say.posterAlt} />
          </div>
        </div>
      </TourStage>

      <div className="tour-stops">
        <StopSection stop="arrive" moves>
          <h1 id="tour-arrive-title" className="display tour-heading">
            {hero?.headline || settings.heroTitle} {hero ? hero.emphasis : settings.heroEmphasis}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-paper/90">{hero?.body || settings.heroBody}</p>
          {actions}
          <p className="tour-live-only mt-5 text-sm text-paper/80 max-sm:pr-16">
            <span className="hidden [@media(hover:hover)]:inline">{say.mowHint} </span>
            {beforeSkip}
            <a href="#services" className="font-semibold underline underline-offset-4">
              {say.skip}
            </a>
            {afterSkip}
          </p>
        </StopSection>

        {JOBS.map(({ stop, service }) => {
          const { title, body, alt } = say.jobs[stop];
          const offered = services.find((s) => s.slug === service);
          if (!offered) return null;
          return (
            <StopSection
              key={stop}
              stop={stop}
              still={
                <>
                  <Picture name={`${stop}-before`} alt={alt[0]} />
                  <Picture name={`${stop}-after`} alt={alt[1]} />
                </>
              }
            >
              <h2 id={`tour-${stop}-title`} className="display tour-heading">
                {title}
              </h2>
              <p className="mt-4 text-lg text-paper/90">{body}</p>
              <p className="mt-4">
                <a
                  href={localHref(lang, `/services/${service}`)}
                  className="font-semibold text-accent underline underline-offset-4"
                >
                  {fill(say.includes, {
                    service: lang === 'en' ? offered.data.name.toLowerCase() : offered.data.name,
                  })}
                </a>
              </p>
            </StopSection>
          );
        })}

        <StopSection stop="home" still={<Picture name="home-after" alt={say.home.alt} />}>
          <h2 id="tour-home-title" className="display tour-heading">
            {say.home.title}
          </h2>
          <p className="mt-4 text-lg text-paper/90">{say.home.body}</p>
          {actions}
          <p className="mt-5 text-sm text-paper/80">{say.home.note}</p>
        </StopSection>
      </div>
    </div>
  );
}
