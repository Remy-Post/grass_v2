'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { createMeadow } from '@/components/mown/meadow';
import { onThemeChange } from '@/lib/use-theme';

/**
 * The end of every page. Long grass hides the lettering until a mower drives past and cuts it down.
 * Moving the pointer through the grass bends it.
 */
export function MownSignOff({ words }: { words: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current!;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const meadow = createMeadow(canvasRef.current!, { calm });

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
  }, []);

  return (
    <div
      ref={boxRef}
      className="sign-off display"
      style={{ '--letters': words.length } as CSSProperties}
      aria-hidden
    >
      <p>{words}</p>
      <canvas ref={canvasRef} />
    </div>
  );
}
