# Contact modal — design

**Date:** 2026-06-13
**Phase:** F2 — Global components + Index
**Status:** Approved
**Spec refs:** `_reference/PRD/04_Componentes/Modal_Contactos/contact-core.md`, ADR 005 #5 (Contacts = modal), ADR 006 (email provider), Settings popover design (`docs/superpowers/specs/2026-06-13-settings-popover-design.md`)

## Goal

Wire the Dock's `contact` action stub to a centered modal that lets visitors reach Rui two ways: social links + a copy-to-clipboard email, and an in-site form that delivers the message via Resend.

## Scope

In scope: the ContactModal (backdrop, centered panel, dismissal, focus trap), SocialLinks, ContactForm, the `POST /api/contact` Route Handler, pure validation logic, i18n strings, unit + E2E tests, ADR 006.

Out of scope: rate-limiting (F6), a verified sender domain (F6), a global toast system (success is inline), and any "Contact Me" triggers outside the Dock (the modal is reusable but only the Dock wires it now).

## Architecture

```
Dock (already routes action: 'contact'; no renderer yet)
 └─ ContactModal                       // rendered by Dock when openPanel === 'contact'
      ├─ backdrop (fixed inset-0, blur + dim, click closes)
      └─ panel (centered; 2 columns desktop / stacked mobile; role="dialog" aria-modal)
           ├─ close button (X), Escape, focus trap, returns focus to the gear
           ├─ SocialLinks   // 5 networks + email copy-to-clipboard
           └─ ContactForm   // name/email/message → POST /api/contact

src/app/api/contact/route.ts           // Route Handler: validate + send via Resend
src/components/Contact/ContactModal.tsx
src/components/Contact/SocialLinks.tsx
src/components/Contact/ContactForm.tsx
src/components/Contact/contact-links.ts // social link config (placeholder hrefs)
src/components/Contact/validate.ts      // pure validateContact() shared by form + route
src/components/Contact/validate.test.ts
```

