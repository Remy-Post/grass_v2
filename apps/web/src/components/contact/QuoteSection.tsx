import type { SiteContent } from '@/lib/site-content';
import { getTextHref, hasPublicPhoneNumber } from '@/lib/contact-href';
import { isSpringSignUpSeason } from '@/lib/season';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { QuoteForm } from './QuoteForm';

/** The quote form with the other ways to reach Remy. It closes every page that is about the service. */
export function QuoteSection({ settings, ctaBlocks }: Pick<SiteContent, 'settings' | 'ctaBlocks'>) {
  const cta = ctaBlocks.find((block) => block.slug === 'final')?.data;
  const textHref = getTextHref(settings);
  const link = 'font-semibold text-paper underline decoration-accent decoration-2 underline-offset-4';
  return (
    <Section id="quote" tone="mown" labelledBy="quote-title">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <h2 id="quote-title" className="display text-3xl sm:text-5xl">
            {cta ? `${cta.headline} ${cta.emphasis}`.trim() : 'Tell me about your yard.'}
          </h2>
          <p className="mt-5 text-lg text-paper/85">{cta?.body}</p>
          <dl className="mt-8 space-y-4 text-paper/85">
            <div>
              <dt>{hasPublicPhoneNumber(settings) ? 'Text or call' : 'Write to me'}</dt>
              <dd>
                <a href={textHref} className={`${link} text-xl`}>
                  {hasPublicPhoneNumber(settings) ? settings.phoneDisplay : settings.emailDisplay}
                </a>
              </dd>
            </div>
            {hasPublicPhoneNumber(settings) ? (
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={settings.emailHref} className={`${link} break-all`}>
                    {settings.emailDisplay}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Where I work</dt>
              <dd className="font-semibold text-paper">{settings.serviceArea} only</dd>
            </div>
          </dl>
        </div>
        <QuoteForm
          services={settings.quoteServices}
          lawnSizes={settings.lawnSizes}
          buttonLabel={cta?.buttonLabel || 'Send my request'}
          helperText={cta?.helperText ?? ''}
          spring={isSpringSignUpSeason()}
          textHref={textHref}
        />
      </Container>
    </Section>
  );
}
