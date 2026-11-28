/**
 * FRAGMENT SHADER — pitch-black viscous liquid.
 *
 * Look targets:
 *   - obsidian base that swallows light (near-black with cold violet cast)
 *   - razor-sharp white key specular (the "wet" highlight)
 *   - violet fresnel rim so the silhouette reads against pure black
 *   - purple "veins" glowing in crevices, pumped by bass energy
 *   - tendril tips catch a faint alien-white gleam
 *   - uEnvelop sinks everything toward pure black when the symbiote
 *     envelops the screen during the scroll narrative
 */
import { SIMPLEX_NOISE_GLSL } from "./noise.glsl";

export const symbioteFragmentShader = /* glsl */ `
uniform float uTime;
uniform float uBass;
uniform float uAgitation;
uniform float uEnvelop;
uniform vec3  uRimColor;
uniform vec3  uSpecColor;

varying vec3 vWorldPos;
varying vec3 vNormalW;
varying float vTendril;
varying float vDisp;

${SIMPLEX_NOISE_GLSL}

void main() {
  vec3 N = normalize(vNormalW);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // two-light rig: hard white key, violet fill
  vec3 L1 = normalize(vec3(0.55, 0.85, 0.55));
  vec3 L2 = normalize(vec3(-0.75, -0.35, 0.55));

  float diff1 = max(dot(N, L1), 0.0);

  // obsidian base
  vec3 col = vec3(0.010, 0.008, 0.016);
  // violet diffuse shaping — keeps the form readable against pure black
  col += diff1 * vec3(0.070, 0.060, 0.125);

  // razor specular
  vec3 H1 = normalize(L1 + V);
  float spec1 = pow(max(dot(N, H1), 0.0), 150.0) * (0.95 + uAgitation * 1.3);
  col += uSpecColor * spec1;

  // soft violet sheen
  vec3 H2 = normalize(L2 + V);
  float spec2 = pow(max(dot(N, H2), 0.0), 42.0) * 0.32;
  col += uRimColor * spec2;

  // fresnel rim — broad violet wash (power 2.2 reads on black screens)
  float fres = pow(1.0 - max(dot(N, V), 0.0), 2.2);
  col += uRimColor * fres * (0.75 + uBass * 0.7 + uEnvelop * 0.3);
  // wide alien backlight across the whole limb region
  float limb = pow(1.0 - max(dot(N, V), 0.0), 1.4);
  col += uRimColor * limb * 0.22;

  // crevice veins — glow strongest in the dents, pulsed by bass
  float vein = smoothstep(0.12, -0.42, vDisp);
  float veinFlow = 0.5 + 0.5 * sin(vDisp * 14.0 - uTime * 3.2);
  col += uRimColor * vein * veinFlow * (0.26 + uBass * 0.62);

  // tendril tips gleam alien-white
  float tip = smoothstep(0.30, 1.0, vTendril);
  col += vec3(0.90, 0.88, 1.0) * tip * 0.20;

  // envelop: the mass swallows the frame — sink everything to black
  col = mix(col, vec3(0.0), uEnvelop * 0.94);

  // subtle dithering kills banding on the dark gradient
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (grain - 0.5) * 0.012;

  gl_FragColor = vec4(col, 1.0);
}
`;
