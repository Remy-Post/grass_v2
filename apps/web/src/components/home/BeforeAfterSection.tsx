import type { Transformation } from '@lawnguy/brand';
import type { Messages } from '@/messages';
import { BeforeAfter } from '@/components/shared/BeforeAfter';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';

export function BeforeAfterSection({ data, t }: Pick<Transformation, 'data'> & { t: Messages }) {
  if (!data.beforeImageSrc || !data.afterImageSrc) return null;
  return (
    <Section tone="surface" labelledBy="before-after-title">
      <Container className="max-w-7xl">
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr] lg:items-end lg:gap-16">
          <h2 id="before-after-title" className="display text-3xl sm:text-5xl">
            {data.title} {data.emphasis}
          </h2>
          <p className="max-w-prose text-lg text-ink-soft">{data.subtitle}</p>
        </div>
        <BeforeAfter
          alt={t.beforeAfter.lawnAlt}
          beforeSrc={data.beforeImageSrc}
          afterSrc={data.afterImageSrc}
          beforeLabel={data.beforeLabel || t.beforeAfter.before}
          afterLabel={data.afterLabel || t.beforeAfter.after}
          sliderLabel={t.beforeAfter.compare}
          sizes="(min-width: 1280px) 76rem, 100vw"
          followScroll
          className="mt-8 aspect-[4/3] sm:aspect-[16/9]"
        />
      </Container>
    </Section>
  );
}
