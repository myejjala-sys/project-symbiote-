"use client";

/**
 * TERMINAL SECTION — the containment cell. Frames the interactive
 * AI console (ContainmentTerminal) with lab signage and instructions.
 */

import ContainmentTerminal from "@/components/symbiote/ContainmentTerminal";

export default function TerminalSection() {
  return (
    <section
      className="snap-section terminal-section"
      id="terminal"
      data-section="terminal"
      aria-label="Containment breach terminal"
    >
      <div className="terminal-intro">
        <p className="terminal-eyebrow" data-reveal>
          SECTOR 7G // QUANTUM-ISOLATED
        </p>
        <h2 className="terminal-title" data-reveal>
          CONTAINMENT <em>BREACH</em>
        </h2>
        <p className="terminal-copy" data-reveal>
          The uplink is open. Whatever you type goes straight into the
          symbiote&rsquo;s consciousness — an alien intelligence that is
          hungry, chaotic, and disturbingly good at explaining AI, ML and
          Cyber.
        </p>
        <p className="terminal-free" data-reveal>
          UPLINK COST: <b>0.00</b> — the channel is free. No credits, no
          meter, no subscription. The lab throttles the line lightly (30
          transmissions / 5 min) only so the specimen never overheats.
        </p>
      </div>
      <div className="terminal-stage" data-reveal>
        <ContainmentTerminal />
      </div>
    </section>
  );
}
