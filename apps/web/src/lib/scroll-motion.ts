type ViewportOffset = readonly [string, string];

type ScrollProgressInput = {
  scrollY: number;
  viewportHeight: number;
  targetTop: number;
  targetHeight: number;
};

const DEFAULT_OFFSET: ViewportOffset = ['start end', 'end start'];

function resolvePoint(point: string, length: number): number {
  if (point === 'start') return 0;
  if (point === 'center') return length / 2;
  if (point === 'end') return length;
  if (point.endsWith('%')) return (Number.parseFloat(point) / 100) * length;
  return Number.parseFloat(point) || 0;
}

function resolveScrollPosition(offset: string, input: ScrollProgressInput): number {
  const [targetPoint = 'start', viewportPoint = 'start'] = offset.trim().split(/\s+/);
  return (
    input.targetTop +
    resolvePoint(targetPoint, input.targetHeight) -
    resolvePoint(viewportPoint, input.viewportHeight)
  );
}

/** How far an element has moved through the window, from 0 to 1. Offsets read "element point, window point". */
export function calculateViewportScrollProgress(
  input: ScrollProgressInput,
  offset: ViewportOffset = DEFAULT_OFFSET,
): number {
  const start = resolveScrollPosition(offset[0], input);
  const end = resolveScrollPosition(offset[1], input);
  if (start === end) return input.scrollY >= end ? 1 : 0;
  return Math.max(0, Math.min(1, (input.scrollY - start) / (end - start)));
}
