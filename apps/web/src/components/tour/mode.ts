/**
 * Decides between the moving tour and still pictures. Still pictures are for people who asked for less
 * motion or less data, very slow connections, low-memory devices, and browsers without the needed features.
 * It also runs as an inline script, so it cannot use anything from outside its own body.
 */
export function pickTourMode() {
  const { connection = {}, deviceMemory = 8 } = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
    deviceMemory?: number;
  };
  const live =
    !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    'WebGL2RenderingContext' in window &&
    'DecompressionStream' in window &&
    'createImageBitmap' in window &&
    !connection.saveData &&
    // Browsers often call a good connection "3g". A still picture shows until the tour is ready anyway.
    !/2g/.test(connection.effectiveType || '') &&
    deviceMemory > 2 &&
    innerHeight >= 400;
  if (live) document.documentElement.dataset.tour = 'live';
  else delete document.documentElement.dataset.tour;
}

export const TOUR_MODE_SCRIPT = `(${pickTourMode.toString()})()`;
