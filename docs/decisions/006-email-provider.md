# ADR 006 — Email provider for the Contact form

**Status:** Accepted (2026-06-13)

## Context

The global Contact modal (`_reference/PRD/04_Componentes/Modal_Contactos`) includes a form (name / email / message) that must deliver the message to Rui. The site runs on Next 16 + Vercel, is low-traffic, and must stay privacy-friendly. The production domain is not purchased until F6.

## Decision

Send via **[Resend](https://resend.com)** from a server-side **Route Handler** (`POST /api/contact`).

- The client form `fetch`es the Route Handler; the handler validates input and calls the Resend SDK. The API key never reaches the client.
- Recipient is the env var `CONTACT_TO_EMAIL` (currently `voxlopes@proton.me`), not hardcoded.
- Until the domain is verified (F6), send from Resend's onboarding sender (`onboarding@resend.dev`); swap to a verified `@voxlopes.com` sender at F6.
- Anti-spam: a honeypot field + server-side validation. No rate-limiting yet (low traffic; revisit in F6 if abused).

## Alternatives rejected

- **Formspree / third-party form backend:** less control over anti-spam and success/error UX, depends on a third party, smaller free tier.
- **`mailto:` only (no backend):** zero infra but drops the in-site form the PRD explicitly wants.
- **Server Action instead of Route Handler:** viable in App Router, but a Route Handler keeps the submission boundary explicit and testable, and decouples the form from a specific server-action wiring.

## Consequences

- New dependency: `resend`. New env vars: `RESEND_API_KEY`, `CONTACT_TO_EMAIL` (set in Vercel + local `.env.local`; `.env*` is gitignored).
- Resend free tier (100/day, 3k/month) is ample for a personal site.
- Previews without the secret return a graceful 500; the form shows an error state rather than crashing.
- F6 follow-ups: verified sender domain, optional rate-limiting.
