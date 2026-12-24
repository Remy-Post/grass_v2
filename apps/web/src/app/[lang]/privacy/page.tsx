import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { publicPage, type LangProps } from '@/lib/public-page';

const { generateMetadata, siteFor } = publicPage('/privacy', 'privacy');
export { generateMetadata };

export default async function PrivacyPage(props: LangProps) {
  const site = await siteFor(props);
  const { title, intro, parts, email } = site.t.privacy;
  const [before, after] = email.split('{email}');
  return (
    <Shell site={site} path="/privacy">
      <Section className="under-pill">
        <Container className="max-w-3xl">
          <h1 className="display text-4xl sm:text-5xl">{title}</h1>
          <p className="mt-4 text-lg text-ink-soft">{intro}</p>
          <div className="mt-10 space-y-8">
            {parts.map((part) => (
              <section key={part.title}>
                <h2 className="title text-2xl">{part.title}</h2>
                <p className="mt-2 text-ink-soft">{part.body}</p>
              </section>
            ))}
            <p>
              {before}
              <a
                href={site.settings.emailHref}
                className="font-semibold text-brand underline underline-offset-4"
              >
                {site.settings.emailDisplay}
              </a>
              {after}
            </p>
          </div>
        </Container>
      </Section>
    </Shell>
  );
}
