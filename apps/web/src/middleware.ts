import { NextResponse, type NextRequest } from 'next/server';

/** Shows the 404 page in the visitor's language, with the status that says so. */
export function middleware({ nextUrl }: NextRequest) {
  const lang = /^\/fr(\/|$)/.test(nextUrl.pathname) ? 'fr' : 'en';
  return NextResponse.rewrite(new URL(`/${lang}/404`, nextUrl), { status: 404 });
}

/**
 * Only addresses without a page come here, so real pages lose no time. A new page has to be added to this list;
 * a test compares the two. Next reads it while building, so it has to be written out.
 */
export const config = {
  matcher: [
    '/((?!_next/|images/|tour/|api/|admin(?:/|$)|(?:sw\\.js|robots\\.txt|sitemap\\.xml|favicon\\.ico)$|(?:fr(?:/|$))?(?:(?:about|before-and-after|contact|faq|offline|partner|privacy|quote-visit|service-area|terms|thank-you|services(?:/[^/]+)?)/?)?$).*)',
  ],
};
