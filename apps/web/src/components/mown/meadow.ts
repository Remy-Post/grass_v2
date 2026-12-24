import {
  ROWS,
  TONES,
  crossingSeconds,
  grow,
  mowAll,
  plant,
  stripeWidth,
  type Blade,
} from './grass';

type Clipping = { x: number; y: number; vx: number; vy: number; turn: number; life: number };
type Phase = 'tall' | 'mowing' | 'stalled' | 'mown';

type Options = {
  /** For people who asked for less motion: the lawn as it looks at the end */
  calm: boolean;
  /** The share of the way after which the mower gives up. It finishes the lawn when this is left out. */
  stopAt?: number;
};

const MAX_CLIPPINGS = 90;

/** Draws the lawn and drives the mower over it. It only works while something moves and somebody can see it. */
export function createMeadow(canvas: HTMLCanvasElement, { calm, stopAt = 1 }: Options) {
  const pen = canvas.getContext('2d')!;
  let width = 0;
  let height = 0;
  let size = 0;
  let colours: {
    blades: string[];
    roots: string;
    ground: string;
    deck: string;
    dark: string;
    light: string;
  };
  /** Tall blades are dark at the root, where no light gets in */
  let shades: CanvasGradient[] = [];
  let blades: Blade[] = [];
  /** Blades by row and tone, because one fill for many blades is much cheaper than one fill each */
  let batches: Blade[][] = [];
  let clippings: Clipping[] = [];
  let phase: Phase = 'tall';
  let driven = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let onScreen = false;
  let quietFor = 0;
  let gust: { x: number; push: number; reach: number } | undefined;

  const mowerLength = () => size * 0.95;
  /** The rows stand closer together on a wide screen. On a phone the lawn is deeper, see .sign-off in globals.css. */
  const groundAt = (row: number) =>
    height - (height - size * 1.5) * (1 - row / (ROWS - 1)) - size * (0.2 - row * 0.075);
  const mowerX = () => driven * (width + mowerLength() * 2.4) - mowerLength() * 0.4;
  const finalPhase: Phase = stopAt < 1 ? 'stalled' : 'mown';

  function readColours() {
    const style = getComputedStyle(canvas);
    const read = (name: string) => style.getPropertyValue(name).trim();
    colours = {
      blades: read('--blades').split(/\s+/),
      roots: read('--roots'),
      ground: read('--ground'),
      deck: read('--mower-deck'),
      dark: read('--mower-dark'),
      light: read('--mower-light'),
    };
    shades = colours.blades.map((colour, i) => {
      const ground = groundAt(Math.floor(i / TONES));
      const shade = pen.createLinearGradient(0, ground, 0, ground - size * 0.95);
      shade.addColorStop(0, colours.roots);
      shade.addColorStop(1, colour);
      return shade;
    });
  }

  function replant() {
    blades = plant(width, size);
    batches = Array.from({ length: ROWS * TONES }, (_, i) =>
      blades.filter(({ row, tone }) => row * TONES + tone === i),
    );
    clippings = [];
    if (calm) {
      phase = finalPhase;
      driven = stopAt;
    }
    if (phase === 'mown') mowAll(blades);
    if (phase === 'stalled') mowAll(blades.filter(({ x }) => x <= mowerX()));
  }

  function drawBlades(batch: Blade[], ground: number, cut: boolean) {
    pen.beginPath();
    for (const { x, width: w, length, bend, cut: isCut } of batch) {
      if (isCut !== cut) continue;
      const tipX = x + bend * length;
      const tipY = ground - length * (1 - Math.min(0.5, bend * bend * 0.45));
      const midX = x + bend * length * 0.28;
      const midY = ground - length * 0.55;
      pen.moveTo(x - w / 2, ground);
      pen.quadraticCurveTo(midX - w * 0.42, midY, tipX, tipY);
      pen.quadraticCurveTo(midX + w * 0.42, midY, x + w / 2, ground);
    }
    pen.fill();
  }

  function drawRow(row: number) {
    for (let i = row * TONES; i < (row + 1) * TONES; i++) {
      pen.fillStyle = shades[i]!;
      drawBlades(batches[i]!, groundAt(row), false);
      pen.fillStyle = colours.blades[i]!;
      drawBlades(batches[i]!, groundAt(row), true);
    }
  }

  function drawMower() {
    const u = size * 0.62;
    pen.save();
    pen.translate(
      mowerX() - u * 0.62,
      groundAt(1) + size * 0.02 + Math.sin(driven * 90) * size * 0.004,
    );
    pen.lineCap = pen.lineJoin = 'round';

    // Handle, trailing behind
    pen.strokeStyle = colours.dark;
    pen.lineWidth = u * 0.055;
    pen.beginPath();
    pen.moveTo(-u * 0.42, -u * 0.34);
    pen.lineTo(-u * 1.12, -u * 1.12);
    pen.lineTo(-u * 1.34, -u * 1.16);
    pen.stroke();

    // Engine
    pen.fillStyle = colours.dark;
    pen.beginPath();
    pen.roundRect(-u * 0.24, -u * 0.72, u * 0.5, u * 0.34, u * 0.06);
    pen.roundRect(-u * 0.12, -u * 0.8, u * 0.26, u * 0.12, u * 0.04);
    pen.fill();

    // Deck, lower at the front
    pen.fillStyle = colours.deck;
    pen.beginPath();
    pen.moveTo(-u * 0.58, -u * 0.12);
    pen.lineTo(-u * 0.54, -u * 0.42);
    pen.quadraticCurveTo(-u * 0.5, -u * 0.48, -u * 0.4, -u * 0.48);
    pen.lineTo(u * 0.34, -u * 0.46);
    pen.quadraticCurveTo(u * 0.58, -u * 0.42, u * 0.62, -u * 0.12);
    pen.closePath();
    pen.fill();
    pen.fillStyle = colours.light;
    pen.fillRect(-u * 0.44, -u * 0.35, u * 0.84, u * 0.045);

    // Wheels turn as far as the mower has driven
    for (const [x, r] of [
      [-u * 0.4, u * 0.2],
      [u * 0.44, u * 0.16],
    ] as const) {
      pen.save();
      pen.translate(x, -r);
      pen.rotate(mowerX() / r);
      pen.fillStyle = colours.dark;
      pen.beginPath();
      pen.arc(0, 0, r, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = colours.light;
      pen.beginPath();
      pen.arc(0, 0, r * 0.5, 0, Math.PI * 2);
      pen.fill();
      pen.fillStyle = colours.dark;
      pen.fillRect(-r * 0.5, -r * 0.09, r, r * 0.18);
      pen.fillRect(-r * 0.09, -r * 0.5, r * 0.18, r);
      pen.restore();
    }
    pen.restore();
  }

  function draw() {
    pen.clearRect(0, 0, width, height);
    const mown = phase === 'mown' ? width : phase === 'tall' ? -size : mowerX();
    // The dark inside of the long grass, so no lettering shows between the blades. It slants like the
    // blades that the mower pushes over, and its top is ragged so it reads as more grass.
    const ground = groundAt(0);
    const tooth = size * 0.045;
    pen.fillStyle = shades[0]!;
    pen.beginPath();
    pen.moveTo(mown + size * 0.08, ground);
    for (let i = Math.ceil((mown + size * 0.7) / tooth); i * tooth < width + size; i++) {
      pen.lineTo(i * tooth, ground - size * 0.76);
      pen.lineTo((i + 0.5) * tooth, ground - size * (0.86 + 0.16 * Math.sin(i * 12.9)));
    }
    pen.lineTo(width + size, ground);
    pen.fill();
    drawRow(0);
    for (let x = 0, dark = true; x < mown; x += stripeWidth(size), dark = !dark) {
      pen.fillStyle = dark ? colours.ground : colours.blades[TONES + 1]!;
      pen.fillRect(x, groundAt(0) - 1, stripeWidth(size) + 1, height);
    }
    pen.fillStyle = colours.roots;
    pen.fillRect(mown, groundAt(0) - 1, width + size, height);
    drawRow(1);
    if (phase === 'mowing' || phase === 'stalled') drawMower();
    pen.fillStyle = colours.blades[TONES * 2 + 1]!;
    for (const { x, y, turn, life } of clippings) {
      pen.save();
      pen.translate(x, y);
      pen.rotate(turn);
      pen.globalAlpha = Math.min(1, life * 2);
      pen.fillRect(-size * 0.025, -size * 0.006, size * 0.05, size * 0.012);
      pen.restore();
    }
    drawRow(2);
  }

  function step(now: number) {
    frame = 0;
    const dt = Math.min(0.04, (now - last) / 1000 || 0.016);
    last = now;
    time += dt;
    if (phase === 'mowing') {
      driven += dt / crossingSeconds(width);
      if (driven >= stopAt) phase = finalPhase;
    }

    const mower = phase === 'mowing' ? mowerX() : null;
    let moving = phase === 'tall' || phase === 'mowing' || clippings.length > 0;
    for (const blade of blades) {
      const cut = grow(blade, dt, size, { mower, time, gust });
      if (cut && clippings.length < MAX_CLIPPINGS && Math.random() < 0.4) {
        clippings.push({
          x: blade.x - size * 0.5,
          y: groundAt(1) - size * 0.16,
          vx: -size * (0.4 + Math.random() * 1.5),
          vy: -size * (0.6 + Math.random() * 1.5),
          turn: Math.random() * 6,
          life: 1,
        });
      }
      if (Math.abs(blade.speed) > 0.12) moving = true;
    }
    gust = undefined;
    clippings = clippings.filter((piece) => {
      piece.vy += size * 5 * dt;
      piece.x += piece.vx * dt;
      piece.y += piece.vy * dt;
      piece.turn += dt * 9;
      piece.life -= dt * 1.1;
      return piece.life > 0 && piece.y < height;
    });
    draw();

    quietFor = moving ? 0 : quietFor + dt;
    if (quietFor < 0.5) run();
  }

  function run() {
    if (!frame && onScreen && !calm && !document.hidden) frame = requestAnimationFrame(step);
  }

  function wake() {
    quietFor = 0;
    if (!frame) last = performance.now();
    run();
  }

  return {
    resize() {
      const box = canvas.getBoundingClientRect();
      if (!box.width || (box.width === width && box.height === height)) return;
      const density = Math.min(2, devicePixelRatio || 1);
      ({ width, height } = box);
      size = parseFloat(getComputedStyle(canvas).fontSize);
      canvas.width = Math.round(width * density);
      canvas.height = Math.round(height * density);
      pen.setTransform(density, 0, 0, density, 0, 0);
      readColours();
      replant();
      draw();
      wake();
    },
    recolour() {
      if (!width) return;
      readColours();
      draw();
    },
    /** How much of the lawn the visitor sees, from 0 to 1 */
    seen(share: number) {
      onScreen = share > 0;
      if (calm) return;
      if (!onScreen) {
        // Out of sight the grass grows back, ready for the next time.
        if (phase === finalPhase) {
          phase = 'tall';
          driven = 0;
          replant();
          draw();
        }
        return;
      }
      if (share > 0.6 && phase === 'tall') phase = 'mowing';
      wake();
    },
    blow(x: number, push: number) {
      if (calm) return;
      gust = { x, push, reach: size * 0.7 };
      wake();
    },
    wake,
    destroy() {
      cancelAnimationFrame(frame);
      onScreen = false;
    },
  };
}
