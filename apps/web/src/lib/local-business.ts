import type { SiteContent } from './site-content';
import { hasPublicPhoneNumber } from './contact-href';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lawnguybradford.ca';

/** Tells search engines who this is and where it works. Only facts that are also on the page. */
export function localBusiness({ settings, services }: Pick<SiteContent, 'settings' | 'services'>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HomeAndConstructionBusiness',
    name: settings.businessName,
    url: SITE_URL,
    logo: `${SITE_URL}/images/lawnguy-logo-full.webp`,
    image: `${SITE_URL}/images/share.jpg`,
    email: settings.emailDisplay,
    ...(hasPublicPhoneNumber(settings) ? { telephone: settings.phoneHref.replace('tel:', '') } : {}),
    areaServed: { '@type': 'City', name: `${settings.serviceArea}, Ontario` },
    makesOffer: services.map(({ data }) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: data.name, description: data.result },
    })),
  };
}
