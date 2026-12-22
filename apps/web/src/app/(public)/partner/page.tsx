import type { Metadata } from 'next';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';

export const metadata: Metadata = {
  title: 'Who made this website',
  description: 'A thank-you to the people who helped with the website, logo and brand of The Lawn Guy Bradford.',
  alternates: { canonical: '/partner' },
};

const CONTRIBUTORS = [
  {
    name: 'Alexander',
    role: 'Logo and brand images',
    thanks:
      'Thank you for giving The Lawn Guy Bradford a look people can recognize. The logo was the first part of this business that felt real.',
    link: { label: 'Alexander on LinkedIn', href: 'https://www.linkedin.com/in/alexander-pinnell-209878328/' },
  },
];

export default function CreditsPage() {
  return (
    <Section>
      <Container className="max-w-4xl">
        <h1 className="display text-4xl sm:text-5xl">The people behind this website</h1>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">
          I had help making this business look the way it does. This page is my thank-you.
        </p>
        {CONTRIBUTORS.map(({ name, role, thanks, link }) => (
          <article key={name} className="mt-12 grid gap-4 border-t-4 border-brand pt-6 sm:grid-cols-[14rem_1fr] sm:gap-10">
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
  );
}
