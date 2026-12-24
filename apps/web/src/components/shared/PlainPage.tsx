import type { Site } from '@/lib/site-content';
import { Container } from './Container';
import { Section } from './Section';

type Props = Pick<Site, 'settings'> & {
  title: string;
  intro: string;
  parts: { title: string; body: string }[];
  /** A closing sentence with {email} in it */
  email: string;
};

/** Pages that are only text: privacy and terms. */
export function PlainPage({ settings, title, intro, parts, email }: Props) {
  const [before, after] = email.split('{email}');
  return (
    <Section className="under-pill">
      <Container>
        <div className="max-w-4xl">
          <h1 className="display text-4xl sm:text-6xl">{title}</h1>
          <p className="mt-5 text-lg text-ink-soft">{intro}</p>
          <div className="mt-12 border-t border-line">
            {parts.map((part) => (
              <section
                key={part.title}
                className="grid gap-2 border-b border-line py-7 sm:grid-cols-[12rem_1fr] sm:gap-8"
              >
                <h2 className="title text-xl">{part.title}</h2>
                <p className="text-ink-soft">{part.body}</p>
              </section>
            ))}
          </div>
          <p className="mt-8">
            {before}
            <a
              href={settings.emailHref}
              className="break-all font-semibold text-brand underline underline-offset-4"
            >
              {settings.emailDisplay}
            </a>
            {after}
          </p>
        </div>
      </Container>
    </Section>
  );
}
