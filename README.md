# Project Symbiote

An interactive scroll experience: a living organism compiled from GLSL that breathes with your scroll, hunts your cursor, and talks back through a containment terminal chatbot.

## Features

- **3D organism**: GLSL shaders and React Three Fiber
- **Scroll narrative**: GSAP-driven sections about AI, ML and cybersecurity
- **Audio engine**: ambient sound with a mute toggle
- **Containment terminal**: an in-character chatbot (the "symbiote")
- **Bring your own key (BYOK)**: when the shared free quota runs out, visitors add their own free API key

## How the chatbot works

The server tries free providers in this order:

1. Groq
2. Google Gemini
3. NVIDIA NIM
4. Offline in-character replies (always works, costs nothing)

If every shared provider fails, the terminal shows an offline reply and asks the visitor to click the **KEY** icon and add their own free key. Their key:

- is saved only in their browser (`localStorage`)
- is sent only with their own request
- is never stored or logged on the server
- is used instead of the shared keys, so it never touches the owner's quota

A wrong or exhausted visitor key returns HTTP 401 and does not fall back to the owner's keys.

## Run locally

```bash
npm install
cp .env.example .env     # then fill in the keys you want (all optional)
npm run dev
```

Open http://localhost:3000. With no keys set, the chatbot still works using offline replies.

## Environment variables

All are optional. Set them in `.env` locally, or in your host's environment settings when deployed. Never commit `.env`.

| Variable | Purpose |
|----------|---------|
| `GOOGLE_AI_API_KEY` | Shared Gemini key (free tier) |
| `GROQ_API_KEY` | Shared Groq key (free tier) |
| `NVIDIA_API_KEY` | Shared NVIDIA NIM key |
| `GOOGLE_MODEL` | Gemini model name (default `gemini-3.8-flash`) |

## Deploy for free

1. Push this repo to GitHub (keep `.env` out of it).
2. Sign in at vercel.com with GitHub and choose the free **Hobby** plan.
3. Add New Project, import this repo, and deploy.
4. Optionally add the environment variables above under Settings, Environment Variables.

Do not add a card, and do not enable billing on any API key's project, to keep this at zero cost. On free tiers, going over a limit pauses or fails requests instead of charging you. Vercel Hobby is for personal, non-commercial use.

## Security notes

- No API keys are stored in the code.
- `.env` is gitignored. Only `.env.example` with empty placeholders is committed.
- Visitor keys are never persisted server-side.
- Rate limiting (30 requests per 5 minutes per IP) applies only to requests using the shared keys, and is kept in server memory.

## Tech stack

Next.js, React, TypeScript, Tailwind CSS, React Three Fiber, GLSL, GSAP.
