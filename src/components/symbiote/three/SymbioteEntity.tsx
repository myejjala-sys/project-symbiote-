"use client";

/**
 * SYMBIOTE ENTITY — the central 3D organism.
 *
 * A high-detail icosphere driven by the custom GLSL shaders in
 * `src/shaders/`. This component is the ONLY place that touches
 * Three.js per-frame math; React DOM never knows it exists.
 *
 * Per frame:
 *   - smooth the raw pointer (NDC) and unproject it onto the entity's
 *     plane → uTendrilDir so tendrils hunt the cursor in 3D space
 *   - lerp uniforms toward GSAP-written narrative params + live bass
 *   - camera shake + FOV shifts proportional to agitation
 *   - entity scale breathes with the low-frequency audio energy
 */

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { symbioteVertexShader } from "@/shaders/symbiote.vert";
import { symbioteFragmentShader } from "@/shaders/symbiote.frag";
import { frameState, clamp01, lerp, damp } from "@/lib/symbiote/frame-state";
import { symbioteAudio } from "@/lib/symbiote/audio-engine";

const BASE_FOV = 55;

type SymbioteUniforms = {
  uTime: { value: number };
  uAmp: { value: number };
  uFreq: { value: number };
  uTendril: { value: number };
  uBass: { value: number };
  uAgitation: { value: number };
  uEnvelop: { value: number };
  uTendrilDir: { value: THREE.Vector3 };
  uRimColor: { value: THREE.Color };
  uSpecColor: { value: THREE.Color };
};

export default function SymbioteEntity() {
  const meshRef = useRef<THREE.Mesh>(null!);
  const { camera } = useThree();
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);

  const detail = useMemo(() => {
    if (typeof window === "undefined") return 5;
    return window.innerWidth < 768 ? 4 : 5; // 2.5k / 10k vertices
  }, []);

  const uniforms = useMemo<SymbioteUniforms>(
    () => ({
      uTime: { value: 0 },
      uAmp: { value: 0.24 },
      uFreq: { value: 1.35 },
      uTendril: { value: 0.35 },
      uBass: { value: 0 },
      uAgitation: { value: 0 },
      uEnvelop: { value: 0 },
      uTendrilDir: { value: new THREE.Vector3(0.4, 0.5, 0.76).normalize() },
      uRimColor: { value: new THREE.Color("#8b5cf6") },
      uSpecColor: { value: new THREE.Color("#f4f4f2") },
    }),
    []
  );

  // every per-frame write goes through this ref — React state is never
  // touched by the render loop (60fps guarantee)
  const uniformsRef = useRef<SymbioteUniforms>(uniforms);

  // scratch objects — reused every frame, zero allocations
  const scratch = useMemo(
    () => ({
      dir: new THREE.Vector3(),
      ray: new THREE.Vector3(),
      target: new THREE.Vector3(),
      basePos: new THREE.Vector3(0, 0, 0),
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const { params, pointerNdc, pointerSmooth } = frameState;
    const u = uniformsRef.current;
    const mesh = meshRef.current;

    /* --- time + audio -------------------------------------------- */
    u.uTime.value += dt;
    const bass = symbioteAudio.getBass();
    u.uBass.value = lerp(u.uBass.value, bass, damp(dt, 0.12));

    /* --- pointer: NDC → world direction (rAF-debounced by design) - */
    pointerSmooth.x = lerp(pointerSmooth.x, pointerNdc.x, damp(dt, 0.14));
    pointerSmooth.y = lerp(pointerSmooth.y, pointerNdc.y, damp(dt, 0.14));

    // unproject the smoothed cursor onto the z = 0 plane through the
    // camera → a 3D point the tendrils reach toward
    scratch.ray
      .set(pointerSmooth.x, pointerSmooth.y, 0.5)
      .unproject(cameraRef.current ?? (cameraRef.current = camera as THREE.PerspectiveCamera));
    scratch.ray.sub(camera.position).normalize();
    const denom = scratch.ray.z;
    if (Math.abs(denom) > 1e-4) {
      const t = -camera.position.z / denom;
      if (t > 0) {
        scratch.target
          .copy(camera.position)
          .addScaledVector(scratch.ray, t)
          .clampLength(0, 4.2);
        scratch.dir
          .copy(scratch.target)
          .normalize();
        u.uTendrilDir.value.lerp(scratch.dir, damp(dt, 0.22));
      }
    }

    /* --- agitation: GSAP baseline + scroll velocity impulses ------ */
    frameState.scrollVelocity *= Math.pow(0.0016, dt); // exponential decay
    const velocityStress = clamp01(
      Math.abs(frameState.scrollVelocity) / 2600
    );
    const agitation = clamp01(params.agitation + velocityStress * 0.9);
    u.uAgitation.value = lerp(u.uAgitation.value, agitation, damp(dt, 0.16));

    /* --- narrative uniforms --------------------------------------- */
    u.uAmp.value = lerp(
      u.uAmp.value,
      params.amp * (1 + bass * 0.9),
      damp(dt, 0.18)
    );
    u.uTendril.value = lerp(
      u.uTendril.value,
      params.tendril * (pointerNdc.active ? 1 : 0.45),
      damp(dt, 0.2)
    );
    u.uEnvelop.value = lerp(u.uEnvelop.value, params.envelop, damp(dt, 0.3));

    /* --- entity transform ----------------------------------------- */
    const breathe = 1 + Math.sin(u.uTime.value * 1.15) * 0.02;
    const targetScale = params.scale * (1 + bass * 0.14) * breathe;
    const s = lerp(mesh.scale.x, targetScale, damp(dt, 0.2));
    mesh.scale.setScalar(s);
    mesh.rotation.y += dt * 0.14 * (1 + agitation * 2.2);
    mesh.rotation.x = Math.sin(u.uTime.value * 0.23) * 0.14;

    /* --- camera: FOV shifts + agitation shake --------------------- */
    const cam = cameraRef.current;
    if (cam) {
      // capture the true base position once (0, 0, 5.2) — shake orbits it
      if (scratch.basePos.lengthSq() === 0) scratch.basePos.copy(cam.position);
      const targetFov = BASE_FOV + params.fovShift + agitation * 7 + bass * 5;
      if (Math.abs(cam.fov - targetFov) > 0.01) {
        cam.fov = lerp(cam.fov, targetFov, damp(dt, 0.25));
        cam.updateProjectionMatrix();
      }
      const shake = agitation * 0.16 + params.envelop * 0.22;
      const sh = state.clock.elapsedTime * 21;
      cam.position.set(
        scratch.basePos.x + Math.sin(sh) * shake * 0.4,
        scratch.basePos.y + Math.cos(sh * 1.37) * shake * 0.3,
        scratch.basePos.z + Math.sin(sh * 0.7) * shake * 0.5
      );
      cam.lookAt(0, 0, 0);
    }

    if (!frameState.entityReady) frameState.entityReady = true;
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.05, detail]} />
      <shaderMaterial vertexShader={symbioteVertexShader} fragmentShader={symbioteFragmentShader} uniforms={uniforms} />
    </mesh>
  );
}
