/**
 * The service worker. It does one thing: when a page cannot be loaded, it shows the offline page instead.
 * Pages always come from the network, so nobody gets an old one because of it.
 *
 * It is made once per build, and the build time in it makes browsers fetch the offline page again after
 * every deploy, together with the styles and scripts that belong to it.
 */
export const dynamic = 'force-static';

const SCRIPT = `
const CACHE = 'offline-${Date.now()}';
const PAGES = ['/offline', '/fr/offline'];

/** Keeps a page and every file it names. The files have a fingerprint in their name, so most come from the browser's own cache. */
async function keep(cache, address) {
  const response = await fetch(address, { cache: 'reload' });
  if (!response.ok) throw new Error(address + ' ' + response.status);
  const files = (await response.clone().text()).match(/\\/(?:_next\\/static|images)\\/[\\w./@%[\\]()-]+\\.(?:css|js|woff2|webp)/g) || [];
  await cache.put(address, response);
  await cache.addAll([...new Set(files)]);
}

addEventListener('install', (event) => {
  skipWaiting();
  event.waitUntil(caches.open(CACHE).then((cache) => Promise.all(PAGES.map((page) => keep(cache, page)))));
});

addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
    await registration.navigationPreload?.enable();
    await clients.claim();
  })());
});

addEventListener('fetch', (event) => {
  const { request } = event;
  const { origin, pathname } = new URL(request.url);
  if (origin !== location.origin || request.method !== 'GET') return;
  if (request.mode === 'navigate' && !/^\\/(admin|api)(\\/|$)/.test(pathname)) {
    event.respondWith((async () => {
      try {
        return (await event.preloadResponse) || (await fetch(request));
      } catch (error) {
        const page = await caches.match(/^\\/fr(\\/|$)/.test(pathname) ? '/fr/offline' : '/offline');
        if (page) return page;
        throw error;
      }
    })());
  } else if (/^\\/(_next\\/static|images)\\//.test(pathname) && !navigator.onLine) {
    // The offline page's own files, once the browser has let go of its copy.
    event.respondWith(caches.match(request).then((file) => file || fetch(request)));
  }
});
`;

export function GET() {
  return new Response(SCRIPT, {
    headers: { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' },
  });
}
