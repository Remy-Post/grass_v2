import type { Messages } from '@/messages';
import { CAMERAS, STOPS, heading } from './path';

export type TourText = Pick<Messages['tour'], 'map' | 'stops'>;

/** The lot from above, street on the left. Lot metres become map units: across = y + 21, down = x + 9. */
export const toMap = (x: number, y: number) => [y + 21, x + 9] as const;

/** Rounded so the server and the browser write the same number. */
const n = (value: number) => Math.round(value * 100) / 100;

export function TourMap({
  text,
  pinRef,
  labelRef,
}: {
  text: TourText;
  pinRef: React.Ref<SVGGElement>;
  labelRef: React.Ref<HTMLParagraphElement>;
}) {
  const first = CAMERAS.wide[0]!;
  const [px, py] = toMap(first.pos[0], first.pos[1]);
  return (
    <nav className="tour-map" aria-label={text.map} data-walk>
      <svg viewBox="-3 -1 50 20" fill="none" stroke="currentColor" strokeWidth="0.28">
        <rect x="4" y="1" width="41" height="16" fill="rgb(20 50 31 / 0.72)" />
        <path d="M6.2 1v16M7.8 1v16" opacity="0.6" />
        <path d="M4 10.5h14M4 15.6h14" opacity="0.6" />
        <circle cx="13.2" cy="3.9" r="2.5" fill="currentColor" fillOpacity="0.22" opacity="0.8" />
        <rect
          x="19.2"
          y="3.1"
          width="1.8"
          height="4.7"
          fill="currentColor"
          fillOpacity="0.22"
          opacity="0.8"
        />
        <path
          d="M21 3.4h10v12.2H18v-5.3h3zM21 9.5h10M18 12.95h3"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path d="M31 8.2h3.4v5.4H31M43.4 1v16" opacity="0.6" />
        {STOPS.map((stop, i) => {
          const [x, y] = toMap(CAMERAS.wide[i]!.pos[0], CAMERAS.wide[i]!.pos[1]);
          return (
            <a key={stop} href={`#tour-${stop}`} aria-label={text.stops[stop]}>
              <circle cx={n(x)} cy={n(y)} r="2" fill="transparent" stroke="none" />
              <circle cx={n(x)} cy={n(y)} r="0.62" fill="currentColor" stroke="none" />
            </a>
          );
        })}
        <g
          ref={pinRef}
          transform={`translate(${n(px)} ${n(py)}) rotate(${n(heading(first))})`}
          stroke="none"
          pointerEvents="none"
        >
          <path d="M0 0L6.5 -3.4A7.3 7.3 0 0 1 6.5 3.4Z" fill="#f5c518" opacity="0.5" />
          <circle r="1.15" fill="#f5c518" />
        </g>
      </svg>
      <p ref={labelRef} className="tour-map-label mt-2 text-right text-sm font-medium" aria-hidden>
        {text.stops.arrive}
      </p>
    </nav>
  );
}
