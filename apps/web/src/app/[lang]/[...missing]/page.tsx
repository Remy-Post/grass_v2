import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = { title: '404', robots: { index: false } };

/** Never saved, so made-up addresses cannot fill the page cache. */
export const dynamic = 'force-dynamic';

/** Any address without a page. It makes Next show not-found.tsx with a 404 status. */
export default function MissingPage() {
  notFound();
}
