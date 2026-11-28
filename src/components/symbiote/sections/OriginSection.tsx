"use client";

/**
 * ORIGIN SECTION — the hero. Stark white typography that crawls out
 * from underneath the black liquid (GSAP mask reveal played after the
 * boot sequence), while the entity looms behind everything.
 */

export default function OriginSection() {
  return (
    <section className="snap-section origin" id="origin" data-section="origin" aria-label="Origin">
      <div className="liquid-edge" aria-hidden="true" />
      <div className="origin-content">
        <p className="hero-eyebrow">KZL-7 LABS // SPECIMEN SL-01</p>
        <h1 className="hero-title" aria-label="WE ARE SYMBIOTE">
          <span className="hero-line"><span className="hero-word">WE</span></span>
          <span className="hero-line"><span className="hero-word">ARE</span></span>
          <span className="hero-line"><span className="hero-word">SYMBIOTE</span></span>
        </h1>
        <p className="hero-sub">
          A living organism compiled from GLSL. It breathes with your scroll,
          hunts your cursor, and hungers for signal.
        </p>
        <p className="hero-scrollhint">
          <span className="hero-scroll-line" aria-hidden="true" />
          SCROLL TO BOND
        </p>
      </div>
    </section>
  );
}
