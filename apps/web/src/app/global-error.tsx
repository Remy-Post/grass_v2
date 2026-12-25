'use client';

import { useEffect } from 'react';
import { archivo } from '@/lib/font';
import '../styles/globals.css';

/**
 * The last resort, for when even the layout fails. Nothing of the site can be counted on here, not even the
 * language, so it says little and says it twice.
 */
export default function GlobalError({ error }: { error: Error }) {
  useEffect(() => console.error(error), [error]);
  return (
    <html lang="en-CA" className={archivo.variable}>
      <body className="mown grid min-h-dvh content-center gap-14 p-6 antialiased sm:p-12">
        <title>Something went wrong</title>
        <main className="mx-auto grid max-w-5xl gap-14 md:grid-cols-2">
          <div>
            <h1 className="display text-4xl sm:text-5xl">The mower stalled.</h1>
            <p className="mt-4 text-lg text-paper/85">Something went wrong on my side.</p>
            <a
              href=""
              className="mt-6 inline-block text-lg font-semibold underline underline-offset-4"
            >
              Try again
            </a>
          </div>
          <div lang="fr-CA">
            <h2 className="display text-4xl sm:text-5xl">La tondeuse a calé.</h2>
            <p className="mt-4 text-lg text-paper/85">Un problème est survenu de mon côté.</p>
            <a
              href=""
              className="mt-6 inline-block text-lg font-semibold underline underline-offset-4"
            >
              Réessayer
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
