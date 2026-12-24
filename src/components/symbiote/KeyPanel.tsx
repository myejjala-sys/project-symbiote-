"use client";

/**
 * KEY PANEL — bring-your-own-key uplink, opened from the KEY button in the
 * terminal header. The visitor's free-tier key is saved to localStorage in
 * their own browser and attached to each chat request. Nothing is stored
 * or logged on the server. Both key sources are free: no card, no billing,
 * no paid plans — the panel links straight to the free key pages.
 */

import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, X, ShieldCheck, ExternalLink } from "lucide-react";
import { useUiStore } from "@/lib/symbiote/ui-store";
import {
  clearStoredKey,
  describeKey,
  getStoredKey,
  saveStoredKey,
} from "@/lib/symbiote/byok";

export default function KeyPanel() {
  const open = useUiStore((s) => s.keyPanelOpen);
  const setOpen = useUiStore((s) => s.setKeyPanelOpen);
  const syncUserKeySet = useUiStore((s) => s.syncUserKeySet);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    syncUserKeySet();
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [open, setOpen, syncUserKeySet]);

  if (!open) return null;

  const stored = getStoredKey();
  const desc = stored ? describeKey(stored) : null;

  const onSave = (e: FormEvent) => {
    e.preventDefault();
    const key = draft.trim();
    if (key.length < 20) {
      setError("THAT IS TOO SHORT TO BE A REAL KEY.");
      return;
    }
    saveStoredKey(key);
    setDraft("");
    setError(null);
    syncUserKeySet();
    setOpen(false);
  };

  const onClear = () => {
    clearStoredKey();
    syncUserKeySet();
  };

  return (
    <div className="key-panel" role="dialog" aria-label="Bring your own API key">
      <div className="key-panel-head">
        <KeyRound size={13} aria-hidden="true" />
        <span>BYO KEY — FREE UPLINK</span>
        <button
          type="button"
          className="key-panel-close"
          onClick={() => setOpen(false)}
          aria-label="Close key panel"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>

      <p className="key-panel-privacy">
        <ShieldCheck size={12} aria-hidden="true" />
        Your key lives only in this browser tab (sessionStorage). It is sent with
        each transmission and never stored or logged on the server.
      </p>

      {desc ? (
        <div className="key-panel-state">
          <span
            className={`key-provider key-provider--${desc.provider.toLowerCase()}`}
          >
            {desc.provider}
          </span>
          <code>{desc.masked}</code>
          <button type="button" className="key-panel-clear" onClick={onClear}>
            CLEAR
          </button>
        </div>
      ) : (
        <p className="key-panel-none">
          NO KEY BONDED — shared / offline uplink in use.
        </p>
      )}

      <form className="key-panel-form" onSubmit={onSave}>
        <input
          type="password"
          className="key-panel-input"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError(null);
          }}
          placeholder="paste a gsk_… AIza…/AQ.… or nvapi-… key"
          aria-label="Your free API key"
          maxLength={200}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="submit"
          className="key-panel-save"
          disabled={draft.trim().length < 20}
        >
          BOND
        </button>
      </form>
      {error && <p className="key-panel-error">{error}</p>}

      <div className="key-panel-help">
        <p>NO KEY? ALL THREE ARE FREE — NO CARD, NO BILLING:</p>
        <a
          href="https://console.groq.com/keys"
          target="_blank"
          rel="noopener noreferrer"
        >
          GROQ CONSOLE <ExternalLink size={11} aria-hidden="true" />
        </a>
        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noopener noreferrer"
        >
          GOOGLE AI STUDIO <ExternalLink size={11} aria-hidden="true" />
        </a>
        <a
          href="https://build.nvidia.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          NVIDIA BUILD <ExternalLink size={11} aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
