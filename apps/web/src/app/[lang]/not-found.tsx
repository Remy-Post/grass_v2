import Image from 'next/image';
import { LANGUAGES } from '@lawnguy/brand';
import { LinkButton } from '@/components/shared/Button';
import { HTML_LANG, localHref } from '@/lib/i18n';
import { messages } from '@/messages';

/** Nobody knows which language a wrong address was meant to be in, so this page speaks both. */
export default function NotFound() {
  return (
    <main id="content" className="mown grid min-h-dvh content-center gap-14 px-5 py-14 sm:px-10">
      <Image
        src="/images/lawnguy-wordmark.webp"
        alt="The Lawn Guy Bradford"
        width={1026}
        height={199}
        className="daylight w-52 justify-self-center rounded-full bg-surface px-6 py-4"
      />
      <div className="mx-auto grid max-w-5xl gap-14 md:grid-cols-2">
        {LANGUAGES.map((lang, i) => {
          const { title, body, home } = messages[lang].missing;
          const Heading = i === 0 ? 'h1' : 'h2';
          return (
            <section key={lang} lang={HTML_LANG[lang]}>
              <Heading className="display text-4xl sm:text-5xl">{title}</Heading>
              <p className="mt-4 text-lg text-paper/85">{body}</p>
              <LinkButton href={localHref(lang, '/')} variant="on-photo" size="lg" className="mt-7">
                {home}
              </LinkButton>
            </section>
          );
        })}
      </div>
    </main>
  );
}
