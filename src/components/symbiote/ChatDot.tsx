"use client";

/**
 * CHAT DOT — the Sector 7G launcher.
 *
 * A floating chat pill pinned to the bottom-right of the viewport (the
 * classic "chat dot" pattern): a pulsing live-dot, the sector tag and, on
 * hover, the promise that the uplink costs nothing. Clicking it travels
 * the page to the SECTOR 7G containment terminal and focuses the chat
 * input, ready to speak to the symbiote.
 */

import { MessageSquare } from "lucide-react";
import { useUiStore } from "@/lib/symbiote/ui-store";
import { goToTerminal } from "@/lib/symbiote/scroll-bus";

export default function ChatDot() {
  const bootPhase = useUiStore((s) => s.bootPhase);
  const keyPanelOpen = useUiStore((s) => s.keyPanelOpen);
  if (bootPhase !== "ready" || keyPanelOpen) return null;

  return (
    <button
      type="button"
      className="chat-dot"
      onClick={goToTerminal}
      aria-label="Open the Sector 7G containment chat — talk to the symbiote, uplink is free"
    >
      <span className="chat-dot-core">
        <MessageSquare size={16} aria-hidden="true" />
      </span>
      <span className="chat-dot-tag">SECTOR 7G</span>
      <span className="chat-dot-badge" aria-hidden="true" />
      <span className="chat-dot-tip" aria-hidden="true">
        TALK TO THE SYMBIOTE // UPLINK FREE — 0.00
      </span>
    </button>
  );
}
