import { LANGUAGES, type Language } from '@lawnguy/brand';
import { cn } from '@/lib/cn';
import { HTML_LANG, localHref } from '@/lib/i18n';

const NAMES: Record<Language, string> = { en: 'English', fr: 'Français' };

type Props = {
  lang: Language;
  path: string;
  label: string;
  className?: string;
  /** The thumb slides over while the other language loads. Only one switch on a page can do that. */
  moves?: boolean;
};

/** Two links to the same page. page-motion.ts keeps the visitor at the part they were reading. */
export function LanguageToggle({ lang, path, label, className, moves = false }: Props) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('language flex shrink-0 rounded-full bg-surface-alt p-1', className)}
      data-moves={moves || undefined}
      data-anchor="button"
    >
      {LANGUAGES.map((code) => (
        <a
          key={code}
          href={localHref(code, path)}
          hrefLang={HTML_LANG[code]}
          lang={HTML_LANG[code]}
          aria-label={NAMES[code]}
          aria-current={code === lang ? 'true' : undefined}
          data-keep-place=""
          className="language-choice relative grid min-h-8 min-w-8 min-[24rem]:min-w-9 place-items-center rounded-full text-sm font-semibold text-ink-soft transition-colors hover:text-ink aria-[current=true]:text-ink"
        >
          {code === lang ? <span className="language-thumb" /> : null}
          <span className={`language-code language-code-${code}`}>{code.toUpperCase()}</span>
        </a>
      ))}
    </div>
  );
}
