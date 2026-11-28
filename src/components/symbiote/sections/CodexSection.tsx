"use client";

/**
 * CODEX SECTION — one specimen file (AI / ML / CYBER) rendered as a
 * 3D depth scene: perspective wrapper, pointer-parallax layers and a
 * translateZ-staggered resource list. Every list item floats on its own
 * z-plane — the depth effect the host demanded, even for lists.
 */

import { useEffect, useRef } from "react";
import type { Domain } from "@/lib/symbiote/content";
import { frameState } from "@/lib/symbiote/frame-state";

export default function CodexSection({ domain }: { domain: Domain }) {
  const sceneRef = useRef<HTMLDivElement>(null);

  /* pointer-driven parallax — one rAF loop per visible scene, DOM-direct */
  useEffect(() => {
    const el = sceneRef.current;
    if (!el) return;
    let raf = 0;
    const tick = () => {
      const { x, y } = frameState.pointerSmooth;
      const active = frameState.pointerNdc.active;
      const rx = active ? y * 3.2 : 0;
      const ry = active ? x * -4.2 : 0;
      el.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <section
      className="snap-section codex"
      id={domain.id}
      data-section={domain.id}
      aria-label={domain.name}
    >
      <div className="codex-depth" aria-hidden="true">
        <span className="codex-ghost layer-back">{domain.index}</span>
      </div>

      <div className="depth-scene" ref={sceneRef}>
        <article className="codex-panel layer-mid">
          <header className="codex-head">
            <p className="codex-file" data-reveal>
              {`FILE ${domain.index} // ${domain.short}`}
            </p>
            <h2 className="codex-title" data-reveal>
              {domain.name}
            </h2>
            <p className="codex-sign" data-reveal>
              {domain.sign}
            </p>
            <p className="codex-tagline" data-reveal>
              {domain.tagline}
            </p>
          </header>

          <div className="codex-body">
            {domain.summary.map((para, i) => (
              <p className="codex-copy" data-reveal key={i}>
                {para}
              </p>
            ))}
          </div>

          <div className="codex-example" data-reveal>
            <p className="codex-example-label">SIGNATURE BUILD</p>
            <h3 className="codex-example-title">{domain.example.title}</h3>
            <p className="codex-example-desc">{domain.example.description}</p>
            <ul className="codex-stack" aria-label="Example stack">
              {domain.example.stack.map((s) => (
                <li key={s} className="codex-stack-chip">
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="codex-resources" data-reveal>
            <p className="codex-resources-label">FEED THE HOST — FREE RESOURCES</p>
            <ul className="resource-list depth-list" aria-label={`${domain.short} learning resources`}>
              {domain.resources.map((r, i) => (
                <li
                  key={r.url}
                  className="resource-item"
                  style={{ "--z-depth": `${(i % 3) * 34 + 26}px` } as React.CSSProperties}
                >
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resource-link"
                  >
                    <span className="resource-index">{String(i + 1).padStart(2, "0")}</span>
                    <span className="resource-body">
                      <span className="resource-name">{r.name}</span>
                      <span className="resource-note">{r.note}</span>
                    </span>
                    <span className="resource-arrow" aria-hidden="true">↗</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </article>
      </div>
    </section>
  );
}
