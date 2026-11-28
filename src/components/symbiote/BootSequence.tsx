"use client";

/**
 * BOOT SEQUENCE — masks asset & shader compilation behind a stylized
 * "system boot + biological scan" overlay. Pure DOM, so it paints
 * before the WebGL chunk loads. Skippable with a click / key press.
 */

import { useEffect, useRef, useState } from "react";
import { useUiStore } from "@/lib/symbiote/ui-store";
import { frameState } from "@/lib/symbiote/frame-state";

const BOOT_LINES: { text: string; delay: number }[] = [
  { text: "KZL-7 LABS — LIFEFORM CONTAINMENT KERNEL v4.2.1", delay: 120 },
  { text: "> memory integrity ................. OK", delay: 240 },
  { text: "> neural lattice ................... COMPILING", delay: 380 },
  { text: "> GLSL genome ...................... LINKED", delay: 620 },
  { text: "> specimen SL-01 \"VENOM\" ........... AWAKE", delay: 880 },
  { text: "> biological scan .................. 98.7% — HOST VIABLE", delay: 1250 },
  { text: "> ocular pairing ................... 21 LANDMARKS LOCKED", delay: 1550 },
  { text: "!! CONTAINMENT FIELD ............... BREACHED", delay: 1950 },
  { text: "> establishing uplink .............. SYMBIOTE.CORE", delay: 2250 },
];

export default function BootSequence() {
  const setBootPhase = useUiStore((s) => s.setBootPhase);
  const [lines, setLines] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [dissolving, setDissolving] = useState(false);
  const doneRef = useRef(false);

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    setDissolving(true);
    setBootPhase("breach");
    window.setTimeout(() => {
      setBootPhase("ready");
      frameState.entityReady = true;
    }, 850);
  };

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    let acc = 0;
    for (const line of BOOT_LINES) {
      acc += line.delay;
      timers.push(
        setTimeout(() => setLines((prev) => [...prev, line.text]), acc)
      );
    }
    timers.push(setTimeout(() => setProgress(100), 2100));
    // ensure at least a beat after the canvas compiles, then breach
    timers.push(setTimeout(finish, 3050));
    const skip = () => finish();
    window.addEventListener("keydown", skip);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  return (
    <div
      className={`boot-overlay ${dissolving ? "boot-overlay--gone" : ""}`}
      role="status"
      aria-label="System boot and biological scan in progress"
      onClick={finish}
    >
      <div className="boot-frame">
        <div className="boot-head">
          <span className="boot-dot" />
          <span>SL-01 // CONTAINMENT UPLINK</span>
          <span className="boot-skip">click to skip</span>
        </div>
        <div className="boot-log" aria-live="polite">
          {lines.map((l, i) => (
            <p
              key={i}
              className={
                l.startsWith("!!")
                  ? "boot-line boot-line--alert"
                  : "boot-line"
              }
            >
              {l}
            </p>
          ))}
        </div>
        <div className="boot-scanbar">
          <div className="boot-scanbar-fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="boot-meta">
          <span>BIO-SCAN {progress}%</span>
          <span>PHENETHYLAMINE TRACE: DETECTED</span>
        </div>
      </div>
    </div>
  );
}
