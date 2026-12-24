import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Language } from '@lawnguy/brand';
import { isLanguage } from './i18n';
import { buildMetadata, type PageWords } from './metadata';
import { getSite, type Site } from './site-content';

export type LangProps = { params: Promise<{ lang: string }> };

type Options = {
  /** For pages nobody should find through a search, such as the thank-you page */
  unlisted?: boolean;
};

export async function languageOf({ params }: LangProps): Promise<Language> {
  const { lang } = await params;
  return isLanguage(lang) ? lang : notFound();
}

/** What every public page starts with: its title in the right language, and its content. */
export function publicPage(
  path: string,
  words: (lang: Language) => PageWords,
  { unlisted = false }: Options = {},
) {
  return {
    async generateMetadata(props: LangProps): Promise<Metadata> {
      const lang = await languageOf(props);
      return {
        ...buildMetadata(words(lang), path, lang),
        ...(unlisted ? { robots: { index: false } } : {}),
      };
    },
    siteFor: async (props: LangProps): Promise<Site> => getSite(await languageOf(props)),
  };
}
