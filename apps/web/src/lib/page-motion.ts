/**
 * Every page is its own document. This script makes moving between them, and around in them, feel like one
 * piece. The look of the transitions is in motion.css.
 *
 * It is written into the page as text and runs before the first paint, so it cannot use anything from
 * outside its own body. Without it, or in a browser without view transitions, links simply work.
 */
export function pageMotion() {
  const KEPT_PLACE = 'lawnguy-place';
  const root = document.documentElement;
  /** The photo inside the link that was clicked last. It turns into the photo at the top of the next page. */
  let clicked: Element | null = null;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targetOf = (hash: string) => document.getElementById(decodeURIComponent(hash.slice(1)));

  /**
   * Gives [data-move] elements a transition name, but only while they are on the screen. A photo keeps one
   * name, so it turns into the next photo. Text gets two, so the old fades where it stood.
   */
  const nameMoving = (side: 'leaving' | 'arriving' | '') => {
    const picked = side === 'leaving' ? clicked : null;
    for (const element of document.querySelectorAll<HTMLElement>('[data-move], [data-photo]')) {
      const { top, bottom } = element.getBoundingClientRect();
      const moves = element.dataset.move;
      const name = moves === 'copy' ? `copy-${side}` : 'photo';
      // Two elements with one name would call off the whole transition.
      const takesPart = moves === 'copy' || (picked ? element === picked : Boolean(moves));
      element.style.viewTransitionName =
        side && takesPart && bottom > 0 && top < innerHeight ? name : '';
    }
  };

  /** Opens the folded section a link points to, without its opening animation, so the page does not shift. */
  const unfold = (target: Element | null) => {
    const folded = target?.closest('details');
    if (!folded || folded.open) return false;
    root.dataset.still = '';
    folded.open = true;
    requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.still));
    return true;
  };

  /**
   * The parts of a page a visitor can be reading. A page has the same parts in the same order in both
   * languages, so the language switch can find its way back by number.
   */
  const parts = () =>
    [...document.querySelectorAll('body, main :is(section, article, details)')].map((part, at) => ({
      at,
      part,
      box: part.getBoundingClientRect(),
    }));
  const readingLine = () => innerHeight / 3;

  /** Leaves a note about where the visitor is reading. */
  const keepPlace = (path: string) => {
    if (scrollY < 40) return;
    const line = readingLine();
    const { at, part, box } = parts()
      .filter(({ box: { top, bottom } }) => top < line && bottom > line)
      .pop()!;
    const place = { path, at, top: box.top, share: (line - box.top) / box.height };
    try {
      sessionStorage.setItem(
        KEPT_PLACE,
        JSON.stringify({ ...place, open: (part as HTMLDetailsElement).open }),
      );
    } catch {
      // Without storage the other language opens at the top.
    }
  };

  /** Follows that note. Returns false when the page has not loaded that far yet. */
  const returnToPlace = () => {
    let place: { path: string; at: number; top: number; share: number; open?: boolean } | null;
    try {
      place = JSON.parse(sessionStorage.getItem(KEPT_PLACE) || 'null');
    } catch {
      return true;
    }
    if (place?.path === location.pathname) {
      const part = parts()[place.at]?.part;
      if (!part) return false;
      if (place.open) unfold(part);
      const { top, height } = part.getBoundingClientRect();
      // Keep a heading exactly where it was. Deep inside a long part, keep the share that was read.
      const by = place.top >= 0 ? top - place.top : top + height * place.share - readingLine();
      scrollTo({ top: scrollY + by, behavior: 'instant' });
    }
    sessionStorage.removeItem(KEPT_PLACE);
    return true;
  };

  const arrive = () => {
    if (!returnToPlace()) addEventListener('DOMContentLoaded', returnToPlace, { once: true });
    if (location.hash.length < 2) return;
    const target = targetOf(location.hash);
    if (unfold(target)) target!.scrollIntoView({ behavior: 'instant' });
  };

  addEventListener('pageswap', (event) => {
    if (event.viewTransition) nameMoving('leaving');
  });
  addEventListener('pagereveal', (event) => {
    arrive();
    if (!event.viewTransition) return;
    nameMoving('arriving');
    event.viewTransition.finished.finally(() => nameMoving(''));
  });
  if (!('onpagereveal' in window)) addEventListener('DOMContentLoaded', arrive);
  // The page can come back from the browser's memory with the names still on it.
  addEventListener(
    'pageshow',
    (event) => event.persisted && !('onpagereveal' in window) && nameMoving(''),
  );
  addEventListener('hashchange', () => unfold(targetOf(location.hash)));

  addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element).closest<HTMLAnchorElement | SVGAElement>('a[href]');
    if (!link) return;
    clicked = link.querySelector('[data-photo]');

    if ('keepPlace' in link.dataset) {
      keepPlace((link as HTMLAnchorElement).pathname);
      return;
    }

    const url = new URL(
      typeof link.href === 'string' ? link.href : link.href.baseVal,
      location.href,
    );
    if (url.hash.length < 2 || url.origin !== location.origin) return;
    if (url.pathname !== location.pathname || url.search !== location.search) return;
    const target = targetOf(url.hash);
    if (!target) return;
    event.preventDefault();

    const go = (behavior: ScrollBehavior) => {
      if (location.hash !== url.hash) history.pushState(history.state, '', url.hash);
      unfold(target);
      target.scrollIntoView({ behavior });
      // Keyboard and screen reader users carry on from the new place.
      if (!target.hasAttribute('tabindex')) target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    const distance = Math.abs(target.getBoundingClientRect().top) / innerHeight;
    if (calm()) go('instant');
    // Close by, or a walk on the tour: scroll there. Far away: dissolve, instead of racing past everything.
    else if (distance < 1.5 || link.closest('[data-walk]')) go('smooth');
    else if (document.startViewTransition) document.startViewTransition(() => go('instant'));
    else go('instant');
  });
}

export const PAGE_MOTION_SCRIPT = `(${pageMotion.toString()})()`;

/**
 * Chrome and Edge get the next page ready while the pointer rests on its link. Other browsers skip this.
 * https://developer.mozilla.org/docs/Web/API/Speculation_Rules_API
 */
export const SPECULATION_RULES = JSON.stringify({
  prerender: [
    {
      where: {
        and: [
          { href_matches: '/*' },
          { not: { href_matches: '/admin/*' } },
          { not: { href_matches: '/api/*' } },
          { not: { selector_matches: '[href^="#"], [data-keep-place]' } },
        ],
      },
      eagerness: 'moderate',
    },
  ],
});
