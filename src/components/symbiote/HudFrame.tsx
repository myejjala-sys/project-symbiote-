"use client";

/**
 * HUD FRAME — the fixed lab-monitoring chrome: corner brackets, status
 * readouts, bond progress and the audio toggle. Reads frame-state in a
 * single rAF loop and writes straight to the DOM (no React re-renders).
 */

import { useEffect, useRef } from "react";
import { Volume2, VolumeX, Biohazard } from "lucide-react";
import { frameState } from "@/lib/symbiote/frame-state";
import { symbioteAudio } from "@/lib/symbiote/audio-engine";
import { useUiStore } from "@/lib/symbiote/ui-store";

const SECTION_LABELS: Record<string, string> = {
  origin: "ORIGIN",
  ai: "FILE 01 — AI",
  ml: "FILE 02 — ML",
  cyber: "FILE 03 — CYBER",
  terminal: "CONTAINMENT BREACH",
  sonic: "SONIC ATMOSPHERE",
  workspace: "AI WORKSPACE",
};

export default function HudFrame() {
  const progressRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLSpanElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);
  const audioOn = useUiStore((s) => s.audioOn);
  const setAudioOn = useUiStore((s) => s.setAudioOn);
  const bootPhase = useUiStore((s) => s.bootPhase);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const pct = Math.round(frameState.scrollProgress * 100);
      if (progressRef.current)
        progressRef.current.textContent = `BOND ${String(pct).padStart(3, "0")}%`;
      if (barRef.current)
        barRef.current.style.transform = `scaleX(${frameState.scrollProgress})`;
      if (sectionRef.current)
        sectionRef.current.textContent =
          SECTION_LABELS[frameState.section] ?? "ORIGIN";
      if (statusRef.current)
        statusRef.current.textContent =
          frameState.entityReady ? "SUBJECT ACTIVE" : "COMPILING GENOME";
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const toggleAudio = async () => {
    await symbioteAudio.toggle();
    setAudioOn(symbioteAudio.playing);
  };

  return (
    <>
      {/* corner brackets */}
      <div className="hud-bracket hud-bracket--tl" aria-hidden="true" />
      <div className="hud-bracket hud-bracket--tr" aria-hidden="true" />
      <div className="hud-bracket hud-bracket--bl" aria-hidden="true" />
      <div className="hud-bracket hud-bracket--br" aria-hidden="true" />

      {/* top strip */}
      <header className="hud-top">
        <div className="hud-brand">
          <Biohazard className="hud-icon" size={15} aria-hidden="true" />
          <span>KZL-7 // PROJECT SYMBIOTE</span>
        </div>
        <div className="hud-status">
          <span
            className={`hud-pill ${bootPhase === "ready" ? "hud-pill--live" : ""}`}
          >
            <span ref={statusRef}>COMPILING GENOME</span>
          </span>
          <button
            type="button"
            className="hud-audio-btn"
            onClick={toggleAudio}
            aria-pressed={audioOn}
            aria-label={audioOn ? "Mute symbiote audio" : "Unleash symbiote audio"}
          >
            {audioOn ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
            <span>{audioOn ? "AUDIO LIVE" : "AUDIO OFF"}</span>
          </button>
        </div>
      </header>

      {/* bottom strip */}
      <footer className="hud-bottom">
        <span ref={sectionRef} className="hud-section">ORIGIN</span>
        <div className="hud-progress-track" aria-hidden="true">
          <div ref={barRef} className="hud-progress-fill" />
        </div>
        <span ref={progressRef} className="hud-progress-label">BOND 000%</span>
      </footer>
    </>
  );
}
