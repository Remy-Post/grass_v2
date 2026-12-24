/**
 * The nav pill is small until somebody wants it. Resting a mouse on it opens it to show the pages, and
 * moving away closes it. The look is in globals.css, which also opens it for the keyboard.
 *
 * Written into the page as text, like page-motion.ts, so it cannot use anything from outside its own body.
 */
export function navMotion() {
  const STILL_OPEN = 'lawnguy-nav';
  const root = document.documentElement;
  // The same rule as the "roomy" variant in globals.css. Everybody else gets the menu button.
  const roomy = matchMedia('(min-width: 64rem) and (hover: hover) and (pointer: fine)');
  let opening = 0;
  let closing = 0;

  const stop = () => {
    clearTimeout(opening);
    clearTimeout(closing);
    opening = closing = 0;
  };
  const open = () => {
    stop();
    root.dataset.nav = 'open';
  };
  const close = () => {
    stop();
    delete root.dataset.nav;
  };

  addEventListener('pointerover', ({ pointerType, target }) => {
    if (pointerType !== 'mouse' || !roomy.matches) return;
    if (!(target as Element).closest('.site-nav')) {
      clearTimeout(opening);
      opening = 0;
      // A pointer that slips off the edge for a moment does not close it.
      if (root.dataset.nav) closing ||= window.setTimeout(close, 320);
      return;
    }
    clearTimeout(closing);
    closing = 0;
    // The logo and the buttons slide aside when the pill opens. So aiming at a button does not open it, and
    // the logo waits long enough for a quick click.
    const anchor = (target as Element).closest<HTMLElement>('[data-anchor]')?.dataset.anchor;
    if (anchor === 'button') {
      clearTimeout(opening);
      opening = 0;
    } else if (!root.dataset.nav) opening ||= window.setTimeout(open, anchor ? 260 : 70);
  });
  root.addEventListener('pointerleave', () => {
    if (root.dataset.nav) closing ||= window.setTimeout(close, 320);
  });
  // A finger on a computer with a touch screen
  addEventListener('click', ({ target }) => {
    if (roomy.matches && (target as Element).closest('.nav-chip')) open();
  });
  addEventListener('keydown', ({ key }) => {
    if (key === 'Escape') close();
  });
  roomy.addEventListener('change', close);

  // After a click on a link the mouse still rests on the pill, so it is open on the next page too.
  addEventListener('pageswap', () => {
    try {
      if (root.dataset.nav) sessionStorage.setItem(STILL_OPEN, '1');
      else sessionStorage.removeItem(STILL_OPEN);
    } catch {
      // Without storage the next page starts with the small pill.
    }
  });
  addEventListener('pagereveal', () => {
    let wasOpen = false;
    try {
      wasOpen = sessionStorage.getItem(STILL_OPEN) === '1';
      sessionStorage.removeItem(STILL_OPEN);
    } catch {
      // As above
    }
    if (wasOpen && roomy.matches) open();
    else close();
  });
}

export const NAV_MOTION_SCRIPT = `(${navMotion.toString()})()`;
