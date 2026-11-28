"use client";

/**
 * UI STORE — low-frequency interface state (zustand).
 * Anything that updates every frame (cursor, bass, scroll velocity)
 * lives in `frame-state.ts` instead — never here.
 */

import { create } from "zustand";
import { getStoredKey } from "@/lib/symbiote/byok";

type BootPhase = "booting" | "breach" | "ready";

interface UiState {
  bootPhase: BootPhase;
  setBootPhase: (p: BootPhase) => void;
  audioOn: boolean;
  setAudioOn: (v: boolean) => void;
  breachUsed: boolean; // host has talked to the symbiote at least once
  markBreachUsed: () => void;
  keyPanelOpen: boolean; // the BYO-key panel in the terminal header
  setKeyPanelOpen: (v: boolean) => void;
  userKeySet: boolean; // visitor bonded their own uplink key (BYOK)
  syncUserKeySet: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  bootPhase: "booting",
  setBootPhase: (p) => set({ bootPhase: p }),
  audioOn: false,
  setAudioOn: (v) => set({ audioOn: v }),
  breachUsed: false,
  markBreachUsed: () => set({ breachUsed: true }),
  keyPanelOpen: false,
  setKeyPanelOpen: (v) => set({ keyPanelOpen: v }),
  userKeySet: false,
  syncUserKeySet: () => set({ userKeySet: !!getStoredKey() }),
}));
