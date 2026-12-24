/** The grass at the bottom of the page: where every blade stands, and what the mower and the wind do to it. */

export type Blade = {
  x: number;
  /** 0 is the back row, 2 the front */
  row: number;
  /** 0 to 2, dark to light. Neighbouring blades share a tone, so the cut lawn shows stripes. */
  tone: number;
  width: number;
  tall: number;
  short: number;
  length: number;
  /** How far the tip leans to the right, as a share of the length */
  lean: number;
  bend: number;
  speed: number;
  cut: boolean;
};

export const ROWS = 3;
export const TONES = 3;

/** Seeded, so the grass does not jump to a new shape when the window changes size. */
export function seededRandom(seed = 7) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** How wide the mower leaves its light and dark stripes */
export const stripeWidth = (size: number) => Math.max(56, size * 0.62);

/** `size` is the height of the lettering behind the grass. Everything is measured against it. */
export function plant(width: number, size: number): Blade[] {
  const random = seededRandom();
  const gap = Math.max(2.4, size * 0.017);
  const stripe = stripeWidth(size);
  const blades: Blade[] = [];
  for (let row = 0; row < ROWS; row++) {
    for (let x = -gap * 4; x < width + gap * 4; x += gap) {
      // Tall enough to hide the lettering, with a ragged top.
      const tall = size * (0.84 + random() ** 1.6 * 0.42 + row * 0.05);
      blades.push({
        x: x + (random() - 0.5) * gap * 1.6,
        row,
        tone: (Math.floor(x / stripe) & 1) + (random() < 0.25 ? 1 : 0),
        width: gap * (1.4 + random() * 1.3),
        tall,
        short: size * (0.085 + random() * 0.035),
        length: tall,
        lean: (random() - 0.5) * 0.36,
        bend: 0,
        speed: 0,
        cut: false,
      });
    }
  }
  return blades;
}

export type Forces = {
  /** Where the front of the mower is, or null when it is not on the lawn */
  mower: number | null;
  time: number;
  /** Wind from the visitor's pointer */
  gust?: { x: number; push: number; reach: number };
};

/** Moves one blade forward. Returns true at the moment the mower cuts it. */
export function grow(
  blade: Blade,
  dt: number,
  size: number,
  { mower, time, gust }: Forces,
): boolean {
  let pull = blade.lean + Math.sin(time * 1.4 + blade.x * 0.014 + blade.row) * 0.045;
  let cutNow = false;
  if (mower !== null && !blade.cut) {
    const ahead = blade.x - mower;
    if (ahead <= 0) cutNow = blade.cut = true;
    else if (ahead < size * 0.35) pull += 0.5 * (1 - ahead / (size * 0.35));
  }
  if (gust) {
    const near = 1 - Math.abs(blade.x - gust.x) / gust.reach;
    if (near > 0) blade.speed += gust.push * near;
  }
  blade.speed += (pull - blade.bend) * 90 * dt;
  blade.speed *= Math.exp(-7 * dt);
  blade.bend = Math.max(-1.2, Math.min(1.2, blade.bend + blade.speed * dt));
  if (blade.cut) blade.length += (blade.short - blade.length) * Math.min(1, dt * 24);
  return cutNow;
}

/** Lays the lawn down as it looks after the mower, for people who asked for less motion. */
export function mowAll(blades: Blade[]) {
  for (const blade of blades) {
    blade.cut = true;
    blade.length = blade.short;
    blade.bend = blade.lean;
  }
}

/** A wide lawn takes longer, within reason. */
export const crossingSeconds = (width: number) => Math.min(4.4, Math.max(2.8, width / 380));
