"use client";

/**
 * SYMBIOTE EXPERIENCE — the client orchestrator.
 *
 * Composition:
 *   BootSequence  (DOM, paints before WebGL compiles)
 *   SymbioteCanvas (dynamically imported R3F viewport, ssr:false)
 *   HudFrame      (fixed lab chrome)
 *   main          (6 full-screen snap sections)
 *
 * Scroll logic:
 *   Lenis smooth scroll feeds ScrollTrigger; one master scrub trigger
 *   drives a narrative timeline that writes into `frameState.params`
 *   (the GLSL entity reads those per frame), with snap points locked to
 *   section boundaries. Per-section reveals are separate triggers.
 */

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import BootSequence from "./BootSequence";
import HudFrame from "./HudFrame";
import OriginSection from "./sections/OriginSection";
import CodexSection from "./sections/CodexSection";
import TerminalSection from "./sections/TerminalSection";
import SonicSection from "./sections/SonicSection";
import WorkspaceSection from "./sections/WorkspaceSection";
import { DOMAINS } from "@/lib/symbiote/content";
import { frameState, attachPointerListener, clamp01 } from "@/lib/symbiote/frame-state";
import { scrollBus } from "@/lib/symbiote/scroll-bus";
import { useUiStore } from "@/lib/symbiote/ui-store";
import ChatDot from "./ChatDot";

