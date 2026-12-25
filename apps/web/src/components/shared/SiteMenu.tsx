'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icon';

type Props = {
  /** The logo, so the open menu starts out looking like the pill it grows from */
  top: ReactNode;
  links: { slug: string; label: string; href: string; current: boolean }[];
  text: { open: string; close: string; menu: string };
  children: ReactNode;
};

/** The menu on phones and tablets: the pill, opened up. */
export function SiteMenu({ top, links, text, children }: Props) {
  const menuRef = useRef<HTMLDialogElement>(null);
  const close = () => menuRef.current?.close();
  const open = () => {
    menuRef.current?.showModal();
    // Otherwise Safari puts a focus ring on the logo, even after a tap.
    menuRef.current?.focus();
  };

  useEffect(() => {
    // Going back to this page should not find the menu still open.
    window.addEventListener('pagehide', close);
    const wide = window.matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine)');
    wide.addEventListener('change', close);
    return () => {
      window.removeEventListener('pagehide', close);
      wide.removeEventListener('change', close);
    };
  }, []);

  const button =
    'grid size-11 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-surface-alt';
  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        aria-label={text.open}
        className={`${button} roomy:hidden`}
      >
        <Icon name="Menu" size={24} />
      </button>
      <dialog
        ref={menuRef}
        tabIndex={-1}
        aria-label={text.menu}
        onClick={(event) => {
          const { target, currentTarget } = event;
          if (target === currentTarget || (target as Element).closest('a')) close();
        }}
        className="site-menu daylight outline-none"
      >
        <div className="flex min-h-full flex-col">
          <div className="pill-row">
            {top}
            <button type="button" onClick={close} aria-label={text.close} className={button}>
              <Icon name="X" size={24} />
            </button>
          </div>
          <nav aria-label={text.menu} className="px-5 pt-2">
            <ul>
              {links.map(({ slug, label, href, current }) => (
                <li key={slug} className="border-b border-line">
                  <a
                    href={href}
                    aria-current={current ? 'page' : undefined}
                    className="title block py-3.5 text-2xl transition-colors hover:text-brand aria-[current=page]:text-brand"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto grid gap-3 p-5">{children}</div>
        </div>
      </dialog>
    </>
  );
}
