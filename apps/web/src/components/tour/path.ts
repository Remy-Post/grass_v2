import cameras from './cameras.json';

/** The camera path: which way the tour looks at every point on the timeline. No DOM or WebGL in here. */

export const STOPS = ['arrive', 'mow', 'edge', 'leaves', 'garden', 'home'] as const;
export type Stop = (typeof STOPS)[number];
export type Shape = 'wide' | 'tall';

type Vec3 = [number, number, number];
type Quat = [number, number, number, number];
export type Pose = { pos: Vec3; quat: Quat; tan: [number, number] };
export type Camera = Pose & { near: number; far: number };

export const CAMERAS = cameras as unknown as Record<Shape, Camera[]>;

/** Screens narrower than this get the portrait frames. */
export const TALL_BELOW = 0.85;

/** Metres to the subject of each stop. Parallax pivots here and the slow push-in scales with it. */
const SUBJECT = [15, 9, 7, 6, 3.4, 10];
const PUSH_IN = 0.045;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * t * (t * (6 * t - 15) + 10);

export function rotate([x, y, z, w]: Quat, [a, b, c]: Vec3): Vec3 {
  const tx = 2 * (y * c - z * b);
  const ty = 2 * (z * a - x * c);
  const tz = 2 * (x * b - y * a);
  return [
    a + w * tx + y * tz - z * ty,
    b + w * ty + z * tx - x * tz,
    c + w * tz + x * ty - y * tx,
  ];
}

function slerp(a: Quat, b: Quat, t: number): Quat {
  const cos = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const sign = cos < 0 ? -1 : 1;
  const angle = Math.acos(Math.min(1, Math.abs(cos)));
  const sin = Math.sin(angle);
  const u = sin < 1e-4 ? 1 - t : Math.sin((1 - t) * angle) / sin;
  const v = (sin < 1e-4 ? t : Math.sin(t * angle) / sin) * sign;
  return a.map((n, i) => n * u + b[i]! * v) as Quat;
}

/** Half extents of the part of a frame that fills a screen of this aspect ratio, like object-fit: cover. */
export function cover([x, y]: [number, number], aspect: number): [number, number] {
  return aspect > x / y ? [x, x / aspect] : [y * aspect, y];
}

function forward(pose: Pose, metres: number): Pose {
  const f = rotate(pose.quat, [0, 0, -metres]);
  return { ...pose, pos: pose.pos.map((n, i) => n + f[i]!) as Vec3 };
}

/**
 * A timeline position is one number. Stop k is held from 2k to 2k + 1, and the camera travels to the
 * next stop from 2k + 1 to 2k + 2.
 */
export const TIMELINE_END = STOPS.length * 2 - 1;

export type Layer = { stop: number; reveal: number; alpha: number; pose: Pose };
/** The second layer, when there is one, is the photo of the next stop arriving over the current one. */
export type View = {
  layers: Layer[];
  subject: number;
  /** 0 at a stop, 1 when the camera has moved well away from where the photos were taken. */
  travel: number;
  /** 1 when both layers are seen from the same place, so the second can end softly inside the first. */
  joined: number;
  /** How far torn parts of the second layer open up to show the first. */
  gaps: number;
};

export function viewAt(position: number, shape: Shape, aspect: number): View {
  const p = Math.min(TIMELINE_END, Math.max(0, position));
  const stop = Math.min(STOPS.length - 1, Math.floor(p / 2));
  const hold = clamp01(p - stop * 2);
  const travel = clamp01(p - stop * 2 - 1);
  const rig = (k: number, held: number): Pose => {
    const camera = CAMERAS[shape][k]!;
    const fitted = { ...camera, tan: cover(camera.tan, aspect) };
    return forward(fitted, SUBJECT[k]! * PUSH_IN * held);
  };

  const from = rig(stop, hold);
  if (travel === 0) {
    return { layers: [{ stop, reveal: hold, alpha: 1, pose: from }], subject: SUBJECT[stop]!, travel: 0, joined: 0, gaps: 0 };
  }

  const to = rig(stop + 1, 0);
  const t = ease(travel);
  const subject = mix(SUBJECT[stop]!, SUBJECT[stop + 1]!, t);
  const moving = smooth(0, 0.12, t);

  // The back yard is on the far side of the house, so step towards the window and out of the back door.
  if (STOPS[stop + 1] === 'home') {
    const zoom = 1 - 0.12 * (1 - t);
    const outside = { ...forward(to, -1.2 * (1 - t)), tan: [to.tan[0] * zoom, to.tan[1] * zoom] as [number, number] };
    return {
      subject,
      travel: 1 - t,
      joined: 0,
      gaps: 0,
      layers: [
        { stop, reveal: 1, alpha: 1, pose: forward(from, 0.9 * t) },
        { stop: stop + 1, reveal: 1, alpha: smooth(0.35, 0.65, t), pose: outside },
      ],
    };
  }

  const pose: Pose = {
    pos: from.pos.map((n, i) => mix(n, to.pos[i]!, t)) as Vec3,
    quat: slerp(from.quat, to.quat, t),
    tan: [mix(from.tan[0], to.tan[0], t), mix(from.tan[1], to.tan[1], t)],
  };
  return {
    subject,
    travel: moving,
    joined: 1,
    gaps: 1 - smooth(0.45, 0.7, t),
    layers: [
      { stop, reveal: 1, alpha: 1, pose },
      { stop: stop + 1, reveal: 0, alpha: smooth(0.2, 0.62, t), pose },
    ],
  };
}

/** Where a point on the screen (-1 to 1, y up) meets the ground, in metres on the lot. */
export function groundAt(pose: Pose, x: number, y: number): [number, number] | null {
  const dir = rotate(pose.quat, [x * pose.tan[0], y * pose.tan[1], -1]);
  if (dir[2] > -0.02) return null;
  const t = -pose.pos[2] / dir[2];
  return [pose.pos[0] + dir[0] * t, pose.pos[1] + dir[1] * t];
}

/** Compass heading of the camera in degrees: 0 looks at the house, positive turns right. */
export function heading(pose: Pose): number {
  const [x, y] = rotate(pose.quat, [0, 0, -1]);
  return (Math.atan2(x, y) * 180) / Math.PI;
}
