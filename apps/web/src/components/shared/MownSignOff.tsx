'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { createMeadow } from '@/components/mown/meadow';
import { cn } from '@/lib/cn';
import { onThemeChange } from '@/lib/use-theme';

type Props = {
  words: string;
  /** Fills the lower part of the screen, on pages that are nothing but a message */
  scene?: boolean;
  /** Lets the mower stall on the way, as a share of the whole way */
  stopAt?: number;
};

/**
 * The end of every page. Long grass hides the lettering until a mower drives past and cuts it down.
 * Moving the pointer through the grass bends it.
 */
export function MownSignOff({ words, scene = false, stopAt }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const meadow = createMeadow(canvasRef.current!, { calm, stopAt });

    const sizes = new ResizeObserver(() => meadow.resize());
    sizes.observe(box);
    const view = new IntersectionObserver(
      (entries) => meadow.seen(entries.at(-1)!.intersectionRatio),
      {
        threshold: [0, 0.3, 0.61, 0.9],
      },
    );
    view.observe(box);

    const onPointer = (event: PointerEvent) => {
      const push = Math.max(-6, Math.min(6, event.movementX * 0.35));
      if (push) meadow.blow(event.clientX - box.getBoundingClientRect().left, push);
    };
    box.addEventListener('pointermove', onPointer, { passive: true });
    document.addEventListener('visibilitychange', meadow.wake);
    const stopListening = onThemeChange(meadow.recolour);

    return () => {
      sizes.disconnect();
      view.disconnect();
      box.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', meadow.wake);
      stopListening();
      meadow.destroy();
    };
  }, [stopAt]);

  return (
    <div
      ref={boxRef}
      className={cn('sign-off display', scene && 'is-scene')}
      style={{ '--letters': words.length } as CSSProperties}
      aria-hidden
    >
      <p>{words}</p>
      <canvas ref={canvasRef} />
    </div>
  );
}
