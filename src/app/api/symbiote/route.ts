/**
 * POST /api/symbiote — the Containment Terminal's only uplink.
 *
 * Body: { history: { role: 'user' | 'assistant', content: string }[],
 *         userKey?: string }   ← BYOK: visitor's own free API key
 *
 * Resp: { content, source: 'groq'|'google'|'nvidia'|'z-ai'|'offline',
 *         needsKey?: boolean, notice?: string }
 *
 * BYOK secrecy: the visitor key is used in-memory for this single request
 * and then dropped. It is NEVER written to disk, NEVER logged, and NEVER
 * included in any response. Error logs carry status codes only.
 *
 * Rate limiting: naive in-memory window (30 req / 5 min / IP) — enough
 * to keep a free-tier LLM endpoint from being hammered.
 */
import { NextResponse } from "next/server";
import {
  consultSymbiote,
  KeyRejectedError,
  type BrainMessage,
} from "@/lib/symbiote/brain";

const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 30;
const buckets = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (buckets.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) return true;
  hits.push(now);
  buckets.set(ip, hits);
  if (buckets.size > 500) buckets.clear();
  return false;
}

export async function POST(req: Request) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "CONTAINMENT THROTTLE — the symbiote needs to breathe." },
      { status: 429 }
    );
  }

  let history: BrainMessage[] = [];
  let userKey: string | undefined;
  try {
    const body = (await req.json()) as {
      history?: BrainMessage[];
      userKey?: unknown;
    };
    if (Array.isArray(body.history)) {
      history = body.history
        .filter(
          (m) =>
            m &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.content === "string"
        )
        .slice(-12)
        .map((m) => ({
          role: m.role,
          content: m.content.slice(0, 1200),
        }));
    }
    /* the visitor's key — trimmed and length-capped, used for this request
       only; never persisted, never logged, never echoed back */
    if (typeof body.userKey === "string" && body.userKey.trim()) {
      userKey = body.userKey.trim().slice(0, 200);
    }
  } catch {
    return NextResponse.json({ error: "MALFORMED PAYLOAD." }, { status: 400 });
  }

  if (!history.some((m) => m.role === "user")) {
    return NextResponse.json({ error: "EMPTY TRANSMISSION." }, { status: 400 });
  }

  try {
    const result = await consultSymbiote(history, userKey);
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof KeyRejectedError) {
      /* the visitor's own key was refused by the free providers — do NOT
         fall back to the server's shared keys; tell the visitor instead */
      return NextResponse.json(
        {
          error:
            "KEY REJECTED — no free uplink accepted that key. Check it, or clear it via the KEY button.",
          needsKey: true,
        },
        { status: 401 }
      );
    }
    console.error("[symbiote] brain failure:", err); // status codes only — never key material
    return NextResponse.json(
      { error: "SYMBIOTE.CORE UNREACHABLE — try again." },
      { status: 502 }
    );
  }
}
