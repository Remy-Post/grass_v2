import type { Faq } from '@lawnguy/brand';
import { Container } from './Container';
import { RevealHash } from './RevealHash';
import { Section } from './Section';

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <Section id="faq" labelledBy="faq-title">
      <Container className="grid gap-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16">
        <h2 id="faq-title" className="display text-3xl sm:text-4xl">
          Questions people ask me
        </h2>
        <div className="border-t border-line">
          {faqs.map(({ slug, data }) => (
            <details key={slug} id={`faq-${slug}`} className="group scroll-mt-24 border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-semibold hover:text-brand [&::-webkit-details-marker]:hidden">
                {data.question}
                <span aria-hidden className="relative size-4 shrink-0">
                  <span className="absolute inset-x-0 top-[7px] h-0.5 bg-current" />
                  <span className="absolute inset-x-0 top-[7px] h-0.5 rotate-90 bg-current transition-transform group-open:rotate-0" />
                </span>
              </summary>
              <p className="max-w-prose pb-5 text-ink-soft">{data.answer}</p>
            </details>
          ))}
        </div>
      </Container>
      <RevealHash />
    </Section>
  );
}
