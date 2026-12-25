import { LinkButton } from '@/components/shared/Button';
import { Container } from '@/components/shared/Container';
import { OwnerSection } from '@/components/shared/OwnerSection';
import { PageIntro } from '@/components/shared/PageIntro';
import { QuoteBand } from '@/components/shared/QuoteBand';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { localHref } from '@/lib/i18n';
import { seoWords } from '@/lib/metadata';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/about', (lang) => seoWords('about', lang));
export { generateMetadata };

export default async function AboutPage(props: LangProps) {
  const site = await siteFor(props);
  const { copy, lang, t } = site;
  const say = t.about;
  return (
    <Shell site={site} path="/about">
      <PageIntro
        title={copy.about.headline}
        body={copy.about.body}
        photo="/tour/arrive-after-1600.webp"
        alt={say.photoAlt}
      >
        <LinkButton href={localHref(lang, '/contact')} variant="accent" size="lg">
          {t.freeQuote}
        </LinkButton>
      </PageIntro>

      <OwnerSection {...site} />

      <Section labelledBy="standards-title">
        <Container>
          <h2 id="standards-title" className="display text-3xl sm:text-4xl">
            {say.standards}
          </h2>
          <dl className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
            {say.standardList.map(({ title, body }) => (
              <div key={title} className="border-t-4 border-brand pt-4">
                <dt className="title text-xl">{title}</dt>
                <dd className="mt-2 text-ink-soft">{body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Section>

      <Section tone="surface" labelledBy="photos-title">
        <Container className="grid gap-6 lg:grid-cols-2 lg:gap-16">
          <h2 id="photos-title" className="display text-3xl sm:text-4xl">
            {say.pictures}
          </h2>
          <p className="text-lg text-ink-soft">{say.picturesBody}</p>
        </Container>
      </Section>

      <QuoteBand {...site} />
    </Shell>
  );
}
