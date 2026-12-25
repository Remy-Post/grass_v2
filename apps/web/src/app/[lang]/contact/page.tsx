import { QuoteSection } from '@/components/contact/QuoteSection';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { localHref } from '@/lib/i18n';
import { seoWords } from '@/lib/metadata';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/contact', (lang) => seoWords('contact', lang));
export { generateMetadata };

/** The one page with the form, and the form comes first. */
export default async function ContactPage(props: LangProps) {
  const site = await siteFor(props);
  const { lang, t } = site;
  return (
    <Shell site={site} path="/contact">
      <QuoteSection {...site} />
      <Section labelledBy="first-title" className="py-14 sm:py-20">
        <Container className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
          <h2 id="first-title" className="display text-3xl">
            {t.contact.first}
          </h2>
          <ul className="border-t border-line">
            {t.contact.links.map(({ href, title }) => (
              <li key={href} className="border-b border-line">
                <a
                  href={localHref(lang, href)}
                  className="title block py-4 text-xl transition-colors hover:text-brand"
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </Section>
    </Shell>
  );
}
