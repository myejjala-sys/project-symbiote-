"use client";

/**
 * SONIC SECTION — sensory atmosphere. A live spectrum visualizer and
 * the switch that unleashes the synthesized dark-phonk drone whose low
 * end drives the entity's turbulence and scale in the GLSL shaders.
 */

import { useEffect, useRef, useState } from "react";
import { AudioLines, Power } from "lucide-react";
import AudioBars from "@/components/symbiote/AudioBars";
import { symbioteAudio } from "@/lib/symbiote/audio-engine";
import { useUiStore } from "@/lib/symbiote/ui-store";

function BassReadout() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      if (ref.current)
        ref.current.textContent = `${Math.round(symbioteAudio.getBass() * 100)}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <span ref={ref}>0%</span>;
}

export default function SonicSection() {
  const audioOn = useUiStore((s) => s.audioOn);
  const setAudioOn = useUiStore((s) => s.setAudioOn);

  const toggle = async () => {
    await symbioteAudio.toggle();
    setAudioOn(symbioteAudio.playing);
  };

  return (
    <section
      className="snap-section sonic"
      id="sonic"
      data-section="sonic"
      aria-label="Sonic atmosphere"
    >
      <div className="sonic-content">
        <p className="sonic-eyebrow" data-reveal>
          SENSORY LAYER // LOW END
        </p>
        <h2 className="sonic-title" data-reveal>
          FEED IT <em>SOUND</em>
        </h2>
        <p className="sonic-copy" data-reveal>
          The symbiote listens. Deep bass frequencies are wired straight into
          its shader — the lowest bins of the spectrum pump its mass, stir its
          turbulence and flare the violet veins beneath its skin.
        </p>

        <div className="sonic-readouts" data-reveal>
          <div className="sonic-readout">
            <span className="sonic-readout-label">BASS → TURBULENCE</span>
            <span className="sonic-readout-value"><BassReadout /></span>
          </div>
          <div className="sonic-readout">
            <span className="sonic-readout-label">UPLINK</span>
            <span className="sonic-readout-value">
              {audioOn ? "LIVE" : "DORMANT"}
            </span>
          </div>
        </div>

        <AudioBars bins={56} />

        <button type="button" className="sonic-toggle" onClick={toggle} data-reveal>
          {audioOn ? <Power size={16} aria-hidden="true" /> : <AudioLines size={16} aria-hidden="true" />}
          {audioOn ? "SILENCE THE CREATURE" : "UNLEASH THE LOW END"}
        </button>
      </div>
    </section>
  );
}
