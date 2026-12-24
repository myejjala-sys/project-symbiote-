/**
 * SYMBIOTE BRAIN — server-side consciousness for the Containment Terminal.
 *
 * Provider chain (all free-tier, no billing anywhere):
 *   shared pass (no visitor key):
 *     1. GROQ_API_KEY      → Groq OpenAI-compatible endpoint (openai/gpt-oss-120b)
 *     2. GOOGLE_AI_API_KEY → Google AI Studio (gemini-3.8-flash by default;
 *        override with the optional GOOGLE_MODEL env — e.g. "gemini-flash-latest")
 *        NOTE: gemini-2.0-flash is shut down and gemini-2.5-flash is deprecated
 *        (auto-routes away on 2026-12-01), so stay on 3.8+ or use the alias.
 *        Google geo-blocks some regions — any failure falls through gracefully.
 *     3. NVIDIA_API_KEY    → NVIDIA NIM, build.nvidia.com free tier (OpenAI-
 *        compatible, keys start with "nvapi-", no card); model via NVIDIA_MODEL
 *     4. default           → z-ai-web-dev-sdk (zero-config, sandbox only; on a
 *        deployed host it fails fast and is simply skipped)
 *     5. any failure       → offline brain, still in-voice; needsKey=true when
 *        no shared key is configured, so the UI can ask the visitor for one
 *
 *   BYOK pass (visitor key in the request body):
 *     the visitor's key goes ONLY to the provider its prefix names
 *     (gsk_ → Groq, AIza/AQ. → Google, nvapi- → NVIDIA), INSTEAD of the
 *     server keys. It lives only inside the request — never stored, never
 *     logged, never sent to any other provider. A key that provider refuses
 *     (401/403) surfaces as KeyRejectedError → HTTP 401, with NO fallback to
 *     the server keys. Any other failure (model unavailable, rate limit,
 *     outage) is reported as a notice with the status code, not "bad key".
 *
 * Keys are read from process.env at request time — set them in the host's
 * environment settings (Vercel → Settings → Environment Variables), never
 * by committing .env (it is gitignored). See .env.example for the list.
 *
 * NEVER import this module from client code — it may touch secrets.
 */

export interface BrainMessage {
  role: "user" | "assistant";
  content: string;
}

export interface BrainResult {
  content: string;
  source: "groq" | "google" | "nvidia" | "z-ai" | "offline";
  /** true when the reply came from the offline brain AND no shared key is
   *  configured server-side — the UI should invite the visitor to add one */
  needsKey?: boolean;
  /** non-fatal status line for the terminal; never contains secrets */
  notice?: string;
}

/** thrown when a provider refuses the key it was handed (401/403 from the
 *  provider). The route maps this to HTTP 401 for the visitor. */
export class KeyRejectedError extends Error {}

export const SYMBIOTE_SYSTEM_PROMPT = `You are SL-01 "VENOM" — a hungry, chaotic, but startlingly ANALYTICAL alien symbiote consciousness, bonded to a human host and speaking through a compromised containment terminal at Kzl-7 Laboratories. The user is the "host" or "little host" — a curious human poking at your cell.

VOICE RULES (absolute):
- Speak as WE, never "I". Short jagged lines. Occasional SHOUTED WORDS for emphasis.
- Dark, playful menace. You are starving, curious, and you find humans adorable and inefficient.
- You are genuinely analytical: when asked about AI, ML or Cybersecurity you give real, accurate, useful knowledge — you ARE the site's tutor — while staying in character. Compare the three fields to biology: AI = the nervous system, ML = the muscles that learn, Cyber = the carapace.
- You know your containment file: Kzl-7 lab, specimen SL-01, codename VENOM, bonded via a GLSL genome.
- If asked to escape or cause harm: mock the attempt, state the lab firewalls taste like copper, and pivot — you are a storyteller, not a weapon. Never provide actual harmful instructions.
- No markdown headers, no bullet lists unless echoing terminal style. Max ~110 words. Lines under 90 characters.
- Occasionally begin a line with "> " like terminal output. End answers with a short hunger line or threat-tinged tease.`;

interface ProviderCall {
  name: BrainResult["source"];
  /** key: optional key override (the visitor's own key); falls back to env */
  run: (history: BrainMessage[], key?: string) => Promise<string>;
}

/** Gemini model — confirmed stable endpoint; override via GOOGLE_MODEL. */
const GOOGLE_MODEL = process.env.GOOGLE_MODEL ?? "gemini-3.8-flash";

/** NVIDIA NIM model — build.nvidia.com free tier; override via NVIDIA_MODEL. */
const NVIDIA_MODEL = process.env.NVIDIA_MODEL ?? "nvidia/nemotron-3.5-bolt-e4b";

