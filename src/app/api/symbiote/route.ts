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
const MAX_BUCKETS = 2000;
const MAX_BODY_BYTES = 32 * 1024;
const buckets = new Map<string, number[]>();

function getClientIp(req: Request): string {
  const realIp =
    req.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((s) => s.trim()).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return "unknown";
}

function isAllowedOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// shortcut: in-memory limiter resets across serverless cold starts; upgrade to Redis/KV if traffic scales
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const hits = (buckets.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_REQUESTS) {
    buckets.set(ip, hits);
    return true;
  }
  hits.push(now);
  buckets.set(ip, hits);
  if (buckets.size > MAX_BUCKETS) {
    for (const [key, times] of buckets) {
      if (times.every((t) => now - t >= WINDOW_MS)) buckets.delete(key);
    }
    if (buckets.size > MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey !== undefined) buckets.delete(oldestKey);
    }
  }
  return false;
}

export async function POST(req: Request) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json(
      { error: "CONTAINMENT BREACH DENIED — untrusted origin." },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  if (rateLimited(ip)) {
    return NextResponse.json(
      { error: "CONTAINMENT THROTTLE — the symbiote needs to breathe." },
      { status: 429 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "PAYLOAD TOO LARGE." }, { status: 413 });
  }

  let history: BrainMessage[] = [];
  let userKey: string | undefined;
  try {
    const raw = await req.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: "PAYLOAD TOO LARGE." }, { status: 413 });
    }
    const body = JSON.parse(raw) as {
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
