import type { Site } from '@/lib/site-content';
import { fill } from '@/lib/i18n';
import { getTextHref, hasPublicPhoneNumber } from '@/lib/contact-href';
import { isSpringSignUpSeason } from '@/lib/season';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { QuoteForm } from './QuoteForm';

/** The quote form with the other ways to reach Remy. It closes every page that is about the service. */
export function QuoteSection({ settings, ctaBlocks, quoteServices, lawnSizes, lang, t }: Site) {
  const cta = ctaBlocks.find((block) => block.slug === 'final')?.data;
  const textHref = getTextHref(settings, t);
  const say = t.quoteSection;
  const link =
    'font-semibold text-paper underline decoration-accent decoration-2 underline-offset-4';
  return (
    <Section id="quote" tone="mown" labelledBy="quote-title">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <h2 id="quote-title" className="display text-3xl sm:text-5xl">
            {cta ? `${cta.headline} ${cta.emphasis}`.trim() : say.title}
          </h2>
          <p className="mt-5 text-lg text-paper/85">{cta?.body}</p>
          <dl className="mt-8 space-y-4 text-paper/85">
            <div>
              <dt>{hasPublicPhoneNumber(settings) ? say.text : say.write}</dt>
              <dd>
                <a href={textHref} className={`${link} text-xl`}>
                  {hasPublicPhoneNumber(settings) ? settings.phoneDisplay : settings.emailDisplay}
                </a>
              </dd>
            </div>
            {hasPublicPhoneNumber(settings) ? (
              <div>
                <dt>{say.email}</dt>
                <dd>
                  <a href={settings.emailHref} className={`${link} break-all`}>
                    {settings.emailDisplay}
                  </a>
                </dd>
              </div>
            ) : null}
            <div>
              <dt>{say.where}</dt>
              <dd className="font-semibold text-paper">
                {fill(say.only, { area: settings.serviceArea })}
              </dd>
            </div>
          </dl>
        </div>
        <QuoteForm
          services={quoteServices}
          lawnSizes={lawnSizes}
          buttonLabel={cta?.buttonLabel || say.send}
          helperText={cta?.helperText ?? ''}
          spring={isSpringSignUpSeason()}
          textHref={textHref}
          lang={lang}
          text={t.form}
        />
      </Container>
    </Section>
  );
}
