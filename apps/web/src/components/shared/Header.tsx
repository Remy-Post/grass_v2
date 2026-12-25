import Image from 'next/image';
import { cn } from '@/lib/cn';
import { getTextHref } from '@/lib/contact-href';
import { localHref } from '@/lib/i18n';
import type { Site } from '@/lib/site-content';
import { LinkButton } from './Button';
import { Icon } from './Icon';
import { LanguageToggle } from './LanguageToggle';
import { SiteMenu } from './SiteMenu';
import { ThemeToggle } from './ThemeToggle';

function Logo({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      aria-label={label}
      data-anchor="logo"
      className="mr-auto shrink-0 rounded-full py-2 pl-1.5"
    >
      <Image
        src="/images/lawnguy-wordmark-460.webp"
        alt=""
        width={460}
        height={89}
        priority
        className="h-auto w-[5.25rem] min-[24rem]:w-[6.75rem] sm:w-36"
      />
    </a>
  );
}

type Props = {
  site: Site;
  /** The page's address in English, or null on a page that has no address of its own, such as the 404 page */
  path: string | null;
};

/**
 * A light pill that floats over every page, day and night. With a mouse it is small and names the page you
 * are on, and it opens when the pointer rests on it (nav-motion.ts). On touch screens it opens as a menu.
 */
export function Header({ site, path }: Props) {
  const { settings, navItems, ctaBlocks, lang, t } = site;
  const button = ctaBlocks.find((block) => block.slug === 'mobile-sticky')?.data.buttonLabel;
  const logo = (
    <Logo href={localHref(lang, '/')} label={`${settings.businessName}, ${t.nav.home}`} />
  );
  const links = navItems.map(({ slug, data }) => ({
    slug,
    label: data.label,
    href: localHref(lang, data.href),
    // A service's own page belongs to Services.
    current: path === data.href || Boolean(path?.startsWith(`${data.href}/`)),
  }));
  const here = links.find(({ current }) => current);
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
        <span aria-hidden className="nav-chip nav-fold nav-fold-away hidden roomy:grid">
          <span className="nav-fold-inner">
            <span className="flex h-10 w-max items-center gap-2 px-4 font-medium text-ink-soft">
              <Icon name="Menu" size={18} />
              {here?.label ?? t.nav.menu}
            </span>
          </span>
        </span>
        <nav aria-label={t.nav.main} className="nav-fold hidden roomy:grid">
          <ul className="nav-fold-inner flex items-center">
            {links.map(({ slug, label, href, current }) => (
              <li key={slug} className="shrink-0">
                <a
                  href={href}
                  aria-current={current ? 'page' : undefined}
                  className={cn(
                    'relative flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 font-medium transition-colors hover:text-brand',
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
          path={path ?? '/'}
          label={t.nav.language}
          className="max-[21.9rem]:hidden"
          moves
        />
        <div className="nav-fold hidden sm:grid">
          <div className="nav-fold-inner flex items-center">
            <ThemeToggle label={t.nav.nightMode} className="grid" />
            <LinkButton
              href={textHref}
              variant="secondary"
              size="sm"
              className="ml-1 shrink-0 roomy:max-xl:hidden"
            >
              {t.textRemy}
            </LinkButton>
          </div>
        </div>
        <span data-anchor="button">
          <LinkButton
            href={path === '/contact' ? '#quote' : localHref(lang, '/contact')}
            variant="accent"
            size="sm"
          >
            {button || t.quote}
          </LinkButton>
        </span>
        <SiteMenu
          top={logo}
          links={[
            { slug: 'home', label: t.nav.home, href: localHref(lang, '/'), current: path === '/' },
            ...links,
          ]}
          text={{ open: t.nav.openMenu, close: t.nav.closeMenu, menu: t.nav.menu }}
        >
          <div className="flex items-center justify-between">
            <LanguageToggle lang={lang} path={path ?? '/'} label={t.nav.language} />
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