const SymbioteCanvas = dynamic(() => import("./three/SymbioteCanvas"), {
  ssr: false,
});

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function SymbioteExperience() {
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const introRef = useRef<gsap.core.Timeline | null>(null);
  const bootPhase = useUiStore((s) => s.bootPhase);

  /* rAF-debounced pointer capture (raw events → frame state) */
  useEffect(() => attachPointerListener(), []);

  useGSAP(
    () => {
      const root = rootRef.current;
      const main = root?.querySelector<HTMLElement>(".symbiote-main");
      if (!root || !main) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      /* ---- Lenis smooth scroll wired into GSAP's ticker ------------ */
      let lenisCleanup: (() => void) | undefined;
      if (!reduced) {
        const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
        lenisRef.current = lenis;
        scrollBus.lenis = lenis; // exposed to the Sector 7G chat dot & footer
        lenis.stop(); // locked until the boot sequence breaches
        lenis.on("scroll", ScrollTrigger.update);
        const raf = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);
        lenisCleanup = () => {
          gsap.ticker.remove(raf);
          lenis.destroy();
          lenisRef.current = null;
          scrollBus.lenis = null;
        };
      }

      /* ---- section tracking (for HUD labels) ----------------------- */
      const sections = gsap.utils.toArray<HTMLElement>(".snap-section", main);
      sections.forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (self.isActive)
              frameState.section = sec.dataset.section ?? "origin";
          },
        });
      });

      /* ---- master narrative timeline ------------------------------- */
      const params = frameState.params;
      const narrative = gsap.timeline({ defaults: { ease: "none" } });

      // ACT I — the entity rises through the hero (0 → 0.16)
      narrative
        .to(params, { heroT: 1, amp: 0.34, tendril: 0.8, duration: 0.16 }, 0)
        // transition impact spike
        .to(params, { agitation: 0.55, duration: 0.02 }, 0.155)
        .to(params, { agitation: 0.08, duration: 0.05 }, 0.175)
        // ACT II — ambient guardian behind the codex files (0.16 → 0.62)
        .to(params, { scale: 0.78, tendril: 0.5, amp: 0.2, duration: 0.08 }, 0.16)
        // ACT III — it looms over the terminal (0.62 → 0.72)
        .to(params, { scale: 1.04, amp: 0.28, tendril: 0.62, duration: 0.06 }, 0.62)
        // ACT IV — ENVELOP: the mass swallows the frame (0.72 → 0.82)
        .to(params, {
          scale: 3.4, fovShift: 30, envelop: 1, agitation: 0.85, duration: 0.1,
        }, 0.72)
        // ACT V — recede into the sonic atmosphere (0.82 → 0.90)
        .to(params, {
          envelop: 0.12, scale: 1.28, fovShift: 0, amp: 0.3,
          tendril: 0.7, agitation: 0.12, duration: 0.08,
        }, 0.82)
        // ACT VI — dormant sentinel behind the AI Workspace lattice
        .to(params, {
          scale: 0.94, amp: 0.15, tendril: 0.26, agitation: 0.04, duration: 0.1,
        }, 0.9);

      /* snap points measured from real section offsets */
      const snapToBoundary = (value: number) => {
        const distance = Math.max(1, main.scrollHeight - window.innerHeight);
        const bounds = sections.map(
          (s) => clamp01((s.offsetTop - main.offsetTop) / distance)
        );
        let best = bounds[0];
        for (const b of bounds) {
          if (Math.abs(b - value) < Math.abs(best - value)) best = b;
        }
        return best;
      };

      ScrollTrigger.create({
        trigger: main,
        start: "top top",
        end: "bottom bottom",
        scrub: reduced ? true : 0.85,
        animation: narrative,
        snap: reduced
          ? undefined
          : {
              snapTo: snapToBoundary,
              duration: { min: 0.25, max: 0.7 },
              ease: "power2.inOut",
              inertia: false,
            },
        onUpdate: (self) => {
          frameState.scrollProgress = self.progress;
          frameState.scrollVelocity = self.getVelocity();
        },
      });

      /* ---- generic reveals (3D entrance) ---------------------------
       * Elements inside .codex-panel scroll the PANEL, not the window —
       * pass the panel as the ScrollTrigger scroller so reveals fire
       * on internal scroll too.
       * ------------------------------------------------------------- */
      gsap.utils.toArray<HTMLElement>("[data-reveal]", main).forEach((el) => {
        const panel =
          el.closest<HTMLElement>(".codex-panel") ??
          el.closest<HTMLElement>(".workspace-panel");
        gsap.fromTo(
          el,
          { y: 46, opacity: 0, rotateX: -26, transformPerspective: 900, transformOrigin: "50% 100%" },
          {
            y: 0, opacity: 1, rotateX: 0, duration: 0.9, ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              scroller: panel ?? undefined,
              start: "top 94%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      /* ---- resource lists: translateZ-staggered depth --------------- */
      gsap.utils.toArray<HTMLElement>(".depth-list", main).forEach((list) => {
        const panel = list.closest<HTMLElement>(".codex-panel");
        gsap.fromTo(
          Array.from(list.children),
          { z: 170, opacity: 0, rotateY: 10, transformPerspective: 1100 },
          {
            z: 0, opacity: 1, rotateY: 0, stagger: 0.07, duration: 0.85,
            ease: "power3.out",
            scrollTrigger: {
              trigger: list,
              scroller: panel ?? undefined,
              start: "top 92%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      /* ---- hero intro (paused until the boot sequence breaches) ---- */
      if (!reduced) {
        const intro = gsap.timeline({ paused: true });
        intro
          .fromTo(
            ".hero-word",
            { yPercent: 118 },
            { yPercent: 0, duration: 1.05, stagger: 0.09, ease: "power4.out" },
            0.1
          )
          .fromTo(
            ".liquid-edge",
            { yPercent: 0 },
            { yPercent: -160, duration: 1.25, ease: "power3.inOut" },
            0
          )
          .fromTo(".hero-eyebrow", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 0.35)
          .fromTo(".hero-sub", { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.7 }, 0.75)
          .fromTo(".hero-scrollhint", { opacity: 0 }, { opacity: 1, duration: 0.7 }, 1.05)
          // adrenaline surge in the organism right at the reveal
          .to(params, { tendril: 0.9, amp: 0.4, duration: 0.3, ease: "power2.out" }, 0.15)
          .to(params, { tendril: 0.35, amp: 0.24, duration: 0.6, ease: "power2.inOut" }, 0.55);
        introRef.current = intro;
      } else {
        gsap.set([".hero-word", ".hero-eyebrow", ".hero-sub", ".hero-scrollhint"], {
          clearProps: "all",
          opacity: 1,
        });
      }

      return () => {
        lenisCleanup?.();
      };
    },
    { scope: rootRef }
  );

  /* boot gating: release scroll + play the hero reveal on breach */
  useEffect(() => {
    document.documentElement.style.overflow =
      bootPhase === "ready" ? "" : "hidden";
    if (bootPhase !== "ready") return;
    lenisRef.current?.start();
    introRef.current?.play();
  }, [bootPhase]);

  return (
    <div ref={rootRef} className="symbiote-root">
      {bootPhase !== "ready" && <BootSequence />}
      <SymbioteCanvas />
      <HudFrame />
      <ChatDot />
      <main className="symbiote-main">
        <OriginSection />
        {DOMAINS.map((domain) => (
          <CodexSection key={domain.id} domain={domain} />
        ))}
        <TerminalSection />
        <SonicSection />
        <WorkspaceSection />
      </main>
    </div>
  );
}
