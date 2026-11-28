# PROJECT SYMBIOTE — Sentient Web Experience

A living-specimen containment site: a real-time GLSL organism, scroll-driven narrative,
audio-reactive visuals, and an in-character AI terminal (Sector 7G).

## Stack
Next.js 15 · React 19 · TypeScript · TailwindCSS 4 · Three.js / R3F + custom GLSL shaders · GSAP + ScrollTrigger + Lenis · WebAudio · zustand

## Run locally
```bash
cp .env.example .env   # optional — see below
bun install            # or: npm install
bun run dev            # http://localhost:3000
```

## Chat terminal — bring your own key (free, no card)
The Sector 7G terminal answers through free-tier LLM APIs with graceful fallbacks:

1. **Visitor's own key** — KEY button in the terminal header. The key is stored only in the
   visitor's browser (localStorage), sent with each request, and never stored or logged
   server-side. Accepted key shapes: `gsk_…` (Groq), `AIza…`/`AQ.…` (Google), `nvapi-…` (NVIDIA).
2. **Shared server keys (optional)** — `GROQ_API_KEY` / `GOOGLE_AI_API_KEY` / `NVIDIA_API_KEY`
   in the host env.
3. **No key at all** — offline in-character fallback; the terminal invites the visitor to
   add their own free key (Groq, Google AI Studio, or NVIDIA build.nvidia.com — all free-tier,
   no card needed).

A wrong visitor key returns HTTP 401 and never falls back to the shared keys.

## Optional environment variables (`.env` — never committed; see `.env.example`)
| Variable | Purpose |
| --- | --- |
| `GROQ_API_KEY` | shared Groq fallback (llama-3.3-70b) |
| `GOOGLE_AI_API_KEY` | shared Google fallback |
| `GOOGLE_MODEL` | override model id (default `gemini-3.8-flash`) |
| `NVIDIA_API_KEY` | shared NVIDIA NIM fallback (build.nvidia.com free tier) |
| `NVIDIA_MODEL` | override model id (default `meta/llama-3.3-70b-instruct`) |
| `DATABASE_URL` | unused by the site; scaffold default |

## Deploy free
Import this repo on [vercel.com](https://vercel.com) (Hobby plan, free) — zero config.
No paid services anywhere in this project: the chatbot works with zero keys (offline
fallback), and every optional path is free-tier only.

## Security
Visitor keys never touch disk or logs on the server. `.env` is gitignored.
