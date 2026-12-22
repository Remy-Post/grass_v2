import type { Metadata } from 'next';
import { Container } from '@/components/shared/Container';
import { Section } from '@/components/shared/Section';
import { getSiteContent } from '@/lib/site-content';

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'What The Lawn Guy Bradford does with the details you send.',
  alternates: { canonical: '/privacy' },
};

export default async function PrivacyPage() {
  const { settings } = await getSiteContent();
  const parts = [
    {
      title: 'What I collect',
      body: 'The quote form and the chat ask for your name, a phone number or email, your address, and what your yard needs. The site also records your internet address and browser type with each request, to stop spam.',
    },
    {
      title: 'What I use it for',
      body: 'To answer you, plan visits, give you a price and do the work. I do not sell your details or use them for ads.',
    },
    {
      title: 'Who else handles it',
      body: 'Your request is stored on a server I run. It is sent to me by email. If you gave an email address, the site sends you a note that your request arrived. An AI tool may read your request to help me write a reply, and I check that reply before it goes to you.',
    },
    {
      title: 'Seeing or deleting it',
      body: 'Email me and I will tell you what I have about you, fix it, or delete it.',
    },
  ];
  return (
    <Section>
      <Container className="max-w-3xl">
        <h1 className="display text-4xl sm:text-5xl">Privacy</h1>
        <p className="mt-4 text-lg text-ink-soft">
          I only ask for what I need to look after your yard. This page was last updated on December 22, 2026.
        </p>
        <div className="mt-10 space-y-8">
          {parts.map(({ title, body }) => (
            <section key={title}>
              <h2 className="title text-2xl">{title}</h2>
              <p className="mt-2 text-ink-soft">{body}</p>
            </section>
          ))}
          <p>
            My email is{' '}
            <a href={settings.emailHref} className="font-semibold text-brand underline underline-offset-4">
              {settings.emailDisplay}
            </a>
            .
          </p>
        </div>
      </Container>
    </Section>
  );
}
