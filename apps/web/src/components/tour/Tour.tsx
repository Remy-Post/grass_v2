import type { ReactNode } from 'react';
import type { Service } from '@lawnguy/brand';
import { LinkButton } from '@/components/shared/Button';
import { getTextHref } from '@/lib/contact-href';
import type { SiteContent } from '@/lib/site-content';
import { TOUR_MODE_SCRIPT } from './mode';
import type { Stop } from './path';
import { TourStage } from './TourStage';

type Props = Pick<SiteContent, 'settings' | 'services' | 'ctaBlocks'>;

/** How far to scroll while a job is done, in hundredths of the screen height. */
const HOLD: Record<Stop, number> = { arrive: 25, mow: 120, edge: 75, leaves: 85, garden: 75, home: 20 };

const JOBS: { stop: Stop; service: Service['slug']; title: string; body: string; alt: [string, string] }[] = [
  {
    stop: 'mow',
    service: 'mowing',
    title: 'The long grass comes down first.',
    body: 'I cut at a healthy height, trim around the trees and posts, and blow the walks clean. Every week, every two weeks, or just once.',
    alt: ['A front lawn grown knee-high, with weeds and seed heads', 'The same lawn freshly mowed in straight stripes'],
  },
  {
    stop: 'edge',
    service: 'trimming-edging',
    title: 'Then the edges go straight.',
    body: 'A clean line along the driveway is what people notice from the street. I trim the borders and clear the clippings off the pavement.',
    alt: ['Grass creeping over the edge of a driveway', 'The same driveway with a sharp, straight lawn edge'],
  },
  {
    stop: 'leaves',
    service: 'leaf-cleanup',
    title: 'In fall, I clear the leaves.',
    body: 'A thick layer of leaves smothers the lawn under it. I take them off the grass and blow the driveway and walks clean.',
    alt: ['A lawn buried in fallen maple leaves', 'The same lawn cleared of leaves in October'],
  },
  {
    stop: 'garden',
    service: 'garden-maintenance',
    title: 'The garden beds get a tidy too.',
    body: 'Light work by hand: pulling what should not be there, trimming back, cleaning up the border. I leave the big landscaping to landscapers.',
    alt: ['An overgrown garden bed with dried flowers', 'The same bed trimmed, tidy and freshly mulched'],
  },
];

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
      <source type="image/avif" srcSet={`/tour/${name}-1600.avif 1600w, /tour/${name}-2560.avif 2560w`} sizes="100vw" />
      <img src={`/tour/${name}-1600.webp`} alt={alt} loading={loading} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
    </picture>
  );
}

function StopSection({ stop, still, children }: { stop: Stop; still?: ReactNode; children: ReactNode }) {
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
        <div className="tour-copy">{children}</div>
      </div>
    </section>
  );
}

export function Tour({ settings, services, ctaBlocks }: Props) {
  const hero = ctaBlocks.find((block) => block.slug === 'hero')?.data;
  const quoteLabel = hero?.buttonLabel || 'Get a free quote';
  const textHref = getTextHref(settings);
  const actions = (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <LinkButton href="#quote" variant="accent" size="lg">
        {quoteLabel}
      </LinkButton>
      <LinkButton href={textHref} variant="on-photo" size="lg">
        Text Remy
      </LinkButton>
    </div>
  );

  return (
    <div className="tour">
      <script dangerouslySetInnerHTML={{ __html: TOUR_MODE_SCRIPT }} />
      <TourStage>
        <div className="tour-poster">
          <Picture name="arrive-before" alt="" eager />
          <div className="tour-poster-finished">
            <Picture name="arrive-after" alt="A two-storey brick home with a freshly mowed front lawn" />
          </div>
        </div>
      </TourStage>

      <div className="tour-stops">
        <StopSection stop="arrive">
          <h1 id="tour-arrive-title" className="display tour-heading">
            {hero?.headline || settings.heroTitle} {hero ? hero.emphasis : settings.heroEmphasis}
          </h1>
          <p className="mt-4 max-w-xl text-lg text-paper/90">{hero?.body || settings.heroBody}</p>
          {actions}
          <p className="tour-live-only mt-5 text-sm text-paper/80">
            <span className="hidden [@media(hover:hover)]:inline">Move your mouse over the long grass to mow it. </span>
            Scroll to walk the yard, or{' '}
            <a href="#services" className="font-semibold underline underline-offset-4">
              skip the tour
            </a>
            .
          </p>
        </StopSection>

        {JOBS.map(({ stop, service, title, body, alt }) => {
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
                <a href={`#${service}`} className="font-semibold text-accent underline underline-offset-4">
                  What {offered.data.name.toLowerCase()} includes
                </a>
              </p>
            </StopSection>
          );
        })}

        <StopSection
          stop="home"
          still={<Picture name="home-after" alt="A striped back lawn in warm evening light" />}
        >
          <h2 id="tour-home-title" className="display tour-heading">
            Then you come home to this.
          </h2>
          <p className="mt-4 text-lg text-paper/90">
            Tell me about your yard. I come and take a look, then text you a clear price.
          </p>
          {actions}
          <p className="mt-5 text-sm text-paper/80">This tour shows an example yard, not a customer&apos;s home.</p>
        </StopSection>
      </div>
    </div>
  );
}
