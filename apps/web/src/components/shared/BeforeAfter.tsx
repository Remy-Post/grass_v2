'use client';

import Image from 'next/image';
import { ChevronsLeftRight } from 'lucide-react';
import { useEffect, useRef, type CSSProperties } from 'react';
import { cn } from '@/lib/cn';
import { calculateViewportScrollProgress } from '@/lib/scroll-motion';

type Props = {
  /** What the two pictures show, for people who cannot see them */
  alt: string;
  beforeSrc: string;
  afterSrc: string;
  beforeLabel: string;
  afterLabel: string;
  /** Names the divider for people who cannot see it */
  sliderLabel: string;
  sizes?: string;
  /** Moves the divider while the page scrolls, until the visitor takes over */
  followScroll?: boolean;
  className?: string;
};

/** Two pictures of the same view with a divider to drag. The divider is a range input, so keys work too. */
export function BeforeAfter({
  alt,
  beforeSrc,
  afterSrc,
  beforeLabel,
  afterLabel,
  sliderLabel,
  sizes = '(min-width: 1024px) 60vw, 100vw',
  followScroll = false,
  className,
}: Props) {
  const figureRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const takenOver = useRef(false);

  const show = (percent: number) => figureRef.current?.style.setProperty('--reveal', `${percent}%`);

  useEffect(() => {
    if (!followScroll || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const figure = figureRef.current;
      if (!figure || takenOver.current) return;
      const box = figure.getBoundingClientRect();
      const progress = calculateViewportScrollProgress(
        {
          scrollY: window.scrollY,
          viewportHeight: window.innerHeight,
          targetTop: box.top + window.scrollY,
          targetHeight: box.height,
        },
        ['start 80%', 'end 60%'],
      );
      const percent = 85 - progress * 60;
      if (inputRef.current) inputRef.current.value = String(percent);
      show(percent);
    };
    const onScroll = () => (frame ||= requestAnimationFrame(update));
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
    };
  }, [followScroll]);

  const label =
    'pointer-events-none absolute top-3 rounded-sm bg-turf/85 px-2.5 py-1 text-sm font-semibold text-paper';
  return (
    <figure
      ref={figureRef}
      style={{ '--reveal': '50%' } as CSSProperties}
      className={cn(
        'group relative aspect-video overflow-hidden rounded-lg bg-surface-alt',
        className,
      )}
    >
      <Image src={afterSrc} alt={alt} fill sizes={sizes} className="object-cover" />
      <div
        className="absolute inset-0"
        style={{ clipPath: 'inset(0 calc(100% - var(--reveal)) 0 0)' }}
      >
        <Image src={beforeSrc} alt="" fill sizes={sizes} className="object-cover" />
      </div>
      <span className={cn(label, 'left-3')}>{beforeLabel}</span>
      <span className={cn(label, 'right-3')}>{afterLabel}</span>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-paper"
        style={{ left: 'var(--reveal)' }}
      >
        <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper text-asphalt shadow-lg outline-accent group-focus-within:outline-4">
          <ChevronsLeftRight size={22} />
        </span>
      </div>
      <input
        ref={inputRef}
        type="range"
        min={2}
        max={98}
        step="any"
        defaultValue={50}
        aria-label={sliderLabel}
        onChange={(event) => {
          takenOver.current = true;
          show(event.currentTarget.valueAsNumber);
        }}
        className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
      />
    </figure>
  );
}
