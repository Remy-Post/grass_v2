import { FRAGMENT, VERTEX } from './shaders';
import { CAMERAS, STOPS, clamp01, groundAt, rotate, viewAt, type Pose, type Shape, type View } from './path';

/** Vertices along the long and short side of a frame. Must match GRID in assets/yard/pack.py. */
const LONG = 256;
const SHORT = 144;

/** The lawn the visitor has mown by hand, painted as a small map of the front yard. */
const MOWN = { cols: 128, rows: 160, x: -8.5, y: -17.5, width: 11, depth: 16 };

const TIERS: Record<Shape, { small: number; medium: number; large: number }> = {
  wide: { small: 480, medium: 1600, large: 2560 },
  tall: { small: 270, medium: 1080, large: 1080 },
};

const WIND_SECONDS = 5;

/** The page opens with a few passes of the mower, so visitors see what the pointer does. */
const OPENING = { wide: { x: 1.15, lanes: 3 }, tall: { x: -0.6, lanes: 3 }, width: 0.6, seconds: 1.7, from: -13.1, to: -3.4 };
const MAX_PIXELS = { wide: 4_200_000, tall: 1_900_000 };

export type Scene = {
  /** Moves the camera to a timeline position. See viewAt for what the number means. */
  seek(position: number): void;
  /** Pointer position on the canvas from -1 to 1 with y up, or null when it has left. */
  point(at: [number, number] | null): void;
  resize(): void;
  setVisible(visible: boolean): void;
  destroy(): void;
};

type Options = {
  shape: Shape;
  /** The first sharp frame is on the canvas. */
  onReady(): void;
  /** The scene cannot run or has stopped. The page should show the still pictures. */
  onFail(): void;
  /** Called with the camera of every drawn frame. */
  onCamera(pose: Pose): void;
};

type Frame = { texture: WebGLTexture; tier: number };

