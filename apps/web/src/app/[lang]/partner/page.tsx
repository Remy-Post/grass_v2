import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { Shell } from '@/components/shared/Shell';
import { publicPage, type LangProps } from '@/lib/public-page';
import { messages } from '@/messages';

const { generateMetadata, siteFor } = publicPage('/partner', (lang) => messages[lang].partner);
export { generateMetadata };

export default async function CreditsPage(props: LangProps) {
  const site = await siteFor(props);
  const { heading, intro, people } = site.t.partner;
  return (
    <Shell site={site} path="/partner">
      <Section className="under-pill">
        <Container className="max-w-4xl">
          <h1 className="display text-4xl sm:text-5xl">{heading}</h1>
          <p className="mt-4 max-w-prose text-lg text-ink-soft">{intro}</p>
          {people.map(({ name, role, thanks, link }) => (
            <article
              key={name}
              className="mt-12 grid gap-4 border-t-4 border-brand pt-6 sm:grid-cols-[14rem_1fr] sm:gap-10"
            >
              <div>
                <h2 className="title text-3xl">{name}</h2>
                <p className="mt-1 text-ink-muted">{role}</p>
              </div>
              <div>
                <p className="text-xl leading-relaxed">{thanks}</p>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-block font-semibold text-brand underline underline-offset-4"
                >
                  {link.label}
                </a>
              </div>
            </article>
          ))}
        </Container>
      </Section>
    </Shell>
  );
}
