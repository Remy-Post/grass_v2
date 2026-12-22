import type { Benefit } from '@lawnguy/brand';
import { pageCopy } from '@/lib/website-data';
import { Container } from './Container';
import { Section } from './Section';

export function OwnerSection({ benefits }: { benefits: Benefit[] }) {
  const { headline, body } = pageCopy.home.ownerNote;
  return (
    <Section tone="surface" labelledBy="owner-title">
      <Container className="grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <h2 id="owner-title" className="display text-3xl sm:text-5xl">
            {headline}
          </h2>
          <p className="mt-6 text-xl leading-relaxed sm:text-2xl sm:leading-relaxed">{body}</p>
        </div>
        <dl className="border-t border-line">
          {benefits.map(({ slug, data }) => (
            <div key={slug} className="border-b border-line py-4">
              <dt className="title text-lg">{data.title}</dt>
              <dd className="mt-1 text-ink-soft">{data.description}</dd>
            </div>
          ))}
        </dl>
      </Container>
    </Section>
  );
}
