import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Shell } from '@/components/shared/Shell';
import { StructuredData } from '@/components/shared/StructuredData';
import { getTextHref } from '@/lib/contact-href';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage('/faq', (lang) => messages[lang].faq);
export { generateMetadata };

/** Every answer is open, so a visitor can skim or search the page. */
export default async function FaqPage(props: LangProps) {
  const site = await siteFor(props);
  const { faqs, settings, t } = site;
  const say = t.faq;
  return (
    <Shell site={site} path="/faq">
      <StructuredData
        data={{
          '@type': 'FAQPage',
          mainEntity: faqs.map(({ data }) => ({
            '@type': 'Question',
            name: data.question,
            acceptedAnswer: { '@type': 'Answer', text: data.answer },
          })),
        }}
      />
      <section className="under-pill pb-20 sm:pb-28">
        <Container>
          <div data-move="copy">
            <h1 className="display max-w-4xl text-[clamp(2.6rem,1.4rem+5vw,5.5rem)]">
              {say.heading}
            </h1>
            <p className="mt-5 max-w-prose text-lg text-ink-soft">{say.intro}</p>
          </div>
          <div className="mt-14 grid gap-12 lg:grid-cols-[18rem_1fr] lg:gap-20">
            <nav aria-label={say.index} className="max-lg:hidden">
              <ul className="sticky top-[calc(var(--nav-space)+1.5rem)] space-y-1">
                {faqs.map(({ slug, data }) => (
                  <li key={slug}>
                    <a
                      href={`#faq-${slug}`}
                      className="block py-1.5 text-ink-soft underline decoration-transparent underline-offset-4 transition-colors hover:text-brand hover:decoration-current"
                    >
                      {data.question}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div>
              <div className="border-t border-line">
                {faqs.map(({ slug, data }) => (
                  <article key={slug} id={`faq-${slug}`} className="border-b border-line py-8">
                    <h2 className="title text-2xl sm:text-3xl">{data.question}</h2>
                    <p className="mt-3 max-w-prose text-lg text-ink-soft">{data.answer}</p>
                  </article>
                ))}
              </div>
              <section aria-labelledby="other-title" className="mt-14">
                <h2 id="other-title" className="display text-3xl sm:text-4xl">
                  {say.other}
                </h2>
                <p className="mt-3 text-lg text-ink-soft">{say.otherBody}</p>
                <LinkButton href={getTextHref(settings, t)} size="lg" className="mt-6">
                  {t.textRemy}
                </LinkButton>
              </section>
            </div>
          </div>
        </Container>
      </section>

      <QuoteBand {...site} />
    </Shell>
  );
}
