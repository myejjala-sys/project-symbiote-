/**
 * FRAME-STATE — the decoupled nervous system of the experience.
 *
 * This is a plain mutable singleton (NOT react state) so that:
 *   - GSAP ScrollTrigger timelines WRITE narrative parameters
 *   - DOM listeners (pointer) WRITE cursor coordinates
 *   - the WebAudio engine WRITE bass energy
 *   - the Three.js render loop READS everything at 60fps
 * without ever triggering a React re-render. UI-level state lives in
 * `ui-store.ts` (zustand); per-frame state lives here.
 */

export interface NarrativeParams {
  /** 0→1 hero transformation (entity rises, mass swells) */
  heroT: number;
  /** 0→1 the symbiote envelops the screen (black-out phase) */
  envelop: number;
  /** entity scale multiplier */
  scale: number;
  /** extra camera FOV degrees during transitions */
  fovShift: number;
  /** noise amplitude of the vertex shader */
  amp: number;
  /** tendril reach strength of the vertex shader */
  tendril: number;
  /** baseline agitation (GSAP-driven), velocity adds on top */
  agitation: number;
}

export interface FrameState {
  /** raw pointer in NDC (-1..1), written by the window listener */
  pointerNdc: { x: number; y: number; active: boolean };
  /** smoothed pointer consumed by the render loop */
  pointerSmooth: { x: number; y: number };
  /** scroll velocity (px/s, signed) written by ScrollTrigger */
  scrollVelocity: number;
  /** overall page progress 0..1 written by ScrollTrigger */
  scrollProgress: number;
  /** active section id, written by ScrollTrigger */
  section: string;
  /** narrative parameters (see above) */
  params: NarrativeParams;
  /** audio low-frequency energy 0..1, written by the audio engine */
  bass: number;
  /** audio engine running */
  audioPlaying: boolean;
  /** entity mesh compiled & first frame rendered */
  entityReady: boolean;
}

export const frameState: FrameState = {
  pointerNdc: { x: 0, y: 0, active: false },
  pointerSmooth: { x: 0, y: 0 },
  scrollVelocity: 0,
  scrollProgress: 0,
  section: "origin",
  params: {
    heroT: 0,
    envelop: 0,
    scale: 1,
    fovShift: 0,
    amp: 0.24,
    tendril: 0.35,
    agitation: 0,
  },
  bass: 0,
  audioPlaying: false,
  entityReady: false,
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** frame-rate independent damping factor */
export const damp = (dt: number, halfLife: number) =>
  1 - Math.pow(2, -dt / halfLife);

/** attach the rAF-debounced global pointer listener (returns cleanup) */
export function attachPointerListener(): () => void {
  const onMove = (e: PointerEvent) => {
    frameState.pointerNdc.x = (e.clientX / window.innerWidth) * 2 - 1;
    frameState.pointerNdc.y = -((e.clientY / window.innerHeight) * 2 - 1);
    frameState.pointerNdc.active = true;
  };
  const onLeave = () => {
    frameState.pointerNdc.active = false;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("pointerleave", onLeave, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerleave", onLeave);
  };
}
