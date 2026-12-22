/** Rebuilds a photo as a surface: every grid point is pushed out to the depth Blender measured for it. */
export const VERTEX = `#version 300 es
layout(location = 0) in float aDepth;
layout(location = 1) in float aEdge;
uniform ivec2 uGrid;
uniform vec2 uTan;
uniform vec2 uInverse;
uniform vec3 uPos;
uniform mat3 uRot;
uniform mat4 uViewProj;
out vec2 vUv;
out vec3 vWorld;
out float vEdge;
out float vDist;

// The outermost ring of points sits this far outside the photo and shows it mirrored, so a turning
// camera never finds the end of the picture.
const float SKIRT = 0.8;

void main() {
  ivec2 g = ivec2(gl_VertexID % uGrid.x, gl_VertexID / uGrid.x);
  vec2 uv = vec2(g - 1) / vec2(uGrid - 3);
  uv += SKIRT * (vec2(equal(g, uGrid - 1)) - vec2(equal(g, ivec2(0))));
  float z = 1.0 / mix(uInverse.x, uInverse.y, aDepth);
  vec3 view = vec3((uv.x * 2.0 - 1.0) * uTan.x * z, (1.0 - uv.y * 2.0) * uTan.y * z, -z);
  vWorld = uRot * view + uPos;
  vUv = uv;
  vEdge = aEdge;
  vDist = z;
  gl_Position = uViewProj * vec4(vWorld, 1.0);
}`;

export const FRAGMENT = `#version 300 es
precision highp float;
in vec2 vUv;
in vec3 vWorld;
in float vEdge;
in float vDist;
uniform sampler2D uBefore;
uniform sampler2D uAfter;
uniform sampler2D uMown;
uniform int uStop;
uniform float uReveal;
uniform float uAlpha;
uniform float uJoined;
uniform float uGaps;
uniform float uTravel;
uniform float uTime;
uniform float uWind;
uniform vec2 uTan;
uniform vec3 uPos;
uniform mat3 uRot;
out vec4 color;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

// 0 shows the yard as it was, 1 shows it finished. All of it is measured in metres on the lot, so the
// work follows the ground and not the screen.
float finished(vec3 w) {
  float rough = noise(w.xy * 9.0) - 0.5;
  if (uStop <= 1) {
    vec2 at = vec2((w.x + 8.5) / 11.0, (w.y + 17.5) / 16.0);
    float mown = smoothstep(0.35, 0.65, texture(uMown, at).r + rough * 0.35);
    if (uStop == 0) return mown;
    // One mower width at a time, up and back.
    float lane = clamp(floor((w.x + 7.9 + rough * 0.09) / 0.62), 0.0, 14.0);
    float along = clamp((w.y + 14.2) / 12.4, 0.0, 1.0);
    if (mod(lane, 2.0) > 0.5) along = 1.0 - along;
    float done = uReveal * 15.4 - lane;
    return max(mown, smoothstep(-0.02, 0.02, done - along + rough * 0.03));
  }
  if (uStop == 2) {
    float front = -12.4 + 10.8 * pow(uReveal, 1.5);
    return smoothstep(-0.05, 0.05, front - w.y + rough * 0.3);
  }
  if (uStop == 3) {
    vec2 away = normalize((uRot * vec3(0.0, 0.0, -1.0)).xy);
    float front = -0.8 + 24.0 * pow(uReveal, 1.7);
    float drift = noise(w.xy * 0.9) * 2.2 + rough * 0.8;
    return smoothstep(-0.15, 0.15, front - dot(w.xy - uPos.xy, away) - drift + 1.1);
  }
  if (uStop == 4) {
    float front = mix(-9.0, 1.6, uReveal);
    return smoothstep(-0.06, 0.06, front - w.x + rough * 0.45);
  }
  return 1.0;
}

void main() {
  float hole = vEdge * uGaps;
  if (hole > 0.75) discard;

  // How far a point lies outside its photo, where only a mirror image is left to show.
  vec2 past = max(-vUv, vUv - 1.0);
  float outside = max(past.x, past.y);
  // An arriving photo stops softly at its own border. Under it, the leaving photo goes out of focus where
  // it runs out of picture or gets stretched, which reads as motion and not as a mistake.
  float inside = mix(1.0, smoothstep(0.0, -0.09, outside), uJoined);
  if (inside <= 0.0) discard;
  float blur = uTravel * max(smoothstep(-0.02, 0.12, outside) * 6.5, vEdge * 5.0);

  // Long grass leans in the wind. The sway is a few centimetres on the ground, so it is smaller far away.
  vec2 uv = vUv;
  if (uWind > 0.0 && uStop <= 1) {
    float lawn = smoothstep(-8.0, -7.6, vWorld.x) * smoothstep(1.4, 1.1, vWorld.x) * smoothstep(0.5, 0.1, vWorld.z);
    lawn *= smoothstep(-2.0, -2.6, vWorld.y) * smoothstep(-13.2, -12.8, vWorld.y);
    float gust = noise(vWorld.xy * 0.45 + vec2(uTime * 0.55, uTime * 0.2)) * 1.5 - 0.5;
    float flutter = sin(uTime * 2.3 + vWorld.x * 2.1 + vWorld.y * 1.7) * 0.25;
    float lean = lawn * uWind * (gust + flutter) * min(0.035 / (2.0 * uTan.x * vDist), 0.0045);
    uv += vec2(lean, abs(lean) * 0.35);
  }

  // Both photos are always read: picking one inside a branch leaves lines along the edge of the work.
  vec3 before = texture(uBefore, uv, blur).rgb;
  vec3 after = texture(uAfter, vUv, blur).rgb;
  vec3 rgb = mix(before, after, finished(vWorld));

  // A taut yellow string along the driveway edge, running ahead to where the trimmer is.
  if (uStop == 2 && uReveal > 0.0 && uReveal < 1.0) {
    float front = -12.4 + 10.8 * pow(uReveal, 1.5);
    float string = smoothstep(0.022, 0.012, abs(vWorld.x - 1.47)) * smoothstep(0.2, 0.1, vWorld.z);
    string *= smoothstep(front - 4.0, front - 0.4, vWorld.y) * step(vWorld.y, front);
    rgb = mix(rgb, vec3(0.96, 0.77, 0.09), string * smoothstep(1.0, 0.92, uReveal));
  }
  color = vec4(rgb, uAlpha * inside * (1.0 - smoothstep(0.25, 0.75, hole)));
}`;
