/**
 * SCROLL BUS — a module-level singleton that lets fixed chrome (the Sector 7G
 * chat dot, the footer link) ask the Lenis instance — created inside
 * SymbioteExperience's GSAP scope — to travel to the containment terminal.
 *
 * Falls back to native scrollIntoView when Lenis is absent
 * (reduced-motion mode) and focuses the chat input on arrival.
 */

import type Lenis from "lenis";

export const scrollBus: { lenis: Lenis | null } = { lenis: null };

/** focus the containment terminal's input once we arrive in sector 7G */
export function focusTerminalInput() {
  const input = document.querySelector<HTMLInputElement>(".terminal-input");
  input?.focus({ preventScroll: true });
}

/** travel from anywhere on the page to the SECTOR 7G containment terminal */
export function goToTerminal() {
  const target = document.getElementById("terminal");
  if (!target) return;
  const lenis = scrollBus.lenis;
  if (lenis) {
    lenis.scrollTo(target, {
      duration: 1.35,
      onComplete: focusTerminalInput,
    });
  } else {
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(focusTerminalInput, 800);
  }
}
