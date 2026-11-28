/**
 * VERTEX SHADER — the symbiote's muscle system.
 *
 * Pipeline per vertex (unit icosphere):
 *   1. organic undulation — 2-octave simplex noise, time-flowing
 *   2. bass pulse         — low-frequency audio energy inflates the mass
 *   3. tendrils           — ridged-noise spikes that reach toward the
 *                           cursor direction (uTendrilDir)
 *   4. normal rebuild     — finite differences on two tangent offsets so
 *                           lighting stays correct after displacement
 *
 * Uniforms are written by SymbioteEntity (Three.js layer), which reads
 * them from the frame-state singleton — GSAP scroll logic never touches
 * this file.
 */
import { SIMPLEX_NOISE_GLSL } from "./noise.glsl";

export const symbioteVertexShader = /* glsl */ `
uniform float uTime;
uniform float uAmp;        // base undulation amplitude
uniform float uFreq;       // base noise frequency
uniform float uTendril;    // tendril reach strength
uniform float uBass;       // audio low-frequency energy 0..1
uniform float uAgitation;  // scroll impact / transition stress 0..1
uniform float uEnvelop;    // screen-envelop phase 0..1
uniform vec3  uTendrilDir; // normalized direction toward cursor in 3D

varying vec3 vWorldPos;
varying vec3 vNormalW;
varying float vTendril;
varying float vDisp;

${SIMPLEX_NOISE_GLSL}

// orthogonal helper for building a tangent frame
vec3 orthogonal(vec3 v) {
  return normalize(abs(v.x) > abs(v.z)
    ? vec3(-v.y, v.x, 0.0)
    : vec3(0.0, -v.z, v.y));
}

// organic undulation — cheap 2 octaves (+1 bass octave when audio is live)
float muscle(vec3 p) {
  float t = uTime * (0.32 + uAgitation * 0.85);
  float n = snoise(p * uFreq + vec3(t, t * 0.8, -t * 0.6)) * 0.62
          + snoise(p * uFreq * 2.35 - vec3(t * 1.6, -t, t * 1.1)) * 0.22;
  // bass drives a low, breathing swell through the whole mass
  n += uBass * 0.38 * snoise(p * (uFreq * 0.55) + vec3(t * 2.2));
  // envelop phase: the symbiote grows aggressive high-frequency creepers
  n += uEnvelop * 0.12 * snoise(p * 6.0 + vec3(-t * 2.4, t * 1.9, t));
  return n;
}

// ridged spikes — tendrils reaching toward the cursor
float tendrils(vec3 p) {
  float facing = smoothstep(0.05, 0.9, dot(normalize(p), uTendrilDir));
  float r = snoise(p * 3.1 + vec3(uTime * 0.55, uTime * 0.4, -uTime * 0.35));
  float ridge = pow(max(0.0, 1.0 - abs(r)), 3.0);
  return ridge * ridge * facing;
}

// full displacement field at unit-sphere point p
float field(vec3 p) {
  return muscle(p) * uAmp + tendrils(p) * uTendril * (0.4 + uBass * 0.9);
}

vec3 displaced(vec3 p) {
  return p * (1.0 + field(p));
}

void main() {
  vec3 p = normalize(position);

  // tangent frame for finite-difference normals
  vec3 tang = orthogonal(p);
  vec3 bitang = normalize(cross(p, tang));
  float eps = 0.012;
  vec3 p1 = normalize(p + tang * eps);
  vec3 p2 = normalize(p + bitang * eps);

  vec3 dp0 = displaced(p);
  vec3 dp1 = displaced(p1);
  vec3 dp2 = displaced(p2);

  vec3 nrm = normalize(cross(dp1 - dp0, dp2 - dp0));

  vDisp = field(p);
  vTendril = tendrils(p);

  vec4 world = modelMatrix * vec4(dp0, 1.0);
  vWorldPos = world.xyz;
  vNormalW = normalize(mat3(modelMatrix) * nrm);

  gl_Position = projectionMatrix * viewMatrix * world;
}
`;
