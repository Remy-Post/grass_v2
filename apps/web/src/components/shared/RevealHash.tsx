'use client';

import { useEffect } from 'react';

/** Opens the folded section a link points to, such as /services#mowing or /contact#faq-rain. */
export function RevealHash() {
  useEffect(() => {
    const reveal = () => {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      const folded = target?.closest('details');
      if (!folded) return;
      folded.open = true;
      folded.scrollIntoView({ block: 'nearest' });
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);
  return null;
}
