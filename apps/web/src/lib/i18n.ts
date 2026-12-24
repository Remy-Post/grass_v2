import type { Language } from '@lawnguy/brand';

export type { Language };

export const HTML_LANG: Record<Language, string> = { en: 'en-CA', fr: 'fr-CA' };

export const isLanguage = (value: string): value is Language => value === 'en' || value === 'fr';

export const otherLanguage = (lang: Language): Language => (lang === 'en' ? 'fr' : 'en');

/** English lives at /services and French at /fr/services. Links that leave the site, or stay on the page, do not change. */
export function localHref(lang: Language, href: string): string {
  if (lang === 'en' || !href.startsWith('/')) return href;
  return `/fr${href.replace(/^\/(?=#|$)/, '')}`;
}

/** Puts values into a sentence: fill('Thanks, {name}.', { name: 'Jane' }). */
export function fill(sentence: string, values: Record<string, string>): string {
  return sentence.replace(/\{(\w+)\}/g, (blank, name: string) => values[name] ?? blank);
}
