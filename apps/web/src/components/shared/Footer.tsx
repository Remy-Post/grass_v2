import Link from 'next/link';
import type { Route } from 'next';
import Image from 'next/image';
import type { FooterGroup, SiteSettings } from '@lawnguy/brand';
import { hasPublicPhoneNumber } from '@/lib/contact-href';
import { Container } from './Container';

/** Footer links are edited by label in the admin panel. This says where each label goes. */
const LINK_HREF: Record<string, string> = {
  'Lawn mowing': '/services#mowing',
  'Trimming and edging': '/services#trimming-edging',
  'Leaf cleanup': '/services#leaf-cleanup',
  'Seasonal cleanup': '/services#seasonal-cleanup',
  'Seeding and fertilizing': '/services#seeding-fertilizing',
  'Garden maintenance': '/services#garden-maintenance',
  About: '/about',
  'Quote visit': '/quote-visit',
  'Service area': '/about#service-area',
  Contact: '/contact',
  FAQ: '/contact#faq',
  'If it rains': '/contact#faq-rain',
  'Before a visit': '/contact#faq-before-visit',
  'Who made this website': '/partner',
  Privacy: '/privacy',
};

export function Footer({ settings, groups }: { settings: SiteSettings; groups: FooterGroup[] }) {
  const link = 'inline-block py-1 text-ink-soft transition-colors hover:text-brand';
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="space-y-4">
          <Image
            src="/images/lawnguy-logo-full-transparent.webp"
            alt={settings.businessName}
            width={1128}
            height={635}
            sizes="208px"
            className="h-auto w-52"
          />
          <address className="not-italic">
            {hasPublicPhoneNumber(settings) ? (
              <a href={settings.phoneHref} className={link}>
                {settings.phoneDisplay}
              </a>
            ) : null}
            <br />
            <a href={settings.emailHref} className={link}>
              {settings.emailDisplay}
            </a>
          </address>
          <p className="text-ink-soft">Serving {settings.serviceArea}, Ontario.</p>
        </div>
        {groups.map(({ slug, data }) => (
          <nav key={slug} aria-label={data.title}>
            <h2 className="title text-lg">{data.title}</h2>
            <ul className="mt-2">
              {data.links.map((label) => {
                const href = LINK_HREF[label];
                return href ? (
                  <li key={label}>
                    <Link href={href as Route} className={link}>
                      {label}
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </nav>
        ))}
      </Container>
    </footer>
  );
}