/** Lets the browser handle taps and scrolling between two pieces of work. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve));

export function createScene(canvas: HTMLCanvasElement, options: Options): Scene {
  const { shape } = options;
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    failIfMajorPerformanceCaveat: true,
  });
  if (!context) throw new Error('WebGL2 is not available');
  const gl = context;
  const program = gl.createProgram();
  let at: ReturnType<typeof findUniforms>;

  const cols = (shape === 'wide' ? LONG : SHORT) + 2;
  const rows = (shape === 'wide' ? SHORT : LONG) + 2;
  const surfaces: WebGLVertexArrayObject[] = [];
  const indexCount = (cols - 1) * (rows - 1) * 6;

  const abort = new AbortController();
  const frames = new Map<string, Frame>();
  const pending = new Set<string>();
  const anisotropy = gl.getExtension('EXT_texture_filter_anisotropic');
  let format: 'avif' | 'webp' = 'avif';

  const mown = new Uint8Array(MOWN.cols * MOWN.rows);
  const mownTexture = gl.createTexture();
  let mownChanged = true;
  let lastCut: [number, number] | null = null;

  let target = 0;
  let position = 0;
  let pointer: [number, number] = [0, 0];
  let parallax: [number, number] = [0, 0];
  let visible = true;
  let ready = false;
  let ended = false;
  let raf = 0;
  let previous = 0;
  let clock = 0;
  let windUntil = 0;
  let opening = -1;
  let quality = 1;
  let slowFrames = 0;
  let view: View = viewAt(0, shape, 1);

  async function link() {
    const shaders = ([[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const).map(([type, source]) => {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    // Asking for the result before it is there makes the whole page wait for the compiler.
    const parallel = gl.getExtension('KHR_parallel_shader_compile');
    while (parallel && !ended && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) await breathe();
    if (ended) return;
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const logs = [...shaders.map((shader) => gl.getShaderInfoLog(shader)), gl.getProgramInfoLog(program)];
      throw new Error(logs.filter(Boolean).join('\n') || 'Program did not link');
    }
    for (const shader of shaders) gl.deleteShader(shader);
    at = findUniforms();
  }

  function findUniforms() {
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    return {
      grid: uniform('uGrid'), tan: uniform('uTan'), inverse: uniform('uInverse'), pos: uniform('uPos'),
      rot: uniform('uRot'), viewProj: uniform('uViewProj'), before: uniform('uBefore'), after: uniform('uAfter'),
      mown: uniform('uMown'), stop: uniform('uStop'), reveal: uniform('uReveal'), alpha: uniform('uAlpha'),
      joined: uniform('uJoined'), gaps: uniform('uGaps'), travel: uniform('uTravel'), time: uniform('uTime'), wind: uniform('uWind'),
    };
  }

  // ── Loading ────────────────────────────────────────────────────────────

  async function loadSurfaces() {
    const response = await fetch(`/tour/depth-${shape}.dat`, { signal: abort.signal });
    if (!response.ok || !response.body) throw new Error(`Depth file returned ${response.status}`);
    const unpacked = response.body.pipeThrough(new DecompressionStream('gzip'));
    const deltas = new Uint16Array(await new Response(unpacked).arrayBuffer());
    if (ended) return;

    const index = new Uint16Array(indexCount);
    let n = 0;
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const a = r * cols + c;
        index[n++] = a;
        index[n++] = a + cols;
        index[n++] = a + 1;
        index[n++] = a + 1;
        index[n++] = a + cols;
        index[n++] = a + cols + 1;
      }
    }
    const indexBuffer = gl.createBuffer();
    const size = (cols - 2) * (rows - 2);
    for (let k = 0; k < STOPS.length; k++) {
      await breathe();
      if (ended) return;
      const camera = CAMERAS[shape][k]!;
      const { depth, edge } = surface(deltas.subarray(k * size, (k + 1) * size), camera.near / camera.far);
      const vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, depth, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 1, gl.UNSIGNED_SHORT, true, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, edge, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 1, gl.UNSIGNED_BYTE, true, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
      if (k === 0) gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      surfaces.push(vao);
    }
  }

  /** Undoes the row differences, adds the outer ring, and marks where the surface tears. */
  function surface(deltas: Uint16Array, floor: number) {
    const w = cols - 2;
    const h = rows - 2;
    const inner = new Uint16Array(deltas);
    const inverse = new Float32Array(inner.length);
    for (let i = 0; i < inner.length; i++) {
      if (i >= w) inner[i] = inner[i]! + inner[i - w]!;
      inverse[i] = floor + (inner[i]! / 65535) * (1 - floor);
    }
    const gap = (i: number, j: number) => Math.abs(inverse[i]! - inverse[j]!) / Math.max(inverse[i]!, inverse[j]!);
    const depth = new Uint16Array(cols * rows);
    const edge = new Uint8Array(cols * rows);
    for (let r = 0; r < rows; r++) {
      const y = Math.min(h - 1, Math.max(0, r - 1));
      for (let c = 0; c < cols; c++) {
        const x = Math.min(w - 1, Math.max(0, c - 1));
        const i = y * w + x;
        let jump = 0;
        if (x > 0) jump = gap(i, i - 1);
        if (x < w - 1) jump = Math.max(jump, gap(i, i + 1));
        if (y > 0) jump = Math.max(jump, gap(i, i - w));
        if (y < h - 1) jump = Math.max(jump, gap(i, i + w));
        depth[r * cols + c] = inner[i]!;
        edge[r * cols + c] = Math.round(clamp01((jump - 0.12) / 0.2) * 255);
      }
    }
    return { depth, edge };
  }

  async function loadFrame(name: string, tier: number) {
    const key = `${name}-${tier}`;
    if (pending.has(key) || (frames.get(name)?.tier ?? 0) >= tier) return;
    pending.add(key);
    try {
      let bitmap: ImageBitmap;
      try {
        bitmap = await fetchBitmap(name, tier);
      } catch (error) {
        if (ended || format === 'webp') throw error;
        // Not every browser decodes AVIF. There is no large WebP, so ask for the medium one.
        format = 'webp';
        bitmap = await fetchBitmap(name, Math.min(tier, TIERS[shape].medium));
      }
      if (ended) return bitmap.close();
      const old = frames.get(name);
      if ((old?.tier ?? 0) > tier) return bitmap.close();
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      if (anisotropy) gl.texParameterf(gl.TEXTURE_2D, anisotropy.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      bitmap.close();
      if (old) gl.deleteTexture(old.texture);
      frames.set(name, { texture, tier });
      wake();
    } finally {
      pending.delete(key);
    }
  }

  async function fetchBitmap(name: string, tier: number) {
    const response = await fetch(`/tour/${name}-${tier}.${format}`, { signal: abort.signal });
    if (!response.ok) throw new Error(`${name} returned ${response.status}`);
    return createImageBitmap(await response.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
  }

  const suffix = shape === 'tall' ? '-tall' : '';
  const names = (k: number) =>
    STOPS[k] === 'home' ? [`home${suffix}-after`] : [`${STOPS[k]}${suffix}-before`, `${STOPS[k]}${suffix}-after`];
  const sharpTier = () => (canvas.width > 1750 && format === 'avif' ? TIERS[shape].large : TIERS[shape].medium);

  /** Keeps the current and neighbouring stops sharp and lets the others fall back to the small copy. */
  function manageFrames() {
    if (!ready) return;
    const near = Math.round(position / 2);
    const keep = shape === 'tall' ? 1 : 2;
    for (let k = 0; k < STOPS.length; k++) {
      const distance = Math.abs(k - near);
      for (const name of names(k)) {
        const have = frames.get(name)?.tier ?? 0;
        if (distance <= 1) void loadFrame(name, sharpTier()).catch(() => {});
        else if (distance > keep && have > TIERS[shape].small && !pending.has(`${name}-${TIERS[shape].small}`)) {
          gl.deleteTexture(frames.get(name)!.texture);
          frames.delete(name);
          void loadFrame(name, TIERS[shape].small).catch(() => {});
        }
      }
    }
  }

  async function start() {
    const first = names(0)[0]!;
    await Promise.all([link(), loadSurfaces(), loadFrame(first, sharpTier())]);
    if (ended) return;
    ready = true;
    draw();
    options.onReady();
    windUntil = clock + WIND_SECONDS;
    opening = 0;
    wake();
    // A small copy of every frame first, so fast scrolling always has something to show.
    for (let k = 0; k < STOPS.length; k++) {
      await Promise.allSettled(names(k).map((name) => loadFrame(name, TIERS[shape].small)));
    }
    manageFrames();
  }

  // ── Mowing by hand ─────────────────────────────────────────────────────

  function cut(to: [number, number]) {
    const from = lastCut ?? to;
    lastCut = to;
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const steps = Math.max(1, Math.ceil(length / 0.12));
    const px = MOWN.width / MOWN.cols;
    const py = MOWN.depth / MOWN.rows;
    const radius = 0.36;
    for (let s = 0; s <= steps; s++) {
      const x = (from[0] + ((to[0] - from[0]) * s) / steps - MOWN.x) / px;
      const y = (from[1] + ((to[1] - from[1]) * s) / steps - MOWN.y) / py;
      for (let r = Math.max(0, Math.floor(y - radius / py)); r <= Math.min(MOWN.rows - 1, y + radius / py); r++) {
        for (let c = Math.max(0, Math.floor(x - radius / px)); c <= Math.min(MOWN.cols - 1, x + radius / px); c++) {
          const inside = 1 - Math.hypot((c - x) * px, (r - y) * py) / radius;
          const i = r * MOWN.cols + c;
          if (inside > 0) mown[i] = Math.max(mown[i]!, Math.min(255, inside * 700));
        }
      }
    }
    mownChanged = true;
  }

  // ── Drawing ────────────────────────────────────────────────────────────

  function draw() {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0.55, 0.64, 0.7, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(program);

    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, mownTexture);
    if (mownChanged) {
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, MOWN.cols, MOWN.rows, 0, gl.RED, gl.UNSIGNED_BYTE, mown);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      mownChanged = false;
    }

    gl.uniform1i(at.before, 0);
    gl.uniform1i(at.after, 1);
    gl.uniform1i(at.mown, 2);
    gl.uniform2i(at.grid, cols, rows);
    gl.uniform1f(at.time, clock);
    gl.uniform1f(at.wind, clamp01((windUntil - clock) / 1.5));

    view.layers.forEach((layer, i) => {
      const found = names(layer.stop).map((name) => frames.get(name)?.texture);
      const before = found[0] ?? found[1];
      const after = found[1] ?? found[0];
      const vao = surfaces[layer.stop];
      if (!before || !after || !vao) return;
      if (i > 0) gl.clear(gl.DEPTH_BUFFER_BIT);

      const camera = CAMERAS[shape][layer.stop]!;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, before);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, after);
      gl.uniform2fv(at.tan, camera.tan);
      gl.uniform2f(at.inverse, 1 / camera.far, 1 / camera.near);
      gl.uniform3fv(at.pos, camera.pos);
      gl.uniformMatrix3fv(at.rot, false, [
        ...rotate(camera.quat, [1, 0, 0]), ...rotate(camera.quat, [0, 1, 0]), ...rotate(camera.quat, [0, 0, 1]),
      ]);
      gl.uniformMatrix4fv(at.viewProj, false, viewProjection(layer.pose));
      gl.uniform1i(at.stop, layer.stop);
      gl.uniform1f(at.reveal, layer.reveal);
      gl.uniform1f(at.alpha, layer.alpha);
      gl.uniform1f(at.joined, i > 0 ? view.joined : 0);
      gl.uniform1f(at.gaps, i > 0 ? view.gaps : 0);
      gl.uniform1f(at.travel, view.travel);
      gl.bindVertexArray(vao);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
    });
    gl.bindVertexArray(null);
    options.onCamera(view.layers[0]!.pose);
  }

  /** View and projection in one matrix. The pointer slides the camera sideways while the subject stays put. */
  function viewProjection({ pos, quat, tan }: Pose): Float32Array {
    const right = rotate(quat, [1, 0, 0]);
    const up = rotate(quat, [0, 1, 0]);
    const back = rotate(quat, [0, 0, 1]);
    const slide = [parallax[0] * view.subject * 0.02, parallax[1] * view.subject * 0.008] as const;
    const eye = pos.map((n, i) => n + right[i]! * slide[0] + up[i]! * slide[1]);
    const dot = (a: number[], b: number[]) => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
    const [near, far] = [0.08, 120];
    const m = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      const x = c < 3 ? right[c]! : -dot(right, eye);
      const y = c < 3 ? up[c]! : -dot(up, eye);
      const z = c < 3 ? back[c]! : -dot(back, eye);
      m[c * 4] = (x - (z * slide[0]) / view.subject) / tan[0];
      m[c * 4 + 1] = (y - (z * slide[1]) / view.subject) / tan[1];
      m[c * 4 + 2] = (z * (far + near)) / (near - far) + (c === 3 ? (2 * far * near) / (near - far) : 0);
      m[c * 4 + 3] = -z;
    }
    return m;
  }

  // ── Frame loop. It sleeps when nothing on screen is moving. ────────────

  function wake() {
    if (raf || ended || !visible || !ready) return;
    previous = 0;
    raf = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    raf = 0;
    if (ended || !visible) return;
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 1 / 60;
    const settled =
      Math.abs(target - position) < 0.0005 &&
      Math.abs(pointer[0] - parallax[0]) + Math.abs(pointer[1] - parallax[1]) < 0.002;
    const mowing = opening >= 0 && opening < OPENING[shape].lanes;
    const windy = position < 3 && windUntil > clock;

    // Wind alone does not need more than 30 frames a second.
    if (settled && !mowing && windy && previous && dt < 1 / 35) {
      raf = requestAnimationFrame(tick);
      return;
    }
    previous = now;
    clock += dt;
    watchSpeed(dt, settled);

    position = settled ? target : position + (target - position) * (1 - Math.exp(-dt * 9));
    const follow = 1 - Math.exp(-dt * 5);
    parallax = [parallax[0] + (pointer[0] - parallax[0]) * follow, parallax[1] + (pointer[1] - parallax[1]) * follow];

    if (mowing) {
      const { x, lanes } = OPENING[shape];
      opening = position > 1 ? lanes : Math.min(lanes, opening + dt / OPENING.seconds);
      const lane = Math.min(lanes - 1, Math.floor(opening));
      const along = lane % 2 ? 1 - (opening - lane) : opening - lane;
      cut([x - lane * OPENING.width, OPENING.from + along * (OPENING.to - OPENING.from)]);
      if (opening >= lanes) lastCut = null;
    }

    view = viewAt(position, shape, canvas.width / canvas.height);
    draw();
    manageFrames();
    if (!settled || mowing || windy) raf = requestAnimationFrame(tick);
  }

  /** Drops the resolution a step when the device cannot keep up. */
  function watchSpeed(dt: number, settled: boolean) {
    if (settled) return;
    slowFrames = dt > 1 / 40 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
    if (slowFrames < 24 || quality < 0.5) return;
    slowFrames = 0;
    quality *= 0.75;
    resize();
  }

  function resize() {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const wanted = Math.min(window.devicePixelRatio || 1, 2);
    const ratio = Math.min(wanted, Math.sqrt(MAX_PIXELS[shape] / (w * h))) * quality;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    view = viewAt(position, shape, w / h);
    if (ready) draw();
  }

  function end() {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(raf);
    abort.abort();
  }

  function onLost(event: Event) {
    event.preventDefault();
    if (ended) return;
    end();
    options.onFail();
  }
  canvas.addEventListener('webglcontextlost', onLost);

  resize();
  start().catch((error: unknown) => {
    if (ended) return;
    console.warn('The 3D tour could not start, showing pictures instead.', error);
    end();
    options.onFail();
  });

  return {
    seek(next) {
      target = next;
      if (!ready) position = next;
      windUntil = clock + WIND_SECONDS;
      wake();
    },
    point(next) {
      pointer = next ?? [0, 0];
      windUntil = clock + WIND_SECONDS;
      const layer = view.layers[0]!;
      if (!next || !ready || opening < OPENING[shape].lanes || position > 1.2) lastCut = null;
      else {
        const ground = groundAt(layer.pose, next[0], next[1]);
        if (ground && ground[1] < -1.8 && ground[0] < 1.6) cut(ground);
        else lastCut = null;
      }
      wake();
    },
    resize,
    setVisible(next) {
      visible = next;
      if (visible) wake();
    },
    destroy() {
      canvas.removeEventListener('webglcontextlost', onLost);
      end();
      for (const { texture } of frames.values()) gl.deleteTexture(texture);
      frames.clear();
      gl.deleteTexture(mownTexture);
      gl.deleteProgram(program);
    },
  };
}
