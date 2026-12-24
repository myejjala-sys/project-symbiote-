<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Security & Quality Rules (Mandatory for All Edits)

1. **Secrets & Environment Variables**
   - Never hardcode API keys, tokens, or passwords in source files.
   - Keep `.env*` in `.gitignore` (allow only `.env.example` with blank values).
   - Never prefix server secrets with `NEXT_PUBLIC_`.
   - Pass API keys in HTTP headers, never in URL query strings. Store visitor BYOK keys in `sessionStorage` (not `localStorage`) and never log them on the server.

2. **API Route Hardening**
   - Validate the `Origin` header on state-changing or quota-consuming `POST` routes.
   - Enforce a strict request body size limit (e.g., 32 KB) and validate/sanitize all inputs.
   - Add an explicit timeout (`AbortSignal.timeout(15000)`) to every outbound `fetch()`.
   - Rate-limit by a trusted IP header; never clear the entire rate-limit table when it fills up—evict expired or oldest entries.
   - Parse upstream error bodies accurately instead of treating every `400` as an invalid API key.

3. **Security Headers & Safe Rendering**
   - Keep `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` configured in `next.config.ts`.
   - Avoid `dangerouslySetInnerHTML`, `innerHTML`, and `eval`.

4. **Strict Build & Clean Code**
   - Never set `typescript: { ignoreBuildErrors: true }`, `reactStrictMode: false`, or disable core ESLint/React hook rules.
   - Avoid adding unused dependencies, demo API routes, or unused database configs.
   - Clean up timers, `requestAnimationFrame`, WebAudio, and third-party instances (Lenis/GSAP) on unmount.

5. **Pre-Push Verification**
   - Run `npx tsc --noEmit` and `npm run lint` and fix all errors before committing.
   - Run `git status` and `git diff --cached` before pushing to confirm no `.env` or secret files are staged.
