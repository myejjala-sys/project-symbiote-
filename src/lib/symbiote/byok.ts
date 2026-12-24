/**
 * BYOK — bring your own API key.
 *
 * The visitor's free-tier key lives ONLY in their browser's localStorage.
 * It is attached to each /api/symbiote request body and used in-memory on
 * the server for that single request — never stored server-side, never
 * logged, never echoed back. No cookies, no database.
 */

const STORAGE_KEY = "symbiote-uplink-key";

export interface KeyDescriptor {
  /** partially masked key for display, e.g. "gsk_…f4c2" */
  masked: string;
  /** guessed from the key's shape only — no network, no validation */
  provider: "GROQ" | "GOOGLE" | "NVIDIA" | "UNKNOWN";
}

export function getStoredKey(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage.getItem(STORAGE_KEY)?.trim() || null;
  } catch {
    return null; // private-mode browsers can refuse storage access
  }
}

export function saveStoredKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, key.trim());
  } catch {
    /* storage unavailable — the key simply will not persist */
  }
}

export function clearStoredKey(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* nothing to clear */
  }
}

/** identify the provider from the key's shape (display only) */
export function describeKey(key: string): KeyDescriptor {
  const k = key.trim();
  const tail = k.length > 8 ? k.slice(-4) : "…";
  const masked = `${k.slice(0, 4)}…${tail}`;
  if (k.startsWith("gsk_")) return { masked, provider: "GROQ" };
  if (k.startsWith("AIza") || k.startsWith("AQ."))
    return { masked, provider: "GOOGLE" };
  if (k.startsWith("nvapi-")) return { masked, provider: "NVIDIA" };
  return { masked, provider: "UNKNOWN" };
}