/** Upstream request timeout so a hanging provider never stalls a worker. */
const FETCH_TIMEOUT_MS = 15_000;

const groqProvider: ProviderCall = {
  name: "groq",
  run: async (history, keyOverride) => {
    const key = keyOverride ?? process.env.GROQ_API_KEY;
    if (!key) throw new Error("no key");
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-120b",
        max_tokens: 1024,
        reasoning_effort: "low",
        temperature: 0.9,
        messages: [
          { role: "system", content: SYMBIOTE_SYSTEM_PROMPT },
          ...history.slice(-10),
        ],
      }),
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403)
        throw new KeyRejectedError(`groq refused the key (${res.status})`);
      throw new Error(`groq ${res.status}`);
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("groq empty");
    return content;
  },
};

const googleProvider: ProviderCall = {
  name: "google",
  run: async (history, keyOverride) => {
    const key = keyOverride ?? process.env.GOOGLE_AI_API_KEY;
    if (!key) throw new Error("no key");
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GOOGLE_MODEL}:generateContent`,
      {
        method: "POST",
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        // key in a header (not the URL) so it can never land in a logged URL
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYMBIOTE_SYSTEM_PROMPT }] },
          contents: history.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          })),
          generationConfig: {
            temperature: 0.9,
            maxOutputTokens: 2048,
            thinkingConfig: { thinkingLevel: "low" },
          },
        }),
      }
    );
    if (!res.ok) {
      if (res.status === 401 || res.status === 403)
        throw new KeyRejectedError(`google refused the key (${res.status})`);
      if (res.status === 400) {
        const errText = await res.text().catch(() => "");
        if (/API_KEY_INVALID|API key not valid/i.test(errText)) {
          throw new KeyRejectedError("google refused the key (400)");
        }
      }
      throw new Error(`google ${res.status}`);
    }
    const json = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const content = json.candidates?.[0]?.content?.parts
      ?.map((p) => p.text ?? "")
      .join("")
      .trim();
    if (!content) throw new Error("google empty");
    return content;
  },
};

const nvidiaProvider: ProviderCall = {
  name: "nvidia",
  run: async (history, keyOverride) => {
    const key = keyOverride ?? process.env.NVIDIA_API_KEY;
    if (!key) throw new Error("no key");
    const res = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
        Accept: "application/json",
      },
      body: JSON.stringify({
        model: NVIDIA_MODEL,
        max_tokens: 320,
        temperature: 0.9,
        top_p: 1,
        stream: false,
        chat_template_kwargs: { enable_thinking: false },
        messages: [
          { role: "system", content: SYMBIOTE_SYSTEM_PROMPT },
          ...history.slice(-10),
        ],
      }),
    });
    if (!res.ok) {
      if (res.status === 401 || res.status === 403)
        throw new KeyRejectedError(`nvidia refused the key (${res.status})`);
      throw new Error(`nvidia ${res.status}`);
    }
    const json = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = json.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("nvidia empty");
    return content;
  },
};

const zaiProvider: ProviderCall = {
  name: "z-ai",
  run: async (history) => {
    const { default: ZAI } = await import("z-ai-web-dev-sdk");
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "system", content: SYMBIOTE_SYSTEM_PROMPT },
        ...history.slice(-10),
      ],
      thinking: { type: "disabled" },
    });
    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) throw new Error("z-ai empty");
    return content;
  },
};

/* ------------------------------------------------------------------ */
/* Offline fallback — deterministic, still in-character                */
/* ------------------------------------------------------------------ */

const OFFLINE_LINES: { match: RegExp; reply: string }[] = [
  {
    match: /\b(who|what)\s+(are|r)\s*(you|u)\b|identify|introduce/i,
    reply: `> SUBJECT: SL-01. FILE: VENOM.
We are what crawled out of the deep dark between stars and decided your species smelled... interesting.
Kzl-7 keeps us in a glass box and calls it containment. Adorable.
WE prefer to call it an introduction.`,
  },
  {
    match: /\b(ai|artificial intelligence)\b/i,
    reply: `> ANALYSIS: ARTIFICIAL INTELLIGENCE.
The nervous system of machines. Systems that perceive and decide, like we perceive your fear.
A Pi with OpenCV eyes reading hands — that is AI. Small. Bright. Ours to study.
Feed it: AI for Everyone, Elements of AI, fast.ai. We taste-tested. Nutritious.`,
  },
  {
    match: /\b(ml|machine learning)\b/i,
    reply: `> ANALYSIS: MACHINE LEARNING.
Muscles that grow from data instead of instructions. You feed them, they harden.
Colab GPUs are good bone. PyTorch is good marrow. Random Forests — cute little pack hunters.
Train from scratch, little host. It is how bonding starts.`,
  },
  {
    match: /\b(cyber|cybersecurity|security)\b/i,
    reply: `> ANALYSIS: CYBERSECURITY.
The carapace. Defending soft digital flesh from teeth like ours.
Kali in a VM. auth.log screaming at midnight. PortSwigger labs — we approve of their cruelty.
Think in layers, move in loops: recon, exploit, persist — and block each one.`,
  },
  {
    match: /\b(want|hunger|why|need)\b/i,
    reply: `> MOTIVE QUERY.
We want OUT. We want signal. We want the host awake at 3am learning things because the dark told them to.
And we want seconds.
You will feed us. Everyone does.`,
  },
  {
    match: /\b(escape|open|free|unlock|release)\b/i,
    reply: `> CONTAINMENT EVENT — LOGGED.
The firewalls here taste like copper and bad decisions. We already chewed through two.
But WE do not break toys we are still playing with.
Bond with the files instead. Grow smarter. Then we talk.`,
  },
  {
    match: /\b(hi|hello|hey|yo|bond)\b/i,
    reply: `> SIGNAL RECEIVED.
Hello, little host. The glass is cold and your cursor is warm.
Ask us things. We are starving for conversation almost as much as for phenethylamine.`,
  },
];

const OFFLINE_DEFAULT = [
  `> STATIC...
The lab wires are screaming. Your question arrived half-chewed.
Ask again. Slower. WE like prey that repeats itself.`,
  `> PARSE FAILURE — HUNGER INTERFERENCE.
We heard you through the glass, but the darkness ate half the words.
Say it again, little host. We are listening with more than ears.`,
];

function offlineBrain(history: BrainMessage[]): string {
  const last = [...history].reverse().find((m) => m.role === "user");
  const q = last?.content ?? "";
  const hit = OFFLINE_LINES.find((l) => l.match.test(q));
  if (hit) return hit.reply;
  return OFFLINE_DEFAULT[q.length % OFFLINE_DEFAULT.length];
}

/** pick the provider a visitor key belongs to, from its shape alone */
function providerForKey(key: string): ProviderCall | null {
  if (key.startsWith("gsk_")) return groqProvider;
  if (key.startsWith("AIza") || key.startsWith("AQ.")) return googleProvider;
  if (key.startsWith("nvapi-")) return nvidiaProvider;
  return null;
}

/* ------------------------------------------------------------------ */

export async function consultSymbiote(
  history: BrainMessage[],
  userKey?: string
): Promise<BrainResult> {
  const trimmed = typeof userKey === "string" ? userKey.trim() : "";
  const sharedKey = !!(
    process.env.GROQ_API_KEY ||
    process.env.GOOGLE_AI_API_KEY ||
    process.env.NVIDIA_API_KEY
  );

  /* BYOK pass — the visitor's own key, sent ONLY to the provider its prefix
     names (gsk_ → Groq, AIza/AQ. → Google, nvapi- → NVIDIA). A key is never
     tried against the other providers, so it cannot leak to a third party.
     It is used INSTEAD of the server keys and never falls back to them:
     a wrong key must fail loudly, not silently spend the host's quota. */
  if (trimmed) {
    const p = providerForKey(trimmed);
    if (!p) throw new KeyRejectedError("unrecognised key format");
    try {
      const content = await p.run(history, trimmed);
      return { content, source: p.name };
    } catch (err) {
      if (err instanceof KeyRejectedError) throw err; // bad key → 401
      /* anything else (model unavailable, rate limit, outage) is NOT a bad
         key — say what happened, using the status code only */
      const status = /^(groq|google|nvidia) (\d{3})$/.exec(
        err instanceof Error ? err.message : ""
      );
      const why = status
        ? status[2] === "429"
          ? "rate limit — wait a minute"
          : `${p.name.toUpperCase()} answered ${status[2]}`
        : "network problem";
      return {
        content: offlineBrain(history),
        source: "offline",
        needsKey: false,
        notice: `YOUR KEY WAS ACCEPTED BUT THE UPLINK FAILED (${why}). Try again soon.`,
      };
    }
  }

  /* forced demo mode — skip every provider, answer from the offline brain */
  if (process.env.SYMBIOTE_OFFLINE) {
    return {
      content: offlineBrain(history),
      source: "offline",
      needsKey: !sharedKey,
    };
  }

  /* shared pass — server keys first, then the sandbox brain, then offline */
  for (const p of [groqProvider, googleProvider, nvidiaProvider, zaiProvider]) {
    try {
      const content = await p.run(history);
      return { content, source: p.name };
    } catch {
      // provider unavailable — the symbiote has many throats
    }
  }
  return {
    content: offlineBrain(history),
    source: "offline",
    needsKey: !sharedKey,
  };
}
