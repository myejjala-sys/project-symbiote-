# Project Symbiote

An interactive 3D web experience: a living organism compiled from GLSL that breathes with your scroll, hunts your cursor, reacts to bass, and talks back through a hardened containment terminal chatbot.

> **Documentary & Pitch Brief:** See **[Report — Day 1 (3D Visual PDF)](documentary/Report-Day1.pdf)** for the 1-page architecture summary, security audit graphs, pitch cheat sheet, and learning tracker.

---

## Features

- **3D organism:** Custom GLSL shaders rendered with React Three Fiber & Three.js
- **Scroll narrative:** GSAP ScrollTrigger + Lenis sections covering AI, ML, and Cybersecurity
- **WebAudio bass engine:** Synthesized dark-phonk drone wired directly into shader turbulence
- **Containment terminal:** In-character alien symbiote chatbot (`POST /api/symbiote`)
- **Bring your own key (BYOK):** Zero-cost multi-provider fallback where visitors can bond their own free API key in temporary tab storage

---

## How the Chatbot Works

The server tries free-tier providers in order:

1. Groq
2. Google Gemini
3. NVIDIA NIM
4. Offline in-character replies (always works, `$0.00`)

If every shared provider fails, the terminal responds from its offline brain and invites the visitor to click **KEY** and add their own free key. Visitor keys:

- are stored only in temporary browser tab memory (`sessionStorage`, never `localStorage`)
- are routed strictly by key prefix (`gsk_` → Groq, `AIza`/`AQ.` → Google, `nvapi-` → NVIDIA)
- are passed in HTTP headers (never URL query strings), never stored or logged on the server
- are used instead of the shared server keys, never consuming the owner's quota

A rejected visitor key returns HTTP `401` and does not fall back to the owner's shared keys.

---

## Security & Hardening (Day 1 Audit)

All core API, browser, and lifecycle issues have been hardened and verified (`npx tsc --noEmit` & `npm run lint` passing):

- **API Route Defense (`src/app/api/symbiote/route.ts`):** Same-origin validation (`403`), 32 KB request body cap (`413`), trusted proxy IP lookup, and bounded rate-limiter eviction (30 req / 5 min / IP, no full-table wipe).
- **Resilient Upstreams (`src/lib/symbiote/brain.ts`):** 15 s `AbortSignal.timeout` on every provider call, accurate Google `400` error body parsing (no false `401` rejections), and proper `system` role enforcement.
- **Browser Headers & Strict Build (`next.config.ts`):** Configured `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`; enabled `reactStrictMode` and strict TypeScript build checks.
- **Permanent AI Guardrails (`AGENTS.md`):** Mandatory rules for secret hygiene, API hardening, clean lifecycles, and pre-push verification so every future AI session builds safely by default.

---

## Project Progress Tracker

**82% Completed · 18% Remaining**

| Status | Milestone |
|---|---|
| Done | 3D WebGL/GLSL Symbiote UI, WebAudio engine, & BYOK terminal |
| Done | Security audit & hardening pushed (`b626ecd`) — `tsc` & `eslint` passing |
| Done | Mandatory security & quality rules in `AGENTS.md` (`4c2d082`) |
| Done | 1-page 3D visual documentary & pitch brief ([`documentary/Report-Day1.pdf`](documentary/Report-Day1.pdf)) |
| Next | Prune unused starter packages from `package.json` |
| Next | Enable GitHub Push Protection & finish CI Build Pipeline (Harness / GitHub Actions) |

---

## Engineering Ideology

1. **Ship Bold, Verify Always:** Build fast with AI, never disable TypeScript or lint checks before pushing.
2. **Rules Over Memory:** Lock security standards into [`AGENTS.md`](AGENTS.md) so every future session stays safe automatically.
3. **Zero-Cost Discipline:** Stay on no-card free tiers and protect shared quotas with origin checks, rate limits, and timeouts.
4. **Secrets Never Touch Git:** Keep keys strictly in host environment variables or `.env.local` (gitignored).

---

## Run Locally

```bash
npm install
cp .env.example .env.local   # fill in optional free-tier keys
npm run dev
```

Open `http://localhost:3000`. With no keys set, the chatbot still works using offline replies.

## Environment Variables

All are optional. Set them in `.env.local` locally, or in your host's environment settings when deployed. Never commit `.env*`.

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Shared Groq key (free tier) |
| `GOOGLE_AI_API_KEY` | Shared Google Gemini key (free tier) |
| `NVIDIA_API_KEY` | Shared NVIDIA NIM key (free tier) |
| `GOOGLE_MODEL` | Gemini model override (default `gemini-3.8-flash`) |
| `NVIDIA_MODEL` | NVIDIA NIM model override |

## Deploy for Free

1. Push this repo to GitHub (keep `.env*` out of Git).
2. Sign in at `vercel.com` with GitHub and choose the free **Hobby** plan.
3. Import this repository and deploy.
4. Optionally add the environment variables above under **Settings → Environment Variables** and redeploy.

Do not add a credit card or enable billing on any API key's project to keep spend at `$0.00`.

## Tech Stack

Next.js 16, React 19, TypeScript, Tailwind CSS, React Three Fiber, Three.js, GLSL, GSAP, Lenis, Zustand.
