import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { messages } from '@/messages';
import { isLanguage } from './i18n';
import { alternates, buildMetadata } from './metadata';
import { getSite, type Site } from './site-content';

export type LangProps = { params: Promise<{ lang: string }> };
type Seo = Parameters<typeof buildMetadata>[0] | 'privacy' | 'partner';

async function languageOf({ params }: LangProps) {
  const { lang } = await params;
  return isLanguage(lang) ? lang : notFound();
}

/** What every public page starts with: its title in the right language, and its content. */
export function publicPage(path: string, seo: Seo) {
  return {
    async generateMetadata(props: LangProps): Promise<Metadata> {
      const lang = await languageOf(props);
      if (seo !== 'privacy' && seo !== 'partner') return buildMetadata(seo, path, lang);
      const { title, description } = messages[lang][seo];
      return { title, description, alternates: alternates(lang, path) };
    },
    siteFor: async (props: LangProps): Promise<Site> => getSite(await languageOf(props)),
  };
}
