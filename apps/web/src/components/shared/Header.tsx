import Image from 'next/image';
import { cn } from '@/lib/cn';
import { getTextHref } from '@/lib/contact-href';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';
import { LinkButton } from './Button';
import { LanguageToggle } from './LanguageToggle';
import { SiteMenu } from './SiteMenu';
import { ThemeToggle } from './ThemeToggle';

const PAGES_WITH_FORM = new Set(['/', '/services', '/about', '/contact', '/quote-visit']);

function Logo({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} aria-label={label} className="mr-auto shrink-0 rounded-full py-2 pl-1.5">
      <Image
        src="/images/lawnguy-wordmark.webp"
        alt=""
        width={1026}
        height={199}
        priority
        sizes="150px"
        className="h-auto w-[5.25rem] min-[24rem]:w-[6.75rem] sm:w-36"
      />
    </a>
  );
}

/** A light pill that floats over the page. It keeps its place, and its daylight colours, on every page and at night. */
export function Header({ site, path }: { site: Site; path: string }) {
  const { settings, navItems, ctaBlocks, lang, t } = site;
  const button = ctaBlocks.find((block) => block.slug === 'mobile-sticky')?.data.buttonLabel;
  const quote = (
    <LinkButton
      href={PAGES_WITH_FORM.has(path) ? '#quote' : localHref(lang, '/contact#quote')}
      variant="accent"
      size="sm"
    >
      {button || t.quote}
    </LinkButton>
  );
  const logo = (
    <Logo href={localHref(lang, '/')} label={`${settings.businessName}, ${t.nav.home}`} />
  );
  const links = navItems.map(({ slug, data }) => ({
    slug,
    label: data.label,
    href: localHref(lang, data.href),
    current: path === data.href,
  }));
  const textHref = getTextHref(settings, t);

  return (
    <header>
      <a
        href="#content"
        className="fixed left-4 top-2 z-50 -translate-y-20 rounded-full bg-accent px-5 py-3 font-semibold text-asphalt focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <div className="pill site-nav daylight">
        {logo}
        <nav aria-label={t.nav.main} className="mr-auto hidden lg:block">
          <ul className="flex items-center">
            {links.map(({ slug, label, href, current }) => (
              <li key={slug}>
                <a
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-11 items-center rounded-full px-4 font-medium transition-colors hover:text-brand',
                    current ? 'text-ink' : 'text-ink-soft',
                  )}
                >
                  {label}
                  {current ? <span className="nav-here" /> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <LanguageToggle
          lang={lang}
          path={path}
          label={t.nav.language}
          className="max-[21.9rem]:hidden"
          moves
        />
        <ThemeToggle label={t.nav.nightMode} className="hidden sm:grid" />
        <LinkButton href={textHref} variant="secondary" size="sm" className="max-sm:hidden">
          {t.textRemy}
        </LinkButton>
        {quote}
        <SiteMenu
          top={logo}
          links={[
            { slug: 'home', label: t.nav.home, href: localHref(lang, '/'), current: path === '/' },
            ...links,
          ]}
          text={{ open: t.nav.openMenu, close: t.nav.closeMenu, menu: t.nav.menu }}
        >
          <div className="flex items-center justify-between">
            <LanguageToggle lang={lang} path={path} label={t.nav.language} />
            <ThemeToggle label={t.nav.nightMode} className="grid" />
          </div>
          <LinkButton href={textHref} variant="secondary">
            {t.textRemy}
          </LinkButton>
          <a
            href={settings.emailHref}
            className="break-all py-1 text-center font-medium text-ink-soft hover:text-brand"
          >
            {settings.emailDisplay}
          </a>
        </SiteMenu>
      </div>
    </header>
  );
}
