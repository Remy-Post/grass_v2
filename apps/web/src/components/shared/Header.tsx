'use client';

import Link from 'next/link';
import type { Route } from 'next';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { NavItem, SiteSettings } from '@lawnguy/brand';
import { cn } from '@/lib/cn';
import { QUOTE_REQUEST_HREF, getTextHref } from '@/lib/contact-href';
import { saveTheme, useTheme } from '@/lib/use-theme';
import { LinkButton } from './Button';
import { Icon } from './Icon';

type Props = {
  navItems: NavItem[];
  settings: SiteSettings;
  quoteLabel: string;
};

const PAGES_WITH_FORM = new Set(['/', '/services', '/about', '/contact', '/quote-visit']);
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|\[::1\])$|\.localhost$/;

function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
}

function ThemeToggle() {
  const night = useTheme() === 'night';
  return (
    <button
      type="button"
      onClick={() => saveTheme(night ? 'light' : 'night')}
      aria-label="Night mode"
      aria-pressed={night}
      className="grid size-11 place-items-center rounded-md text-ink-soft transition-colors hover:bg-surface-alt hover:text-ink"
    >
      <Icon name={night ? 'Moon' : 'Sun'} size={20} />
    </button>
  );
}

export function Header({ navItems, settings, quoteLabel }: Props) {
  const pathname = usePathname();
  const menuRef = useRef<HTMLDialogElement>(null);
  const [isLocal, setIsLocal] = useState(false);
  const quoteHref = PAGES_WITH_FORM.has(pathname) ? '#quote' : QUOTE_REQUEST_HREF;
  const textHref = getTextHref(settings);
  const closeMenu = () => menuRef.current?.close();

  useEffect(() => setIsLocal(LOCAL_HOST.test(window.location.hostname)), []);
  useEffect(() => menuRef.current?.close(), [pathname]);

  return (
    <header className="sticky top-0 z-40 h-[var(--header)] border-b border-line bg-surface">
      <a
        href="#content"
        className="absolute left-4 top-2 z-10 -translate-y-20 rounded-md bg-accent px-4 py-2 font-semibold text-asphalt focus:translate-y-0"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-full max-w-7xl items-center gap-1.5 px-3.5 sm:gap-2 sm:px-6">
        <Link href="/" aria-label={`${settings.businessName}, home`} className="mr-auto">
          <Image src="/images/lawnguy-wordmark.webp" alt="" width={1026} height={199} priority sizes="190px" className="h-auto w-[7.5rem] min-[25rem]:w-36 sm:w-44" />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map(({ slug, data }) => {
              const active = isActive(pathname, data.href);
              return (
                <li key={slug}>
                  <Link
                    href={data.href as Route}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex min-h-11 items-center rounded-md px-3 font-medium transition-colors hover:text-brand',
                      active ? 'text-ink underline decoration-accent decoration-4 underline-offset-8' : 'text-ink-soft',
                    )}
                  >
                    {data.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden sm:block">
          <ThemeToggle />
        </div>
        <LinkButton href={textHref} variant="secondary" size="sm" ariaLabel="Text Remy" className="max-[21.9rem]:hidden">
          Text<span className="max-sm:hidden"> Remy</span>
        </LinkButton>
        <LinkButton href={quoteHref} variant="accent" size="sm">
          {quoteLabel}
        </LinkButton>
        <button
          type="button"
          onClick={() => menuRef.current?.showModal()}
          aria-haspopup="dialog"
          aria-label="Open menu"
          className="grid size-11 place-items-center rounded-md text-ink hover:bg-surface-alt lg:hidden"
        >
          <Icon name="Menu" size={24} />
        </button>
      </div>

      <dialog
        ref={menuRef}
        aria-label="Menu"
        onClick={(event) => event.target === event.currentTarget && closeMenu()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,100vw)] max-w-none overscroll-contain bg-surface text-ink backdrop:bg-turf/70"
      >
        <div className="flex min-h-full flex-col p-5">
          <div className="flex items-center justify-between">
            <ThemeToggle />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="grid size-11 place-items-center rounded-md hover:bg-surface-alt"
            >
              <Icon name="X" size={24} />
            </button>
          </div>
          <nav aria-label="Menu" className="mt-4">
            <ul>
              {[{ slug: 'home', data: { label: 'Home', href: '/' } }, ...navItems].map(({ slug, data }) => (
                <li key={slug} className="border-b border-line">
                  <Link
                    href={data.href as Route}
                    onClick={closeMenu}
                    aria-current={isActive(pathname, data.href) ? 'page' : undefined}
                    className="title block py-3.5 text-2xl hover:text-brand aria-[current=page]:text-brand"
                  >
                    {data.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 pt-10">
            <LinkButton href={textHref} variant="secondary">
              Text Remy
            </LinkButton>
            <a href={settings.emailHref} className="break-all py-2 text-center font-medium text-ink-soft hover:text-brand">
              {settings.emailDisplay}
            </a>
            {isLocal ? (
              <Link href={'/admin/settings' as Route} onClick={closeMenu} className="text-center text-sm text-ink-muted underline">
                Site settings
              </Link>
            ) : null}
          </div>
        </div>
      </dialog>
    </header>
  );
}