- Reuses the Dock `openPanel` pattern established by Settings: the gear/contact button passes its action to `Dock.handleAction`, which sets `openPanel`. The Settings popover renders when `openPanel.action === 'settings'`; ContactModal renders when `=== 'contact'`. (Dock already routes `'contact'` — only a renderer is missing.)
- Distinct from the Settings popover: ContactModal is **centered with a backdrop**, NOT anchored to the trigger (ADR 005 #5). The `anchor` element from `openPanel` is unused for contact; only the action matters.
- On close, return focus to the triggering Dock button (the modal keeps a reference, mirroring the popover).

## Route Handler — `POST /api/contact`

`src/app/api/contact/route.ts`:

- Body JSON: `{name, email, message, company}`. `company` is the **honeypot** — a hidden field no human fills. If non-empty → treat as bot → return `200` with a fake-success body and DO NOT send.
- Validation via the shared pure `validateContact()` (see below). On failure → `400 {error: <message>}`.
- Send via Resend SDK:
  - `from`: `onboarding@resend.dev` (test sender until the domain is verified in F6).
  - `to`: `process.env.CONTACT_TO_EMAIL`.
  - `replyTo`: the visitor's email.
  - `subject`: e.g. `New message from <name> — voxlopes`.
  - body: name, email, message (plain text is sufficient).
- If `RESEND_API_KEY` is missing (e.g. a preview without the secret) → `500 {error}` and log server-side. The client shows a graceful error.
- Success → `200 {ok: true}`.

## Pure validation — `validate.ts`

`validateContact(input): {valid: true} | {valid: false; errors: Record<field,string>}`. Rules:
- `name`: non-empty, ≤ 100 chars.
- `email`: matches a standard email regex, ≤ 254 chars.
- `message`: ≥ 10 chars, ≤ 5000 chars.
- (Honeypot `company` is checked in the route, not here — it is not a user-facing validation.)

Imported by BOTH the Route Handler (authoritative server check) and ContactForm (immediate client feedback). Unit-tested in isolation (Vitest, Node env).

## ContactForm (client)

`'use client'`. Controlled fields: name, email, message, plus a hidden honeypot `company` (`aria-hidden`, `tabIndex={-1}`, `autoComplete="off"`, visually hidden).

- Client-side validation mirrors the server via `validateContact`; submit is blocked while invalid, per-field errors shown.
- State machine: `idle | submitting | success | error`.
  - Submit → `submitting` (button disabled + spinner), `fetch('/api/contact', {method:'POST', body: JSON})`.
  - `success` → inline confirmation replaces the form; modal auto-closes after ~2s. No global toast system (YAGNI).
  - `error` → error banner above the form, field values preserved, retry allowed.
- Buttons: Send (primary, `bg-accent` + `text-on-accent`) and Cancel (secondary, closes the modal).
- All strings localized (`Contact` namespace).

## SocialLinks

`SocialLinks.tsx` + `contact-links.ts`.

- `contact-links.ts` exports an array of `{id, icon, labelKey, href}` for the **4 social networks** — LinkedIn, X/Twitter, GitHub, Instagram — using lucide icons (`Linkedin`, `Twitter`, `Github`, `Instagram`). The **email row below is the 5th contact point** (the PRD's "5 options" = 4 networks + the direct email). **Hrefs are placeholders** (`https://www.linkedin.com/in/PLACEHOLDER`, etc.) with a `// TODO: real URL` comment; Instagram displays the handle `G0al_rush`. Rui swaps them later.
- Email row: shows `voxlopes@proton.me` with a **copy-to-clipboard** button (`navigator.clipboard.writeText`) that flips to a "Copied!" state for ~2s; a `mailto:` link is the fallback. The displayed address is a public client-side constant — separate from the server-only `CONTACT_TO_EMAIL` recipient.
- Layout: left column on desktop, top (stacked) on mobile.

## Dismissal & a11y

- Close via: X button, Escape, backdrop click. Escape/close returns focus to the triggering Dock button.
- `role="dialog"`, `aria-modal="true"`, `aria-label` (localized title), focus trap (Tab cycles within the panel; initial focus on the first focusable / the name field).
- `prefers-reduced-motion`: backdrop/panel fade without scale when reduced (thread the existing `reduced` flag from Dock).

## i18n

New `Contact` namespace in `pt.json` / `en.json`: modal title, intro, field labels + placeholders (name/email/message), Send/Cancel buttons, validation messages (per field), success message, error message, copy/copied labels, and social network labels.

## Testing

### Unit (Vitest)
`validate.test.ts`: valid input passes; each rule fails as expected (empty name, over-long name, bad email, short message, over-long message); boundary cases (exactly 10-char message, 100-char name).

### E2E (Playwright)
- Open the modal from the Dock (desktop hero + mobile-hero), via the envelope button.
- Close via X, Escape, and backdrop click.
- Copy-to-clipboard shows the "Copied!" feedback (grant clipboard permission in the test context).
- Submit invalid form → per-field errors, no request sent.
- Submit valid form → success state, modal auto-closes. **Mock `/api/contact`** with `page.route` to return `200` so no real email is sent.

### Visual verification
Centered modal at mobile (<768), tablet (768–1024), desktop (>1024); 2-column → stacked; light + dark.

## Files (anticipated)

- `src/components/Dock/Dock.tsx` — render `ContactModal` when `openPanel.action === 'contact'`.
- `src/components/Contact/ContactModal.tsx`, `SocialLinks.tsx`, `ContactForm.tsx`, `contact-links.ts`, `validate.ts` (+ `validate.test.ts`).
- `src/app/api/contact/route.ts` — Route Handler.
- `src/i18n/messages/pt.json`, `en.json` — `Contact` namespace.
- `docs/decisions/006-email-provider.md` — ADR (written).
- `.env.example` (or doc) — `RESEND_API_KEY`, `CONTACT_TO_EMAIL`.
- `tests/contact.spec.ts` — E2E.
- `package.json` — add `resend`.

## Consequences

- Second consumer of the Dock `openPanel` pattern, confirming it generalizes beyond Settings.
- First server-side secret in the app (`RESEND_API_KEY`); must be set in Vercel for previews/production and in `.env.local` for dev. Without it the form degrades to an error state, not a crash.
- Social hrefs ship as placeholders; tracked as a content TODO for Rui (not a blocker).
