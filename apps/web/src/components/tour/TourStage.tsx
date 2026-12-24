'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { TourMap, toMap, type TourText } from './TourMap';
import { STOPS, TALL_BELOW, clamp01, heading, type Shape } from './path';
import type { Scene } from './scene';

type Span = { start: number; end: number; copy: HTMLElement | null };

/** Turns the scroll position into a timeline position. See viewAt in path.ts. */
export function timelineAt(y: number, spans: Pick<Span, 'start' | 'end'>[]): number {
  let k = spans.length - 1;
  while (k > 0 && y < spans[k]!.start) k--;
  const { start, end } = spans[k]!;
  if (y <= end || k === spans.length - 1)
    return 2 * k + clamp01((y - start) / Math.max(1, end - start));
  return 2 * k + 1 + clamp01((y - end) / Math.max(1, spans[k + 1]!.start - end));
}

/** How visible the copy of a stop is: gone while the camera walks, there by the time it stops. */
function shownAt(timeline: number, k: number): number {
  const before = 2 * k - timeline;
  const after = timeline - (2 * k + 1);
  return 1 - clamp01((Math.max(before, after) - 0.08) / 0.42);
}

/** Resolves once the page has loaded and the browser has a quiet moment, so the tour never slows the first screen. */
async function pageSettled() {
  // Chrome may get this page ready before anybody opens it.
  if ((document as Document & { prerendering?: boolean }).prerendering) {
    await new Promise((resolve) =>
      document.addEventListener('prerenderingchange', resolve, { once: true }),
    );
  }
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));
  }
  await new Promise<unknown>((resolve) => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(resolve, { timeout: 1000 });
    else setTimeout(resolve, 200);
  });
}

export function TourStage({ text, children }: { text: TourText; children: ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinRef = useRef<SVGGElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const { stops } = text;

  useEffect(() => {
    const stage = stageRef.current!;
    const root = document.documentElement;
    const tour = stage.closest<HTMLElement>('.tour')!;
    if (root.dataset.tour !== 'live') return;

    let canvas = canvasRef.current!;
    let scene: Scene | undefined;
    let shape: Shape | undefined;
    let spans: Span[] = [];
    let stopped = false;
    let label = '';

    const measure = () => {
      const header = parseFloat(getComputedStyle(stage).top) || 0;
      spans = Array.from(tour.querySelectorAll<HTMLElement>('.tour-stop'), (stop) => {
        const start = stop.getBoundingClientRect().top + window.scrollY - header;
        const frame = stop.querySelector<HTMLElement>('.tour-frame')!;
        return {
          start,
          end: start + stop.offsetHeight - frame.offsetHeight,
          copy: stop.querySelector<HTMLElement>('.tour-copy'),
        };
      });
    };

    const onScroll = () => {
      if (!spans.length) return;
      const timeline = timelineAt(window.scrollY, spans);
      spans.forEach(({ copy }, k) =>
        copy?.style.setProperty('--shown', shownAt(timeline, k).toFixed(3)),
      );
      const next = stops[STOPS[Math.min(STOPS.length - 1, Math.round((timeline - 0.5) / 2))]!];
      if (labelRef.current && next !== label) labelRef.current.textContent = label = next;
      scene?.seek(timeline);
    };

    const showStills = () => {
      stopped = true;
      scene?.destroy();
      scene = undefined;
      delete root.dataset.tour;
    };

    const start = async () => {
      const wanted: Shape = stage.clientWidth / stage.clientHeight < TALL_BELOW ? 'tall' : 'wide';
      if (stopped || wanted === shape) return;
      shape = wanted;
      await pageSettled();
      const { createScene } = await import('./scene');
      if (stopped || wanted !== shape) return;
      if (scene) {
        // Turning the phone swaps the picture set, which needs a fresh canvas.
        scene.destroy();
        const fresh = canvas.cloneNode() as HTMLCanvasElement;
        delete fresh.dataset.ready;
        canvas.replaceWith(fresh);
        canvas = fresh;
      }
      try {
        scene = createScene(canvas, {
          shape,
          onReady: () => (canvas.dataset.ready = ''),
          onFail: showStills,
          onCamera: (pose) => {
            const [x, y] = toMap(pose.pos[0], pose.pos[1]);
            pinRef.current?.setAttribute(
              'transform',
              `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${heading(pose).toFixed(1)})`,
            );
          },
        });
      } catch {
        showStills();
        return;
      }
      onScroll();
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const box = stage.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * 2 - 1;
      const y = 1 - ((event.clientY - box.top) / box.height) * 2;
      scene?.point(Math.abs(x) <= 1 && Math.abs(y) <= 1 ? [x, y] : null);
    };
    const onLeave = () => scene?.point(null);

    const sizes = new ResizeObserver(() => {
      if (stopped) return;
      measure();
      onScroll();
      void start();
      scene?.resize();
    });
    sizes.observe(stage);
    sizes.observe(tour);

    const inView = new IntersectionObserver(([entry]) => scene?.setVisible(entry!.isIntersecting));
    inView.observe(stage);

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', showStills);
    window.addEventListener('scroll', onScroll, { passive: true });
    tour.addEventListener('pointermove', onPointer, { passive: true });
    tour.addEventListener('pointerleave', onLeave);

    return () => {
      stopped = true;
      sizes.disconnect();
      inView.disconnect();
      motion.removeEventListener('change', showStills);
      window.removeEventListener('scroll', onScroll);
      tour.removeEventListener('pointermove', onPointer);
      tour.removeEventListener('pointerleave', onLeave);
      scene?.destroy();
    };
  }, [stops]);

  return (
    <div ref={stageRef} className="tour-stage" data-move="photo">
      {children}
      <canvas ref={canvasRef} className="tour-canvas" aria-hidden />
      <div className="tour-shade" />
      <TourMap text={text} pinRef={pinRef} labelRef={labelRef} />
    </div>
  );
}
