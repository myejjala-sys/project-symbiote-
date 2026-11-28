"use client";

/**
 * SYMBIOTE CANVAS — the WebGL viewport.
 *
 * Abstracted away from React DOM: this module is dynamically imported
 * (ssr: false) by SymbioteExperience so the boot sequence paints before
 * any WebGL compilation happens, and the DOM tree stays WebGL-free.
 */

import { Canvas } from "@react-three/fiber";
import type * as THREE from "three";
import SymbioteEntity from "./SymbioteEntity";

export default function SymbioteCanvas() {
  return (
    <div className="fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
        }}
        camera={{ fov: 55, position: [0, 0, 5.2], near: 0.1, far: 60 }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, scene, camera }) => {
          if (process.env.NODE_ENV !== "production") {
            (window as unknown as Record<string, unknown>).__SYM = {
              gl,
              scene,
              camera,
            };
          }
        }}
      >
        <SymbioteEntity />
      </Canvas>
    </div>
  );
}
