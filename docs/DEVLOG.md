# DEVLOG

Session diary, newest first. Each entry: date, what was done, problems hit, decisions made.

---

## 2026-08-23 — GitHub collaboration set up for Rui + Diogo; production Vercel deploy found pointing at the wrong repo, repointed

**Goal: get Diogo (`diogo-costa-silva`) contributing via GitHub in parallel with Rui, with a real code-review step, without paying for GitHub Pro.** Walked through GitHub Flow (feature branches, PR review = "co-auditoria", never push to `main` directly) and the three independent permission layers this project actually has — GitHub (per-person accounts), Sanity (`manage.sanity.io`, project `ybcb9481`, Diogo invited as Editor, logs in with his own account), and Vercel (shared `voxlopes@proton.me` login). Rui made `ruigomeslopes/voxlopes-v1` **public** and added Diogo as a collaborator with push access, both deliberately and himself.

**No native GitHub branch protection while the repo was private (free plan) — added a hook-based substitute, then found the constraint had already lifted.** `PATCH .../branches/main/protection` returned 403 "Upgrade to GitHub Pro or make this repository public" at the time, so two hooks went into `.claude/settings.json` (committed, so Diogo gets them on clone): a `SessionStart` hook (`.claude/hooks/session-sync-check.sh`) that fetches `origin` and reports branch drift, open PRs, and `docs/STATUS.md`/`docs/DEVLOG.md` freshness at the start of every session; and a `PreToolUse` hook (`.claude/hooks/block-main-push.sh`) that inspects `git push` invocations token-by-token (handles bare `git push`, `git push origin main`, `git push -u origin HEAD` while on `main`, etc.) and denies any that would land on `main` directly, without touching `gh pr merge` or pushes to other branches — verified live in-session (a real `git push origin main` was blocked; a same-branch `git push` went through). **After Rui made the repo public mid-session, re-checked branch protection: now returns 404 "Branch not protected" (available, just unconfigured)** — public repos get it for free. Worth setting up natively as a stronger, tool-independent complement to the hook (which only protects pushes made through this Claude Code session).

**Bigger finding: the live site's Vercel deployment was not driven by this repository at all.** Rui shared a screenshot of the Vercel project's production deployment — source `diogo-costa-silva/voxlopes-v1`, connected since Jun 13, latest commit "Merge pull request #2 from diogo-costa-silva/feat/f7.1-cross-cutting". That repo has zero relationship to `ruigomeslopes/voxlopes-v1`: it 404s both via `gh api` and via Rui's own logged-in GitHub session (no access at all, not just "not a collaborator"), and `ruigomeslopes/voxlopes-v1` was created 2026-07-22 — over a month later, as the post-[[icloud-desktop-throttles-dev]] recovery baseline — with all 77 commits authored solely by Rui. Likely history: the project originally lived under Diogo's account and got deployed from there; Rui's from-scratch rebuild after the iCloud data loss was never repointed. Confirmed with Rui: intentional going forward, deploy should come from the owner's account, matching the shared-Vercel/individual-GitHub structure. The Diogo-era `feat/f7.1-cross-cutting` work was not reconciled (Rui judged the F7 maximalist redesign already re-implemented post-recovery; ADR 009/010 already document it) — accepted risk, not verified line-by-line.

**Repointed live, with Rui watching.** Vercel project settings → Git → Disconnect `diogo-costa-silva/voxlopes-v1` (project settings/env vars/domains persist — they live on the Vercel project, not the git connection) → installed the Vercel GitHub App on `ruigomeslopes`, scoped to `Only select repositories` → `voxlopes-v1` only (least privilege, not "All repositories") → connected `ruigomeslopes/voxlopes-v1`. **Connecting alone does not trigger a deployment** — Vercel only builds on new push/webhook events, so the Production Deployment panel still showed the Jun 15 Diogo-era commit immediately after connecting. The first real deploy from the new source will be whatever merges to `main` next (this session's own doc/hook commits, via the very PR workflow just set up).

**Gates:** no code changed, so no test/build gate applies to this session; `.claude/settings.json`'s two new hooks were pipe-tested individually (raw JSON stdin fixtures for bare push / explicit `git push origin main` / push to a named feature branch / unrelated command / `gh pr merge`) and proven live in-session before being committed. `graphify update .` skipped — CLI still not installed on this machine (noted every session since the iCloud-recovery local-config wipe).

---

## 2026-08-22 — Horizontal reading timeline shipped: mockup Q&A, spec/plan, two real bugs, one real a11y fix

**Opened on a mobile hotspot, genuinely investigated whether that was safe before touching anything.** Rui asked if working over mobile data was risky. Answered honestly (cellular is a private link, not a shared-network risk like public wifi; the real concern is data volume for things like `npm install`) — no blocker. Mid-session he then showed a screenshot of `/livros` with every image rendering as a broken-image icon and asked if the mobile network was to blame. **Traced this to a real, specific, confirmed root cause rather than guessing:** added temporary debug logging directly into the vendored `node_modules/next` image-optimizer (reverted after), which showed the upstream Sanity CDN image resolving to `64:ff9b::…` — the well-known NAT64 synthesized-IPv6 prefix (RFC 6052) that IPv6-only mobile carriers use to reach IPv4-only destinations. Next's SSRF-guard (`isPrivateIp`, via `ipaddr.js`) doesn't recognise that prefix as a normal public address and refuses the fetch — a real false-positive in Next's own image optimizer, not a bug in this project, and one that doesn't affect the live production site (Vercel's servers aren't on this network) or the browser's own direct fetches, only this one Node-side optimization path locally. No code change needed or made; explained clearly and moved on.

**Then continued the design conversation from the previous session — got a real mockup, asked good feasibility questions, and this time the answers actually shaped the spec, not just informed it.** Rui brought a "Claude Design" mockup he loved (glowing rod, HUD-style year post, coloured book spines) and asked four concrete questions before committing: hover-reveal content (settled: finished-date only — checked the `bookMeta` schema directly and confirmed there's no "started reading" field, and reconstructing one for already-read books going back years isn't realistic); scroll direction/mechanics (right = older, matching a 2026-first "newest to oldest" order); spine width scaling with page count (agreed, but needs clamping so extremes don't unbalance the row); and spine colour, where his own follow-up — after a first proposal of a small fixed palette — was "tenta não repetir cores de forma alguma," which a small palette mathematically can't guarantee once book count exceeds palette size. Resolved by generating each spine's colour **procedurally** (a deterministic hash into a bounded warm/jewel-tone HSL range) instead of picking from a list, with a neighbour-hue tie-break as an extra safety net — effectively unlimited distinct colours, same book always the same colour, no `Math.random()` anywhere.

**Wrote a real spec + plan** (`docs/superpowers/specs/2026-08-21-livros-timeline-horizontal-design.md` + matching plan doc) before touching code, per this project's process — `superpowers:subagent-driven-development` is still not installed in this environment, so execution stayed inline task-by-task (tracked via `TaskCreate`/`TaskUpdate`), same pattern as the LampHero/ReadingLedger rebuilds.

**Two real, non-cosmetic bugs found and fixed live, each traced to a specific root cause rather than patched around:**
1. The hover-reveal card (title + rating + finished date, appearing below a spine) rendered with `opacity: 1` in the DOM inspector but was completely invisible — traced to `overflow-x-auto` on the scroll track forcing the browser to *also* clip vertically (a non-`visible` overflow-x turns the default `visible` overflow-y into `auto`, per the CSS Overflow spec), silently clipping the absolutely-positioned card at the container's own (unreserved) height. Fixed by reserving real flow-height for it in every column — not just the hovered one, so the container's own auto-height already accounts for it, no clever positioning trick needed.
2. A spine's click stopped navigating anywhere, with the `<Link>`'s `href` confirmed correct and the click event confirmed to fire and *not* be `defaultPrevented` — traced to `setPointerCapture()` being called unconditionally on every `pointerdown` (added for the mouse drag-to-scroll feature), which redirects the browser's synthesized click target to the capturing element even for a plain, zero-movement click. Fixed by deferring capture until real drag movement clears a threshold. **Caught by the new E2E navigation test failing specifically against a production build** — an earlier ad hoc check against the dev server had looked fine only because Turbopack's on-demand route compilation delayed the click's effect past the test's short wait, masking the real bug; re-verified properly with `page.waitForURL` and, ultimately, the actual Playwright suite.

**A real, unrelated Sanity content bug found while visually verifying the year grouping (not something introduced this session):** "Crime na Quinta das Lágrimas (Bruno Saraiva #3)" had `finishedDate` set to "today" (2026-08-14) instead of a date matching its actual 2023 reading period alongside the rest of the Bruno Saraiva series (confirmed via a direct Sanity query cross-referencing its siblings) — patched to 2023-08-14 directly, at Rui's go-ahead ("tudo ficará corrigido depois" as he adds more books, so no urgency, but worth fixing since it was found).

**Self-review before calling Task 6 done caught a real accessibility regression, not just a nice-to-have:** the year-post markers were built entirely `aria-hidden` (decorative-only), silently dropping the one place a screen-reader user could learn which year a group of books belonged to — the vertical `BookTimeline` this replaced rendered a real semantic `<h3>{year}</h3>` per group. Fixed: the year+count text is a real, announced `<h3>`; `aria-hidden` stays only on the genuinely decorative connector line and dot.

**Gates:** 254 unit + `tsc` + fresh production build + full E2E suite green throughout, re-verified after each real fix, not just once at the end. Same known pre-existing content-drift failures as every prior session (`article.spec.ts` ×6, `livros.spec.ts` wishlist-grid), confirmed not new.

---

## 2026-08-19 (evening) — Ledger redesign: real author count, cohesive palette; section-4 timeline redesign agreed

**Picked up right after the hover feature, same session.** Rui confirmed the author-hover was exactly what he wanted, floated a *future* idea (clicking a favourite-book title should route to that book's review) explicitly deferred until reviews exist — noted, not built. Then asked for an honest visual cohesion review of the 3 shipped sections. Took real Playwright screenshots (desktop, each section individually) rather than reasoning from code — this mattered, because the actual visual problem (section 2's saturated status-colour palette clashing with sections 1/3's warm illustrated-scene tone) wasn't obvious from the code alone, only from looking at the rendered page next to the others.

**Rui's own follow-up reasoning drove the actual change:** his book reviews will only ever be of *read* books, so colour-coding "a ler"/"desejados" in the ledger for scannability serves no real purpose — a genuinely good argument that changed my assessment. Landed on: replace "A Ler" with "Autores Lidos" (a real count, not a placeholder — new `countDistinctAuthors` helper, Set over the `author` field across the same `reads` list `pagesRead` already reduces over, so it grows automatically exactly like pages does) and restyle the four pennants into a single amber/wood family instead of contrasting hues. **First palette attempt wasn't good enough** — Rui immediately caught that the four colours, while now all "warm," still jumped bright→mid→dark→mid in display order rather than forming a clean progression ("gostava mais que as cores seguissem um esquema. Da mais clara para a mais escura, e não todas misturadas"). Rebuilt as an actual computed 4-step light-to-dark gradient anchored at `--accent-livros` (#FFB347), and this time computed the WCAG contrast ratio of the near-black pennant numeral against *each* of the 4 steps before committing to hex values (10.4 / 7.7 / 6.1 / 4.85 : 1) — the earlier session's `ReadingLedger` comment had already flagged that dark warm tones can silently fail contrast against that same near-black text (the light-theme `--book-wishlist` token measured only ~2.6:1), so this wasn't a hypothetical risk to skip checking.

**Clean removal, not a deprecation:** once "a ler" stopped being displayed, its underlying `BOOK_STATS_QUERY` count / `Stats.reading` / `zeroFillStats` field were fully unused — removed outright rather than left as dead plumbing, matching the project's stated aversion to backwards-compat shims for things confirmed unused.

**"Desejados" was floated as maybe-also-worth-replacing** (it's showing a real 0 right now, no wishlist content exists) but Rui explicitly wants to leave that decision open rather than pick under time pressure — captured a shortlist of candidate replacement stats (all similarly "real, live-computed, no manual upkeep" in spirit to `authorsRead`) for whenever he's ready.

**Then a genuinely productive design tangent, not scope creep — it answered Rui's own next question ("what should section 4 be?") with data he'd already have needed anyway:** the existing "Diário de leitura" timeline (already in the page, unstyled, just a plain vertical list) is currently ~23 entries long and, per Rui's own words, "cansativa e feia" at that length — confirmed by looking at the actual full-page screenshot taken earlier for the cohesion review, where the list visibly dwarfed the three polished sections above it. Brainstormed several directions (bedside-table drawer, vertical glowing thread, dense grid) before Rui asked directly whether a *horizontal* scrollable timeline was possible — and it's a strong fit: reuses the existing `<Carousel>` primitive (no new scroll mechanics needed), extends the ledger's own glowing-rod visual language into a proper timeline spine (ties sections 2 and 4 together as a matched pair, mirroring how 1 and 3 already pair as furniture/shelf scenes), and — the actual point — solves the *length* problem structurally rather than decoratively, since a horizontal strip only ever shows a viewport-width slice regardless of how many books get added over the years. Rui: "Parece-me ideal e perfeito mesmo." Not yet speced, planned, or built — this is the explicit next-session starting point, likely via a Claude-Design mockup round first per his established pattern for new visual metaphors (see [[livros-horizontal-timeline-plan]] memory).

**Gates:** 244 unit + `tsc` + fresh production build + full E2E suite (99 passed) all green. Same known pre-existing content-drift failures as this morning (`article.spec.ts` ×6, `livros.spec.ts` wishlist-grid). One new-looking failure on the full-suite run, `publications.spec.ts`'s filter test — re-ran in isolation and it passed clean (6/6); confirmed flaky under full-suite resource contention, not a real regression, and unrelated to any file this session touched.

**A second round of the same machine-resource issue from this morning, handled faster this time:** the E2E gate got stuck again mid-session (system load spiked to ~268 while a Playwright run was active, the browser worker process vanished) — recognized the pattern immediately from the morning's [[dev-machine-8gb-swap-risk]] memory, killed the stuck run without repeatedly retrying into the same contention, and got Rui a working dev server back within a couple of minutes instead of troubleshooting from scratch. The memory paid for itself.

---

## 2026-08-19 — Author-card hover reveal shipped, plus a real machine resource lesson

**Built exactly the feature agreed at the close of 2026-08-17**, no redesign needed — the spec had already been settled and recorded, so this session opened by collecting the 5 real favourite-book titles from Rui (one per author, in shelf order) and went straight to implementation: new optional `favouriteAuthor.favouriteBookTitle` string field, projected in `FAVOURITE_AUTHORS_QUERY`, and a hover/focus treatment on `AuthorCard` (`GoldenShelf.tsx`) reusing the exact dark radial-overlay technique from `LampHero`'s off-state cover (`radial-gradient(circle, rgba(0,0,0,0.82) 45%, rgba(0,0,0,0.92) 100%)`, `opacity-0`→`group-hover:opacity-100`). Patched the 5 live Sanity docs directly via a one-off script (established pattern, not committed). **Made it keyboard-accessible, not hover-only:** the photo wrapper is `tabIndex={0}` with `group-focus-visible:opacity-100` alongside `group-hover`, and carries an `aria-label` (kicker + title) so screen-reader users get the content on focus even though the visual overlay itself is `aria-hidden` (avoids double-announcement) — this wasn't explicitly requested but a hover-only content reveal would have been a real a11y gap for informational (not decorative) content. New E2E test (`tests/livros.spec.ts`) asserts the overlay's CSS `opacity` flips 0→1 on hover, skipping gracefully if no author has the field seeded. **Found and fixed unrelated pre-existing test debt in passing:** `livros.test.ts`'s `pickFavourites` test was still titled/asserting "top-6" with 6 expected slugs, even though the cap was changed to 5 in the 2026-08-13 session — a one-line fix (title + expected array), unrelated to this feature but caught by the standard unit-test gate.

**A real, non-code lesson: an 8GB Mac cannot run a Turbopack production build under memory pressure.** Mid-session, `npm run build` (needed for the Playwright E2E gate) hung for 12+ minutes at "Creating an optimized production build..." with zero output — initially assumed stuck, but CPU time kept climbing, ruling out a deadlock. Root-caused via `sysctl vm.swapusage` + `iostat`: the machine was swapping ~7.4–8.1GB of its 9GB swap file, disk I/O pegged at 60-68MB/s, 1-minute load average briefly hit ~474 — classic thrashing, not a hang. Contributing factors: only 8GB physical RAM, 13-14 concurrent Chrome processes, plus the memory-hungry Turbopack build itself. Killed the stuck build (confirmed via `.next/BUILD_ID` missing that it had never actually finished, despite the background-task wrapper reporting "exit code 0" — a wrapper quirk worth remembering, exit code alone doesn't prove a killed process succeeded), started a much lighter `next dev` server instead so Rui could review the visual result immediately without waiting, then retried the production build once the **1-minute** load average dropped back to ~19 (a better live signal than total swap used, which stayed nearly full even after the storm passed) — it completed normally on the retry. **Lesson for future sessions on this machine:** before a production-build gate, a quick `uptime` sanity check is cheap insurance; if the 1-min load is in the hundreds, wait or free RAM (fewer Chrome tabs) before launching `next build`, rather than assuming a hang and repeatedly retrying into the same contention.

**Gates:** 241 unit (was 240 + 1 pre-existing failure, now fixed) + `tsc` + fresh production build + E2E (`tests/livros.spec.ts`, fresh server) all green, including the new hover test. Full-suite E2E run also surfaced 7 more failures (`article.spec.ts` ×6, `dock.spec.ts` ×1) — confirmed pre-existing content drift unrelated to this branch (a test article slug now 404s; not investigated further, out of scope for this feature).

---

## 2026-08-17 — `/livros` section 3 finished: authors added, real cache bug found, next feature designed

**Picked up exactly where 2026-08-13 left off** — the three explicit reminders Rui asked for at that session's close. First two were quick: removed `italic` from the "A Estante Dourada" `<h2>`, and added a subtitle beneath it. He changed his mind on the exact wording mid-session (first "Os meus 5 preferidos de sempre", then settled on "5 livros inesquecíveis" — both applied live as he decided, no friction).

**Added his real 5 favourite authors** (Lourenço Seruya, Joël Dicker, Freida McFadden, Ragnar Jónasson, João Tordo, in that order) with real photos, mirroring exactly how the 5 books were populated in the previous session — uploaded each photo, created the `favouriteAuthor` docs with the right `order`. Also added a second subtitle specifically for the authors row ("Os meus 5 autores mais lidos") once Rui clarified he wanted a label for *that* row too, not just the books one.

**A genuine, non-obvious bug, not a fluke:** after creating all 5 author documents, the site kept showing only 1 (sometimes 2) of them — verified via a direct Sanity query that all 5 really existed, ruling out a data problem. Chased what looked at first like a slow/hung dev server (a real, separate DNS blip did cause several requests to time out around the same time, which cost real debugging time before being ruled out as the actual cause) before landing on the true root cause: Next's Data Cache had cached the `FAVOURITE_AUTHORS_QUERY` result from *before* most of the authors existed, and SanityLive's revalidation — which tracks specific document IDs it already knows about — has no way to know a brand-new document should have appeared in an existing cached list, since that ID was never part of the original cached response to begin with. `rm -rf .next` + restart fixed it immediately. This generalizes a caveat this project has documented before only for *production* builds ("E2E-after-seed: rm -rf .next before the Playwright build") — today confirms the same class of staleness can bite in dev mode too, specifically for queries that gain entirely new matching documents rather than edits to already-known ones.

**Two more rounds of real, live-measured polish**, not just eyeballing: Rui flagged the subtitle text was "muito cinzento, morre muito" — bumped from `text-sm text-text-muted` to full-contrast `text-text/85` at `text-base`, then to uppercase with letter-spacing once he wanted to see it "em caps lock". Separately, he pointed out the gap above the title→subtitle and the gap below subtitle→book-covers looked visibly uneven — measured both with real bounding boxes (8px vs 40px, confirming the visual impression rather than guessing) and equalized them to a matching 16px, reverified with the same measurement technique.

**Also fixed the author photo fit** — `object-cover` on the square photo frames, same crop-risk bug as the book covers from the previous session, just newly surfaced on portrait headshots instead of book covers. Switched to `object-contain` against a dark backing, consistent with the book-cover fix.

**Closed the session by designing (not just brainstorming) the next feature.** Rui asked what would make sense to add to the section, specifically wondering about author-card hover behaviour. Went through a real design conversation, not a single suggestion: proposed a plain hover-scale (cheap, consistent, no new data) versus a click-through to a filtered author view (valuable but real new work, `/publicacoes` has no author filter yet) — Rui then proposed his own idea, a dark-overlay reveal showing his favourite book by that author, and asked directly whether a bare title would even be understood as "my favourite" without a label. Talked through it honestly (no, it wouldn't) and landed together on a small "O MEU PREFERIDO" kicker above the revealed title, matching the page's own established small-caps subtitle language. This is a settled design for next session's opening task, saved as a memory note with the exact field/query/component changes needed — not something to re-litigate, just needs Rui's 5 favourite-book titles to start building.

**Still not done, not merged:** the same standing backlog as every entry in this thread — proper E2E coverage for the newer sections, the full gate + light-mode visual sweep (still never once rendered live across this entire `/livros` rebuild), independent review, docs close-out proper. Committed as a WIP checkpoint on `feat/livros-lamp-scene`.

## 2026-08-13 — `/livros` section 3 built: "A Estante Dourada", real books added live

**Section 2 closed out yesterday — today opened section 3.** Rui had a specific idea already in mind before even talking to Claude Design: a top-5 favourite books carousel plus a top-5 favourite authors carousel, working title "A Estante Dourada". Before he went to design it, flagged the one real feasibility question worth resolving first — the site has no concept of "author" as an entity with a photo, only a free-text `bookMeta.author` string per book, so a "top-5 authors with real photos" idea needs new, purpose-scoped Sanity content, not a big author-entity refactor. Asked whether he wanted real author photos or book-cover stand-ins; he chose real photos. Wrote his Claude Design brief for him (a well-scoped prompt referencing sections 1–2's established "light falls from above, warm/gold on near-black" visual language explicitly, so the new mockup wouldn't drift stylistically) — he came back with one strong direction fast: two wood shelves, books on top, authors below, the physical "shelf-ness" called out as the one non-negotiable detail.

**Built `GoldenShelf.tsx`** replacing the old `FavouritesShelf` carousel entirely (confirmed via grep it had no other usages before deleting it). Two rows, five items each, resting on a wood-ledge divider reusing the LampHero nightstand's exact material gradient — same cross-section consistency technique used for the reading-ledger pennants. New `favouriteAuthor` Sanity document type (name + photo + manual order), deliberately narrow in scope: not a general author entity linked from books, just enough to back this one shelf. Two quick corrections from Rui once he saw it live: remove the card's background/border entirely ("não acho que faça sentido") — the section now floats directly on the page, same as sections 1–2's own content, no extra chrome; keep the click-through from a book cover to its `/livros/[slug]` review page (already free, inherited from how `BookCover` links out — confirmed this explicitly rather than assuming).

**Then Rui offered to test with his real top-5 immediately** rather than waiting until every book existed in Sanity — asked directly whether that was possible even for books not yet added at all. It is: same pattern as the LampHero's real current-read book from a few sessions back. He gave 5 titles + authors + cover photos in chat; created the underlying `article` docs (most new, one — "A Maldição" — already existed and just needed the `favourite` flag and, per his correction, a different cover than the one already stored) and uploaded each cover asset directly.

**Two real bugs, not taste, caught once real covers were in the mix:**
1. **Covers were getting cropped.** `BookCover` used `object-cover` inside a forced `aspect-[3/4]` box — fine for covers that happen to already be close to that ratio, but cuts into art/text on anything else. Same failure mode as the LampHero cover-cropping bug from the very start of this thread. Switched to `object-contain` against a dark backing, so the full cover is always visible regardless of its native proportions, never mind how the frame is shaped.
2. **A specific book's cover looked cropped even after that fix** — "A Mulher do Dragão Vermelho", a *pre-existing* book from the original 2026-07-08 seed data, unrelated to anything built today. Its stored Sanity `crop` was trimming ~47% off the top, hiding the author's name entirely. `object-contain` can't undo a crop that's already baked into the served image — the crop itself needed resetting, same fix (and same root-cause category) as the Harry Quebert/A Maldição crop bugs from earlier sessions. A reminder that this class of bug isn't confined to content built in this thread; it can be lurking in any older seeded cover nobody's looked closely at yet.

**A real duplicate, caught by Rui counting.** He reported 6 books instead of 5 — turned out "A Mulher do Dragão Vermelho" already existed in Sanity from the original seed (favourited then rating-driven, before any of this session's work), and a second, near-identical doc had been created by mistake without checking for the existing one first. Found both via a direct GROQ query (not guessed), deleted the accidental duplicate, kept the original.

**Test debt paid down in passing, not deferred again.** `tests/livros.spec.ts`'s favourites-shelf test asserted `ArrowRight` carousel navigation — meaningless now that the shelf is a fixed grid, not a scrolling carousel — rewritten to check the new structure instead (leniently on the authors row, since no `favouriteAuthor` docs exist yet). While in the file: noticed the *previous* session's `status counter routes to the filtered grid` test had been silently broken since the `CounterPills` removal on 2026-08-12 (a real gap — that removal wasn't followed by a test run) — removed the dead test rather than leaving it failing for a future gate run to trip over.

**Session closed on Rui's own explicit reminder list for tomorrow:** un-italicize "A Estante Dourada"'s title, add a subtitle "5 livros inesquecíveis" beneath it, then bring his 5 favourite authors the same way the books were populated today. Saved as a memory note so it surfaces automatically next session rather than relying on either of us remembering unprompted.

**Still not done, not merged:** same standing backlog as every entry in this thread — E2E coverage for the newer sections beyond today's minimal fix, the full gate + light-mode visual sweep (never once rendered live across this entire `/livros` rebuild), independent review, docs close-out proper. Committed as a WIP checkpoint on `feat/livros-lamp-scene`.

## 2026-08-12 — `/livros` section 2 rebuilt: hanging bookmark ribbons, pixel-matched to section 1

**Section 1 closed for good last session — today opened section 2**, the reading ledger. Same rhythm established across this whole thread: Rui debates a visual direction with a separate "Claude Design" conversation, brings screenshots here, this session builds it live and iterates round by round until it matches.

**Starting brief.** Rui wanted to keep the shape of the existing 4-stat ledger (lidos/a ler/desejados/páginas) but rename things — didn't like "Desejados" or the flat word "Páginas", and wasn't sure a section title was even needed. Brainstormed alternatives for both (settled on keeping "Desejados" as-is after all, and "Páginas devoradas" for the page count), and for the title question, landed on a small discreet kicker rather than a full heading — "LIVROS EM NÚMEROS", sitting inside the card itself rather than above it as a separate element.

**The visual: a card of four "bookmark ribbons" hanging from a lit horizontal rod**, echoing the lamp's own "light falls from above" motif from section 1. Built as a new `Pennant` sub-component in `ReadingLedger.tsx`, keeping the existing count-up-on-scroll behaviour by reusing `Odometer`'s pure `odometerFrames` helper directly (not turning `Odometer` itself into a variant — this shape has no reason to leak into the other three world pages, which all still use plain `Odometer`).

**A long chain of close reference-matching, each round a real, specific mismatch:**
1. **Ribbon shape.** First pass used a "flag" silhouette — sides angling in to a single point at the bottom-centre, pointing outward/down. Rui's own words were unambiguous once he spelled it out: a real bookmark's cut goes the other way — straight sides down to the two bottom corners, with a triangular notch cut *upward* into the shape from the bottom-centre. Fixed the `clip-path` polygon accordingly (`0 0, 100% 0, 100% 100%, 50% 82%, 0 100%` — corners reach full height, the midpoint pulls up to 82%).
2. **"It doesn't look lit."** The fill was a flat two-stop gradient (base colour → darker at the bottom) — no highlight, so it read as merely shaded, not illuminated. Added a third stop brightening toward white at the top before transitioning through the base colour and down to the dark bottom.
3. **Connector-line colour.** The thin lines hanging from the rod down to each ribbon were tinted to match their own ribbon's colour; Rui wanted them matching the *rod's* colour instead (a single warm amber, consistent regardless of which ribbon it feeds).
4. **Rod thickness.** A 1px line with a `box-shadow` glow read as "thin and ugly" against the reference's genuinely thick, soft bar. Rebuilt as two stacked layers — a wide `blur-md` gradient band underneath, a crisp near-white line on top — which is what an actual soft-glow bar needs; box-shadow blur alone doesn't reach that look.
5. **A folded-paper corner detail** — tried, shaded, resized, three rounds in a row, and none of it landed. Rui's final word: "está horrível. Reverte imediatamente. Remove simplesmente este triângulo, não estás a perceber o que eu quero." Removed it outright rather than attempt a fourth guess — some mockup flourishes aren't worth chasing past the point where feedback stops converging.

**Then a real, measured layout bug, not a matter of taste.** Once the visual was approved, Rui flagged the card's outer border overshooting both the intro text on the left and the lamp scene on the right. Root cause, found by comparing the two sections' actual JSX rather than guessing: `LampHero`'s own `<section>` has `p-6` inside the shared page container, but the new ledger's `<section>` had no matching padding — an easy ~24px-per-side miss. Added matching `px-6`, confirmed via a real bounding-box measurement (0px delta between the card's left edge and the heading's left edge) rather than eyeballing it. The right edge still didn't land right after that fix, though — Rui wanted it flush with the nightstand's edge specifically, not the container's full edge, and those aren't the same thing: the lamp scene box is centered (`mx-auto`) under its own `max-w-md` cap, so it doesn't reach the container's right edge at all, leaving a gap the full-width ledger card didn't have. Measured the actual target width via Playwright (`nightstand-right − heading-left`) at two different viewports (1440px and 1920px) and got the *identical* value both times (994.64px) — confirming the whole page container itself caps out at `max-w-6xl`, so above roughly 1200px viewport width the geometry is fixed regardless of how much wider the browser gets. Applied that as a literal `max-w-[1043px]` (994.64 content + the section's own 2×24px padding), reverified: ~0.4px off, imperceptible.

**One more real check, not assumed:** the pennant fill colours are fixed hex constants (`#FF8A3D`/`#3DE07B`/`#B69CFF`/`#FFB347`), not the theme-swapping `--book-*` tokens used elsewhere on the page. Computed actual WCAG contrast ratios (not eyeballed) of near-black ribbon numerals against both token variants: the light-theme token values, tuned as *text* colour on a light background, land around 2.6–3.5:1 as a solid fill — well under AA — while the dark theme's own vivid values give 8–11:1. Same reasoning already used for the LampHero nightstand's hardcoded wood colour; light mode for this card has still never actually been rendered and remains an open gap, same as section 1.

**Also removed:** the old clickable status pills (`CounterPills`, linking to `/publicacoes?categoria=livros&estado=...`) below the ledger — Rui said they no longer made sense next to the new card and asked for their removal. Flagged before removing that this drops the only filtered-navigation shortcut to those pages from `/livros`, not preserved anywhere else on the page; he confirmed removal anyway.

**Still not done, not merged:** same backlog as every entry in this thread — hit-area/keyboard-activation E2E tests, the full gate + light-mode visual sweep, independent review, docs close-out proper. Committed as a WIP checkpoint on `feat/livros-lamp-scene`. Next session: section 3, whatever Rui brings from his next Claude Design round.

## 2026-08-11 — LampHero section 1 truly done: reading progress replaces the rating, Rui's real book goes live

**The deferred follow-up from 2026-08-06** ("quero afinar uma questão quando aceno a luz do candeeiro") turned out to be about the star rating shown for the currently-reading book. Rui's reasoning, once he described it: a rating is something you give a book *after* finishing it — showing stars for a book still in progress doesn't make sense. What he wanted instead: current page, total pages, and a percentage.

**Implementation.** Added an optional `currentPage` field to the `bookMeta` Sanity schema (alongside the existing `pages`), projected it into `CURRENT_READS_QUERY` only — the wishlist/read-timeline queries don't need it. In `LampHero`, the rating line is now conditional: `spotlight.mode === 'reading'` swaps it for "Página X de Y · Z%" (only when both `currentPage` and `pages` are actually set — gracefully shows nothing if not, rather than a broken partial line); wishlist mode keeps the rating exactly as before, since an unstarted book has neither concept.

**A real (if small) bug along the way.** The progress line is an i18n template string with placeholders (`"Página {page} de {total} · {percent}%"`) that gets filled in per-book at render time — but `t('pageProgress')` rendered as the literal text "Livros.pageProgress" instead of the template. Root cause: next-intl's `t()` eagerly parses `{page}`/`{total}`/`{percent}` as ICU MessageFormat placeholders, and calling it without supplying those params doesn't throw — it silently falls back to returning the message *key* itself. Fixed by using `t.raw('pageProgress')` in `LivrosPage.tsx`, which returns the untouched string from the JSON without any ICU processing, exactly what's needed when the actual interpolation has to happen later, client-side, per book.

**Then two rounds of pure visual feedback**, both applied directly: the new progress line and the author line beneath the title were reading as visually identical (same size/color/weight) — pulled the progress line into the site's existing mono "HUD" stat font (`font-mono-hud`, already used for odometers/stat readouts elsewhere) with the accent tint, so it reads as a distinct data readout rather than body text; then bumped the author line itself from `text-sm` to `text-base` on request.

**The real content swap this was all leading up to.** "A Maldição" had only ever been marked `reading` as test data, put there back on 2026-08-05 specifically because the live app had zero real "currently reading" or "wishlist" books to render against while building the scene — it already had a `finishedDate` set, meaning its true status was `read`. Once the progress feature worked, Rui was ready to swap in his actual current book: reverted "A Maldição" back to `read`, then — given his title, author, current page (457), total pages (685), and an uploaded photo of the real cover — wrote a one-off Sanity script to upload the cover asset and create real `article` documents (PT: "A Verdade Sobre o Caso Harry Quebert"; EN: "The Truth About the Harry Quebert Affair", the book's actual published English title) with `bookMeta.status: 'reading'`. Left `body`/`excerpt` empty for now (optional fields) — Rui can add reading notes later in Studio if he wants to.

**Session closed with Rui calling it "perfeito"** — section 1 (the LampHero) is genuinely done now, no more open follow-ups. Next session: section 2 of `/livros` (the reading ledger).

**Still not done, not merged:** hit-area/keyboard-activation E2E tests, the full gate + light-mode visual sweep, independent review, docs close-out proper (still applies from the 2026-08-06 entry — none of this has been touched since). Committed as a WIP checkpoint on `feat/livros-lamp-scene`.

## 2026-08-06 — LampHero section 1 closed out: spine detail, a real toggle-bounce bug fixed, Rui's own copy applied

**Continuing the LampHero thread** (see the 2026-08-04/05 entries for the Claude Design collaboration and prior rounds). Today closed out section 1 of `/livros` — Rui called it done at the end of the session, modulo one deferred follow-up.

**Third spine + richer spine detail.** Rui asked for the cover+spines group centred further and a third, thinner spine to suggest another book. Measured the real available space first (the earlier coffee-cup exercise had already shown the margins were tight): plenty of clearance from the lamp's cord on the left, almost none from the table's own right edge, so shifting left actually helped both sides — moved from `right-[8%]` to, eventually, `right-[11%]` across two rounds, each verified by measuring bounding boxes and firing a real Playwright click at the pull-cord (not just eyeballing) to confirm the hit-area never gets covered. The spines themselves got more structural detail per Rui's request ("mais detalhe... para se perceber ainda mais que se tratam de livros"): embossed-looking hub-ridge lines (a light line then a dark line, mimicking a raised band under directional light) near the top and bottom, plus a second, thinner "author" band beneath the title band. A first pass at the ridges used a single flat semi-transparent line and was too subtle to read at this scale — the two-line emboss technique was the fix.

**A real bug: the heading bounced on every lamp toggle.** Rui caught this from two screenshots side by side (lit vs unlit) — the "Livros" heading visibly shifted vertical position depending on lamp state. Root cause: the section's grid used `items-center`, centring the left column (heading+intro) against the *whole* right column, which includes both the fixed-height scene AND a variable-height on/off details block below it (empty prompt line vs full title/author/stars/quote/tag/carousel). Every toggle changed that combined height, so the centring recalculated and the heading moved. Fixed by restructuring the grid into two explicit rows: the scene occupies row 1 (fixed height, from its own aspect ratio) and the variable details/prompt block moves to its own row 2 — the heading now centres against row 1 only, which never changes size regardless of lamp state. Verified with a real measurement script (bounding box delta), not just a visual glance: 0px difference between on/off.

**Then two more rounds refining exactly where in row 1 the heading sits, both from Rui's direct feedback.** First: `self-center` put the heading centred against the scene's *full* bounding box — but the scene has real empty headroom above the lamp shade (roughly 30% of its height, reserved for the ambient glow blur), so centring against the box read as "too high" relative to the actual lamp/nightstand graphic. Measured the visible cluster's true vertical centre (lamp-shade-top to nightstand-bottom) and switched to a fixed offset targeting that point instead. Second: the first attempt at the offset used `margin-top`, which visibly reopened a gap under the nightstand — margin counts toward row 1's own auto-height, so pushing the heading down with margin grew row 1 itself and dragged row 2 (the on/off prompt text) down with it, away from the nightstand's real bottom edge. Swapped to a `translate-y` transform instead, which doesn't affect layout sizing — row 1 stays exactly the scene's height, row 2 stays flush beneath it, and the heading still visually sits where the margin version put it.

**Rui's own copy went in — a first for this component.** Per spec decision 7, the placeholder narrative text was never meant to ship — today Rui wrote the real words himself (with a separate "Claude Design" conversation helping him brainstorm), and asked me to apply them directly rather than mocking them up: a four-paragraph intro on why he reads and what he looks for in a book, plus a shortened `lampPrompt` invitation line. This is genuinely his own material — I only helped him think through what to ask Claude Design for (drafted the brainstorming prompt he used) and applied his final text verbatim, splitting/merging paragraph breaks exactly where he asked. Applied as real Sanity content on `livrosPage-pt` (the `intro` Portable Text field and `lampPrompt` string), not a code change — EN (`/en/books`) intentionally still shows the old placeholder fallback, since translating his personal words isn't mine to invent.

**Coffee-cup prop: explored, measured, reverted.** Before the spine/centring work, Rui asked whether a small coffee-cup prop would fit beside the books. Built one (cup, handle, steam, briefly a saucer that got dropped for looking wrong), and — learning from an earlier positioning bug where the cup hung off the table edge because its offset didn't respect the nightstand's own inset — measured real clearances at tablet and desktop widths before showing it. Found the honest answer: with the books at their approved size, there's no width where the cup doesn't touch or overlap the rightmost spine. Reported this plainly with side-by-side screenshots rather than shipping something cramped; Rui's own call was to drop it ("se vires que não é possível, não avançamos").

**Session closed with:** "Foi um bom progresso hoje" — Rui's explicit sign-off on section 1's visual + copy. One thing deferred to next time: "quero afinar uma questão quando aceno a luz do candeeiro" (no further detail given — surface this first next session). Plan for next session: move on to section 2 of `/livros` (the reading ledger).

**Still not done, not merged:** hit-area/keyboard-activation E2E tests (plan Task 2), the full gate + 8-combination visual sweep including light mode (never actually rendered live yet — plan Task 3), independent review, docs close-out proper. Committed as a WIP checkpoint on `feat/livros-lamp-scene`.

## 2026-08-05 — LampHero bedside-lamp scene: live visual tuning round 1, plus a real Sanity crop bug found and fixed

**Continuing 2026-08-04's rebuild of `/livros`'s `LampHero`** (see that entry for the Claude Design collaboration history and the spec/plan). Today was the first live-tuning pass against a working build on localhost — the same round-after-round rhythm as the Dock scroll-behaviour thread: Rui gives one concrete correction (sometimes with a reference image), it gets root-caused and fixed, he re-reviews, repeat.

**Round 1 (3 issues, "corrige isto imediatamente").** Nightstand was too large and rendered in flat grey/black theme tokens instead of a real wood colour — Rui supplied a reference image; fixed by shrinking it (`h-[24%]`→`h-[15%]`) and switching to a literal warm-brown wood gradient (deliberately not token-driven — the reference was explicit about the exact colour, unlike the rest of the scene). Spines were "terríveis" and on the wrong side — moved from left to right of the cover.

**Round 2 (3 issues).** Spine-to-cover and spine-to-spine gaps needed to be zero ("encostadas"/"coladas") — removed the flex gap entirely. Nightstand still too wide — narrowed further. Lamp needed to be taller — increased stem height.

**Round 3 — spine redesign.** Spines read as "muito infantis e pouco profissionais, pouco slick" — Rui shared a reference image of more book-like spines. Redesigned `Spine` into a parameterized component: widened significantly, added a left-right shade gradient (simulating cylindrical curvature) + an inset shadow for depth, thinned and inset the label band, and swapped in richer, more saturated fill colours matching the reference.

**Round 4 — cover thickness.** Rui asked for the current-read cover itself to read as physically thick, not a flat poster. Added a striped "page-block edge" strip (`repeating-linear-gradient`, simulating page edges) on the side opposite the spine — matching how a real book's page block sits away from its spine.

**Round 5 — a real bug, not a taste correction.** Rui reported the cover appearing "meia cortada" (half cut off), with the title/author text clipped, and asked whether it was a Sanity image issue. It was: diagnosed via a direct Sanity image-URL generation script (not guessed) that this specific book's `coverImage.crop` (`bottom: 0.3517`) trims ~35% off the bottom of the source art, producing an accidental near-square (~1:1) region instead of the natural portrait ratio. That pre-cropped, wrong-aspect image was then forced into the sitewide-standard `aspect-[3/4]` cover frame (the same one `CoverWall`/`Wishlist`/`FavouritesShelf` already use) via `object-cover`, which crops further from the sides to fill the mismatched box — cutting into text running close to the cover's edges. This is a **pre-existing data issue**, not something the new component introduced; the same crop would misrender this cover anywhere else on the site too, though only `/livros`' new scene surfaced it so far. Fixed by resetting the stored `crop`/`hotspot` to the full image, **scoped to this one book only** per Rui's explicit instruction ("apenas para este livro em específico para já") — other books' crops are untouched. Verified fixed live in both lamp states via a fresh SSG build + Playwright screenshot comparison (title/author fully visible, no clipping).

**Process note:** the dev server (port 3013) got killed as part of cleaning up a temporary production-mode verification server (port 3100, needed because `/livros` is SSG and dev mode alone doesn't prove a fresh build picks up new Sanity content) and wasn't restarted automatically — Rui hit a connection error on refresh. Restarted `npm run dev`; worth remembering that a prod-verification detour needs its own explicit "back to dev server" step, not just a session-end shutdown.

**Not yet run this round:** the new hit-area/keyboard-activation tests (Task 2), the full multi-viewport/theme gate sweep (Task 3 — light mode specifically has never been visually checked yet), or an independent review pass. Committed as a WIP checkpoint on `feat/livros-lamp-scene`, not merged — Rui is still mid-review and said there are more things he wants improved before this is done.

## 2026-08-03 — Dock hero-scroll behaviour live-tuned round after round with Rui, merged

**A genuinely iterative live-tuning session, not a single fix.** Picked up from 2026-08-02's "ready for final review" checkpoint — Rui reviewed on localhost and immediately found real problems the automated gates hadn't caught, across several rounds, each investigated properly rather than patched to make the symptom go away.

**Round 1 — client-side navigation staleness.** Clicking a Dock link (e.g. Home → Livros) left the Dock rendering the *home page's* stale hero-mode geometry mid-content on the new page. Root cause: `useDockState`'s effect measured `#hero-sentinel` once, on mount — but the Dock lives in the shared locale layout and never unmounts across client-side route changes, so "mount" only ever happens once, on whichever page loads first. Fixed by adding `usePathname()` to the effect's dependency array, forcing a fresh remeasure on every route change. Also noticed and fixed a duplicate: `HERO_SENTINEL_ID` was independently declared as the same literal string in both `Hero.tsx` and `Dock.tsx` — extracted to a shared `src/components/Home/hero-sentinel.ts`.

**Round 2 — "the dock trembles."** This took several wrong turns before landing on the real cause, each turn genuinely tested and reported back to Rui rather than assumed: first suspected a shrink/scale feature's spring animation (built a whole progressive-shrink feature, added `duration:0` to fix a "chasing" spring artifact, increased the shrink amount twice at Rui's request) — Rui then clarified he'd been describing a *different* dock's trembling the whole time (the hero dock, not the bar), so all of that got fully reverted. Next tried freezing the hero Dock's position entirely (measure once, never re-track) — this genuinely stopped the trembling, but broke the "hug the Hero's content" guarantee: Rui caught the WorldGateway heading and cards scrolling straight through the now-static Dock. Reinstated live position tracking (mathematically collision-free — the Dock always sits `clearance` px below the sentinel's *current* position, so the gap to whatever comes next in the document never shrinks to zero as the whole page scrolls together) and this time found the *actual* trembling cause: `hidden` and the live position were reacting to raw scroll deltas, including the small non-monotonic values real trackpad/inertial scrolling produces. Fixed with `confirmScrollDir`/`SCROLL_DIR_THRESHOLD` (6px) hysteresis. Tried a CSS transition on `bottom` for an even smoother glide — Rui caught this immediately under fast scrolling ("a doca vai para cima do conteúdo"), because the transition's own lag let content outrun the Dock; reverted. Also replaced the sentinel `IntersectionObserver` with a synchronous scrollY comparison throughout (the observer's async callback could lag a fast scroll enough to matter), and mirrored the identical check in `BackToTop.tsx` so the back-to-top arrow hands off at the exact same scroll position as the Dock.

**Round 3 — the "pop"/collision at hand-off.** Rui described the hero Dock looking like it "collides" with the bar Dock falling from the top. Measured precisely: the hero Dock's own rendered box (~74px) is taller than its 32px clearance below the sentinel, so its *top* edge was scrolling off-screen — invisible, clipped by the viewport — for a real stretch of scroll while `data-variant` still read `'hero'`. The eventual hand-off then snapped it back into view as the smaller bar Dock for one frame before the hide animation caught up — a genuine, measurable pop, not just a subjective impression. Fixed with `HERO_DOCK_TOP_OVERSHOOT` (46px, a small margin over the measured 42px), subtracted from the hand-off threshold so it fires when the Dock's *own* top — not just the sentinel — would leave the viewport. Verified via frame-by-frame Playwright sampling around the transition: zero pop, zero pre-transition clipping.

**Independent review before merge caught two more real issues, not nitpicks.** A general-purpose subagent reviewing the "final" commit found: (1) `mode` itself wasn't gated behind the same `confirmScrollDir` hysteresis as `hidden`/`heroBottomOffset` — under sub-threshold scroll settling right at the hand-off boundary, the hero/bar variant switch could still flip back and forth undebounced, at the exact moment the pop had been reported; fixed by threading the debounced `lastY` into the mode computation instead of a live scrollY read. (2) The E2E test meant to lock in the overshoot fix asserted on the Dock's *bottom* edge (should have been the top — bottom stays positive well past the real bug window) with a hardcoded scroll range that stopped short of the actual boundary — it passed identically whether `HERO_DOCK_TOP_OVERSHOOT` was 46 or reverted to 0, i.e. it was never actually load-bearing. Fixed both, then deliberately reverted the constant to 0 to confirm the corrected test now fails (it does, at scrollY=540) before restoring the real fix.

**Every fix in this session was verified empirically against a real running browser** — Playwright scripts driving actual scroll/wheel events and reading live computed styles/bounding boxes, not just reasoning about the code or trusting a single "0 regressions" number without checking what it actually measured. Several of the wrong turns above were caught *because* of this discipline (e.g. the fast-scroll overlap check that initially looked clean turned out to need the CSS transition removed to stay clean; the reverted-constant sanity check on the "fixed" test caught that it wasn't actually testing anything).

**Gates: 241 unit + 98 E2E (fresh server, same 9 known pre-existing content-drift failures) + `tsc` + fresh build (`/[locale]` still SSG) green.** `graphify update .` skipped — CLI still not installed on this machine. Merged `feat/home-gateway-photo-rows` to `main` — this closes the entire home gateway rebuild thread opened 2026-07-31.

## 2026-08-02 — Dock content-hugging built, gated, and both real bugs it exposed run to ground — closes the home gateway rebuild thread

**Resumed exactly where 2026-08-01 paused.** Rui asked to see the `/dock-hug-preview` throwaway mockup once more before committing — recreated it identically, showed it, got explicit approval ("avança para construir a versão a sério") to build the real version, then deleted the mockup again (never committed, as before).

**Simpler than the mockup implied.** The mockup demonstrated the visual target by literally moving a fake dock into normal document flow, which made the real fix look like it needed DOM restructuring (the Dock renders once, at the shared locale-layout level, not reachable from inside Hero's own content tree without a portal). It doesn't: the Dock can stay exactly where it is, still `position: fixed`, and just compute a dynamic `bottom` offset from the Hero's own content height instead of a static `bottom-8`. Reused the `#hero-sentinel` + scroll/resize/observer plumbing `useDockState.ts` already had for hero-visibility — no new listeners. `Hero.tsx`'s interim `md:min-h-[92vh]` safety buffer (landed 2026-08-01) came out entirely once the Dock computed its own safe position.

**Two real bugs found during gating, both run to actual root cause rather than patched around.**

1. **Overlap at 600px viewport height.** The mandatory multi-viewport measurement sweep (600–1080px x 1280/1440px — this exact area has produced real bugs three times this session, so it never gets skipped) turned up a 9px Dock-into-content overlap at exactly 600px. Root cause: the clamp formula `max(clearance, raw)` (clearance=32px) was written to protect *tall*-content viewports (falling back to the familiar 32px spacing when content exceeds the viewport) but, at 600px, the natural gap was small-but-negative — and clamping *up* to 32 overshoots past zero into overlap, the opposite of what a floor should do. Fixed to `max(0, raw)`: the gap now shrinks toward zero on tight viewports instead of overshooting. Re-swept all 12 combinations — zero overlaps.

2. **A genuinely flaky E2E test, not a Dock regression.** `settings.spec.ts`'s scrolled-popover test (itself a 2026-08-01 fix for a real behavior change) started failing intermittently once the branch was gated under realistic worker contention. Traced it with a raw-Playwright reproduction script polling the Dock's live computed style under 4-way concurrent load rather than guessing: two `scrollTo()` calls fired back-to-back in the test can get coalesced by the browser into a single dispatched `scroll` event, so the app's `lastY`-closure direction tracking (a real, working piece of production logic) never observes the intermediate step — it resolves the lone event's direction against a stale `lastY` and can land on `'down'` permanently, with no further scroll event ever arriving to correct it. Confirmed this is a test-harness race, not a production bug: real users scroll continuously, generating many discrete events; only back-to-back *programmatic* scrollTo calls are fast enough to get coalesced. Fixed by separating the two scrollTo calls with an explicit wait for the intermediate hidden state (forces a real event round-trip), plus `page.emulateMedia({reducedMotion: 'reduce'})` so the test exercises the site's own already-shipped reduced-motion code path (a fixed 0.15s transition) instead of racing `DockBar`'s physics spring. Stress-tested 10/10 under the exact contention that reproduced the failure, twice.

**Full gate + independent review, both clean.** 239 unit + 94 E2E (fresh server; exactly the 9 known pre-existing content-drift failures, reconfirmed not assumed) + `tsc` + fresh build (`/[locale]` still SSG) + 6 visual screenshots (mobile/tablet/desktop x PT/EN). Independent review subagent over the full thread diff came back with one real (minor) finding — the spec doc still documented the pre-bugfix clamp formula after the fix landed — fixed immediately.

**Closes the whole `feat/home-gateway-photo-rows` thread.** Both pieces (photo-row gateway + Dock content-hugging) are now feature-complete on the branch. Not merged — same pattern as every branch this session: Rui reviews live first.

## 2026-08-01 — Home gateway rebuilt, then refined live across 4 rounds; paused mid-thread on the Dock repositioning piece

**Design-by-live-prototype, iterated properly this time.** Picked up the open thread from 2026-07-26 (what genuinely follows the Hero) by first checking whether the 4 already-shipped thematic worlds even needed more code — they didn't (all F7.2-F7.5 complete, only missing Rui's real content) — so the effort went entirely into the index's own "second beat" instead of chasing thematic-page work that wasn't actually pending.

**Three real variants, not three descriptions.** Built each one live in the browser on a throwaway scratch route (`/mosaic-preview`, never merged, deleted with its branch once done) rather than describing options in prose: (1) a full-bleed-photo "mosaic" version of the 4 world cards — Rui liked the visual but correctly flagged it as still redundant with the Dock (same categories, same colours, just bigger, no new information); (2) a standalone editorial "manifesto" — one big pull-quote, each world's key phrase tinted in its own accent within a single flowing sentence — visually striking but functionally inert, no navigation; (3) Rui's own synthesis: alternate the two, one row per world, photo one side + a personal accent-tinted phrase the other, flipping sides row to row. Iterated live from there — photos sized down, "Explora" kicker dropped, whole row made one click target (matching the existing `ArticleCard` stretched-link convention) — each change shown back to him in the browser before moving on, not just described.

**A real, if minor, licensing catch.** When Rui asked for "generic photos representing each world" for the placeholder state, flagged directly that sourcing third-party stock photography to embed in his site isn't something to do without knowing the licence — proposed an accent-glow fallback (reusing `ArticleHero`'s existing cover-less pattern) instead of a photo, which is also just... correct: these are meant to be *his* original photos eventually, so a placeholder that looks like a real (but fake) photo would have been more misleading than an honest "waiting for content" state.

**Content ownership settled explicitly, twice.** Rui doesn't have the 4 real phrases or the 4 real photos yet — walked through *how* he'd eventually deliver each: phrases, he'll just ask for a swap later (kept as clearly-flagged placeholder copy, same treatment as any other unfinished content on this site). Photos, he chose a **dedicated new Sanity field** over reusing each world's existing "featured highlight" — his own reasoning, and correct: these photos are specific to the homepage section and should never leak onto the thematic pages themselves, so sharing the data source would have been the wrong call despite being less code. He was upfront that he barely knows the Studio yet (showed a screenshot of just the Articles list) — walked him through exactly where the new fields would land before writing any schema, not after.

**Execution:** new locale-neutral `homeGateway` Sanity singleton (fixed-`documentId` pattern, not the per-locale list the other Page singletons use — genuinely a new pattern for this codebase, verified correct against the real, well-known Sanity idiom, not invented) → `WorldGateway.tsx` rewritten as an async server component fetching it → E2E test updated → gates run → independent review subagent pass, which came back clean (zero findings, a rarity worth noting rather than assuming every review always finds something). Verified the new Studio entry live in an authenticated browser session (a subagent's headless Playwright check had hit Sanity's login gate and couldn't get past it — did the check myself instead of accepting "blocked by auth" as good enough).

**Incidental find:** a dead duplicate `src/sanity/queries 2.ts` (stray editor-conflict artifact from the same post-iCloud-recovery baseline commit that swept in `check.mjs` weeks ago) — confirmed zero imports, deleted straight to `main` as a one-line cleanup before starting the feature branch.

**Rui reviewed it live — and kept finding real things to tighten, four rounds in a row, each fixed and verified before moving to the next:** (1) colour "Quatro"/"uma" orange in the heading, echoing "Lopes" in the Hero — an eye for the same kind of cross-page callback that's run through this whole session. (2) Caught that each row named its world twice (photo overlay + phrase kicker) — a redundancy I'd built in without noticing; one-line fix. (3) Asked, unprompted, whether the Dock/gateway world order matched the sequence his own Hero paragraph mentions them in. It didn't — and checking properly surfaced something worse: three different places in the codebase (`category.ts`, `dock-items.ts`, `WorldGateway`) each had their *own*, mutually-inconsistent opinion about world order, none of them right. Consolidated to one source of truth instead of just reordering the one list he was looking at.

**Then a real, previously-invisible bug.** Rui flagged the gap between the Hero and the gateway as too much dead space — a fair, correct read of what was on screen. The fix looked simple (drop `min-h-screen`) and immediately broke something the *previous* session had specifically fixed: the Dock's `fixed bottom-8` position tracks the *viewport*, not content, so a shorter Hero let the gateway's own heading creep into the same screen as the Dock and collide with it — verified this empirically at three realistic viewport sizes (900px, 1024px, 1920×1080) before trusting the fix was actually broken, not just eyeballing it. A flat pixel-padding bump doesn't solve it either — tested that too, and it still failed on taller screens, because the Dock's Y-position scales with viewport height while a fixed padding value can't follow it. Landed on a percentage-based `min-h-[92vh]` as a **safe interim measure**, verified across 8 viewport heights — real improvement, honestly modest.

**Rui asked directly whether he had enough of the session left to do the real fix or should stop.** I don't have visibility into his usage/quota, said so plainly, and instead gave him the thing I *could* assess honestly: the real fix (decoupling the Dock's hero-state position from the viewport, having it sit in normal document flow "hugging" the Hero's content instead) is a structural change to a shared, heavily-tested component that's already produced real bugs three separate times this session — not a small tweak, and not something to rush at 90% of a session. He agreed to stop, but first wanted to *see* the concept before committing to it for next time — same "show, don't just describe" instinct that shaped the whole session. Built one more live, throwaway prototype (a mock Dock pill in normal document flow right after Hero's content, `/dock-hug-preview`, never committed) to demonstrate it. He liked it, and asked two sharp, entirely reasonable questions before signing off: was the second dock visible in the screenshot (the real site Dock, in its normal top-bar mode on this hero-less scratch route) something to worry about — no, only one real Dock will ever exist; and was the missing hover-magnify animation on the mock icons a real regression — no, purely because the mockup used static, non-functional markup, the real build reuses the actual Dock components untouched.

**Left open, deliberately, mid-thread this time (not just "awaiting merge"):** the Dock content-hugging repositioning is the explicit next thing to build, before anything else, next session — full details of the constraint and the plan are in `docs/STATUS.md` so a cold session can resume without re-deriving any of this. Also still open: Rui's own real phrases + photos for the gateway, the deferred font/background-colour/hero-photo exploration, the Dock's first-paint delay, and the `superpowers`/`graphify` local-tooling reinstalls.

## 2026-07-26 — Hero copy/photo refresh + Dock world-colour/reliability fix (merged; two live-review follow-ups also shipped)

**Design closed across two sessions, then executed same-day.** Rui had been iterating the home hero + Dock with a separate "Claude Design" conversation. Talked through the open design questions with him directly rather than just applying mockups blindly: (1) confirmed the hero photo should go from full-bleed to a framed near-square card with a `<Spotlight>` accent halo, centred against the whole text block; (2) walked through his fear about the Dock's position on non-home pages — turned out to be a non-issue, the existing `useDockState` already puts it top-centred on every page except the home hero, locked by F7.1 E2E; (3) closed the Dock colour rules (hover-tint world icons, persistent tint on the active world, non-world icons always neutral); (4) he was explicit, after seeing a mockup where the dock floated over the photo, that he does **not** want overlap — it needs its own clear space.

**Real bug found live, not by reading code.** Ran the actual dev server and inspected the DOM instead of trusting the code+tests: the home hero's `data-variant` came out `"bar"` (top) even unscrolled, contradicting what I'd assumed from reading `DockBar.tsx`. Root cause: `#hero-sentinel` sits at the exact bottom of a `min-h-screen` section, and that section can render taller than the viewport (very plausible once the hero copy grew to 3 paragraphs), pushing the sentinel below the fold at `scrollY=0`. Fixed with a new pure `computeHeroVisible(scrollY, sentinelIntersecting)` — hero mode now also holds whenever `scrollY<=0`, regardless of the sentinel's own geometry.

**Tooling gap surfaced and worked around.** `AGENTS.md` mandates the `superpowers:subagent-driven-development` plugin for feature work — it's not installed on this machine (lost in the iCloud-recovery local-config wipe, since plugin installs are local state, not repo-tracked). Asked Rui how to proceed; agreed to continue with the same rigor (fresh `Agent` subagent per task + my own review pass) rather than pause to reinstall. Noted as backlog.

**Execution, task by task, each reviewed before moving on:** (1) the reliability fix; (2) hero copy + i18n (dropped the inline "premium links" per Rui's explicit call — the `WorldGateway` cards already cover that navigation — deleted `PremiumLink` + `.premium-link` as dead code); (3) photo framing + dock clearance; (4) Dock per-world icon colour, which also picked up a **pre-existing, unrelated mobile bug** found during visual verification — the vertical mobile Dock overlapped the hero's text column, confirmed via `git diff main...` to predate this branch, fixed by Rui's explicit go-ahead to fold it into the same task.

**A spec markdown file broke the build.** While illustrating the Dock-colour design in the spec, an example string `text-[var(--accent-{world})]` (meant as illustrative, not real code) got picked up by Tailwind v4's zero-config content scanner, which walks every non-ignored file including docs — broke dev/build/E2E with a 500 until a subagent root-caused it and excluded `docs/` from the scanner. Worth remembering before quoting Tailwind-shaped syntax in prose again.

**Whole-branch verification, not just per-task.** Fresh build + 238 unit + full E2E: 9 pre-existing failures (article/livros/publications specs) traced to live Sanity content drift — a seeded article slug the tests depend on no longer exists in the dataset — confirmed unrelated since this branch touches zero `src/sanity/`/seed files. An independent review subagent then caught two real, if narrow, issues I fixed directly: a pathname-matching helper that could false-positive on a hypothetical future route sharing a world's segment, and a dock-clearance value that (verified via real pixel measurements, not assumption) still let the dock overlap hero text on narrower/shorter desktop windows (e.g. a half-snapped 1280×600 window) — widened the clearance and trimmed vertical rhythm; a residual edge case at very narrow-and-short combinations was accepted rather than chased with a bigger restructuring.

**Left open, deliberately:** merge to `main`. All gates are green and it's visually verified, but this is Rui's personal homepage design — he sees it live and approves before it merges, not automatic just because checks pass. He did — merged.

**Live review surfaced two more real issues, fixed in a follow-up branch (`fix/dock-hover-size-and-scroll-exit`).** (1) The hover-magnify effect on Dock icons grew too large (76px max) — reduced to 62px. (2) Bigger one: Rui noticed the bottom dock "drags along" with him when scrolling past the hero, way past where the section visibly ends. Confirmed live: the sentinel's `IntersectionObserver` used the default root, so on a `min-h-screen` hero it doesn't stop intersecting until the user has scrolled almost one *entire* viewport height — meaning the earlier reliability fix (making hero mode trigger correctly at `scrollY=0`) had an unintended side-effect of making this *other*, adjacent problem newly consistent/visible (previously a different bug sometimes flipped to bar mode prematurely, accidentally masking this one). Fixed with a `rootMargin` shrinking the observed root to the bottom 15% of the viewport, so the hand-off to the top bar now happens after a short, deliberate scroll (~15% of a viewport height) instead of nearly a full screen.

**A third live-review finding, same day:** the old `ScrollAffordance` down-arrow (a leftover from the F2-era index, purely decorative, no click handler) now sat right above the new `WorldGateway` heading and read as dead, ugly UI. Rui doesn't yet know what he wants there long-term, but was clear the arrow itself has to go regardless. Deleted the component, its pure `scrollAffordanceState` logic + test, the dead `scrollHint` i18n key, and the one E2E assertion referencing it — clean removal, nothing else depended on any of it.

**Session close.** Confirmed live (DOM inspection, not code-reading) that the home page has exactly 2 real content sections — Hero + `WorldGateway` — matching Rui's own count; the mobile-only duplicate photo section doesn't count as a third. Landing page is now settled for Rui **except** fonts, background colour, and the hero photo itself, which he wants to keep exploring later (all trivial, token-level changes given the Nocturno system — no urgency, no restructuring implied). **Next session's real topic:** what should actually follow the Hero — `WorldGateway` isn't necessarily final, Rui wants to brainstorm that second section properly rather than have it assumed.

**A genuinely confusing red herring while verifying the scroll fix:** testing live via the interactive Chrome browser tool, the dock appeared stuck in "hero" mode no matter how far I scrolled — looked like the fix had failed, or worse, was completely broken. Traced it down: that tool's tab runs in the background from the OS's point of view, and Chrome throttles `IntersectionObserver` callbacks into near-total silence on backgrounded tabs — a raw test observer confirmed **zero** callback fires, not even the guaranteed initial one. Re-tested the exact same scroll sequence via a real Playwright script instead (which doesn't suffer this throttling) and the fix worked exactly as designed, transitioning between 100-150px of scroll. Worth remembering: don't trust a "nothing is happening" result from that tool for anything IntersectionObserver-driven without cross-checking via Playwright first.

## 2026-07-25 — GitHub offsite backup restored; landing-page copy in discussion

**Backup.** The post-recovery repo was local-only — no remote, never pushed — which is the exact single-disk exposure the iCloud loss punished. Created **`github.com/ruigomeslopes/voxlopes-v1` (PRIVATE)**, set `origin`, pushed `main` with upstream tracking. Confirmed in sync (`main...origin/main` 0/0). **Secrets check before pushing:** only `.env.example` is tracked; `.env.local` is gitignored and stayed local — no Sanity/Resend tokens left the machine. `gh` already authed as `ruigomeslopes`. From now on, push after commits so the offsite copy stays current.

**Confidence check.** Rui wanted to see the site alive again after the move. Booted `next dev` — **`Ready in ~1s`** (was ~76 s on iCloud), all 15 routes 200 (incl. `/studio`), **0 console errors** in real Chrome across every page, per-world accents correct from first paint (no FOUC), and `/publicacoes?categoria=livros` renders all 20 books (the stale-cache fix held through the move + a cold `.next`). Screenshots delivered.

**Claude-Design workflow.** Rui iterates design in a separate Claude conversation ("Claude Design"). It had been reading the *old* iCloud folder via a live connection that broke when we moved+deleted it; re-attaching `~/Developer/voxlopes-v1` synced it (verified by asking it to echo `ArticleCard.tsx`'s first 5 lines — matched disk). Established the durable pattern: for single-component design chats, paste the current file (I hand over the fresh copy on request); for a whole surface, re-attach the folder fresh at session start. Prepared a landing-page briefing + the two index screenshots for that conversation.

**Also.** Confirmed via Rui's account screenshots it's his own **Pro** plan (individual — rules out a shared team/org; a shared *login* on Diogo's phone remains the likely notifications cause, fixable by a password change). A design nit was raised on the book `ArticleCard` (variable gap between synopsis and date, caused by variable title height + `mt-auto` date) — diagnosed as correct behaviour, not a bug; Rui chose to keep titles un-truncated. No code changed for it.

**Landing-page hero copy (open).** Drafted 3 PT directions for the left-side hero text (name kicker + headline + 2 paragraphs). Not chosen, not applied. Next: on Rui's pick, write PT+EN and wire into `HomePage` i18n. Guardrail: don't reuse the `WorldGateway` heading.

## 2026-07-21 — F6 code items closed: focused review + converter hardening (post-recovery)

**Context.** Resumed after the iCloud move + reconstruction. STATUS.md said we were on `feat/f6-analytics-image-pipeline` pending `/code-review` + merge — **the branch no longer exists**. The recovery left three commits on a single branch, with `b05302d` ("baseline commit of full project tree") already containing every F6 code item. So there was no diff and no merge; the review was re-scoped to the two deliverables themselves.

**Housekeeping.** Renamed `master` → `main` (the whole protocol in AGENTS.md assumes `main`). Deleted `check.mjs`, the Sanity debug script the 2026-07-11 entry flagged as do-not-commit — the baseline sweep committed it anyway. Checked before deleting: it read the token from `process.env`/`.env.local`, so **no secret was ever committed**.

**Review (two parallel reviewers, one per deliverable).**

- **Vercel Analytics — clean, no changes.** Verified against the installed package rather than assumed: `@vercel/analytics@2` does export `./next` (and it is the right entry — only that build imports `next/navigation` and reports `framework: "next"`, so `computeRoute`'s `/[slug]` normalization survives; `/react` would lose it). `dist/next/index.mjs` starts with `"use client"` and wraps itself in `<Suspense fallback={null}>` with `useSearchParams` *below* that boundary, so rendering it from the async server layout neither needs a wrapper nor opts the route into dynamic rendering. Placement inside `NextIntlClientProvider` is irrelevant — it renders `null` and injects its script via `document.head.appendChild` in an effect. `src/proxy.ts:10` already excludes `_vercel`, so next-intl won't rewrite `/_vercel/insights/*`, and no CSP exists to block it. Two **operational** prerequisites (not code): Web Analytics must be enabled for the project in the Vercel dashboard, and the package deliberately doesn't track in development.
- **`scripts/heic-to-webp.mjs` — 1 Critical + 3 Important, all reproduced, all fixed.** Details in CHANGELOG. The Critical one is worth restating: `foo.heic` + `foo.heif` in the same folder both wrote `foo.webp`, the second silently destroying the first, while the script printed `2 converted` and exited 0 — exactly the "photo dump" case this tool exists for. Fixed by never overwriting an existing destination without `--force`.

**The interesting finding was a wrong comment, not a wrong line.** The header claimed sharp's `.rotate()` bakes in the EXIF orientation — the reason sideways iPhone photos come out upright. Empirically false: `heic-convert` builds the PNG from raw RGBA through pngjs and writes no EXIF, so `.rotate()` (no angle, no orientation metadata) is a documented no-op in this pipeline. Orientation is nonetheless correct because **libheif applies the HEIF `irot` transform at decode time** — verified with an asymmetric orientation-6 HEIC (left-half red / right-half blue, 400x200 → 200x400, red on top, blue below). The practical risk was a maintainer trusting a safety net that isn't there: a HEIC carrying orientation only in EXIF with no `irot` box would emerge unrotated. `.rotate()` stays (free, and does help such an input); the comment now tells the truth.

**Deliberately not fixed (backlog).** The loop is sequential at ~9 s/file on a 12 MP HEIC (measured: 4.9 s decode + 4.0 s encode, peak RSS 302 MB, PNG intermediate 10.3 MB) — 500 photos ≈ 75 minutes on one core. A bounded-concurrency map (4–8, capped because peak RSS multiplies) is the fix; not needed until Rui actually bulk-converts. Memory is *not* a problem: buffers are per-file and collectable, not accumulated.

**Gates:** `tsc` 0 errors, 229 unit tests, eslint clean on the script, `next build` green (SSG intact, `ƒ Proxy (Middleware)` active). Script re-smoke-tested across 8 invocations (happy path, collision, idempotent re-run, `--force`, flag-swallowing, fractional quality, extra positional, `--out` pointing at a file).

**F6 code is now closed.** What remains is Diogo's, and none of it is code: Vercel env vars, Sanity CORS origins, then Lighthouse against the live preview.

---

## 2026-07-11 — Fix: `/publicacoes` book grid stuck at 3 (stale sanityFetch cache)

**Reported:** `/publicacoes?categoria=livros&estado=read` showed only 3 books despite ~20 being authored in Studio.

**Diagnosis (not a query/data bug):** confirmed the dataset holds 20 `article`s with `category=="livros"`, `language=="pt"`, `bookMeta.status=="read"`, and `ARTICLES_LIST` has no `[0...N]` slice — the exact page query counts 20 against the CDN. The served page rendered only 3 `article-card`s. Root cause: **stale Next.js Data Cache**. `sanityFetch` (defineLive) had persisted the result from when only 3 read books existed (`.next/cache/fetch-cache`, 140 entries on disk); the `<SanityLive>` SSE stream only invalidates tags while the page is open, so the 17 books added off-page never busted the entry, and it survived server restarts on disk.

**Fix:** `useCdn: false` on the `defineLive` client only — `src/sanity/live.ts` now passes `client.withConfig({useCdn: false})`. sanityFetch needs the uncached API to revalidate reliably; the CDN otherwise serves stale results the live stream fails to invalidate. Cleared `.next/cache/fetch-cache` + restarted dev. **Scope corrected after `/code-review high`:** the first cut flipped `useCdn` on the *shared* `client.ts`, but that client also backs the direct `client.fetch` reads in the 4 `generateStaticParams` slug lists (build) + `sitemap.ts` (runtime) — which don't need freshness and lose CDN caching/rate-limit headroom (review's one PLAUSIBLE finding: potential 429 → build-fail under volume). Reverted `client.ts` to `useCdn: true`; scoped the override to the live client via `withConfig`.

**Verify:** direct GROQ against the dataset = 20; **drove the real Google Chrome via Playwright** (`chromium.launch({channel:'chrome'})` — no bundled Chromium in the ms-playwright cache, and the Claude-for-Chrome extension binds to claude.ai, not this CLI) → HTTP 200, 20 `article-card`s, 0 console errors, full-page screenshot confirms the grid. 229 unit + `tsc` + build green.

**Note:** left an untracked `check.mjs` (Sanity debug script with a read token) in the repo root — flagged to Rui, not deleted (don't commit it; it carries `SANITY_API_READ_TOKEN`).

---

## 2026-06-16 — F6 analytics + image pipeline (code items)

Merged F7.6b to `main` (Diogo confirmed the login-gated `/studio` click-through; `_reference/` vault churn + domain-deferral docs committed separately first). Then took the F6 code items after a scope check with Diogo: **Vercel Analytics** (over Plausible/none), **build the HEIC→WebP converter now**, **Vercel/Sanity deploy config handled by Diogo**.

- **Vercel Analytics:** `@vercel/analytics` + `<Analytics/>` in the `(site)/[locale]` layout `<body>`. Cookieless, zero-config, no-op outside production-on-Vercel.
- **HEIC→WebP converter** (`scripts/heic-to-webp.mjs`): file-or-directory input, EXIF auto-orient, `--out`/`--quality` flags, per-file try/catch (warn+skip, non-zero exit if any skipped).

**Problems:**
- **sharp can't decode HEIC.** First wrote the script as sharp-only (`.rotate().webp()`). Smoke-test against a real `sips`-made HEIC failed: `heif: Error while loading plugin: Support for this compression format has not been built in`. sharp's prebuilt libheif only decodes AVIF (av1), not HEVC-coded iPhone HEICs. Fix: added `heic-convert` (bundled libheif wasm) to decode HEIC→PNG lossless, then sharp orient+webp. Verified end-to-end (single file + a mixed good/broken batch → 1 converted, 1 skipped, exit 1).
- **No HEIC fixtures in repo.** Generated test HEICs on the fly with macOS `sips -s format heic` from a sharp-made PNG.

**Decisions:** Image-script "logic" is extension-swap + I/O glue (like the untested seed `.mjs` scripts) → no forced unit test; relied on real-HEIC smoke-tests instead. Skipped the E2E gate: the build already prerenders every SSG route (proves `<Analytics/>` doesn't crash any page) and Analytics renders nothing observable. Folded the code-review batch-resilience fix into the feat commit via soft-reset (interactive rebase is blocked in this env). One `feat` commit for both code items — they share one `package.json`/lock diff, so a per-feature split would need lock surgery.

**Deploy follow-ups (Diogo, not code):** Vercel env vars (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `SANITY_API_READ_TOKEN`, `NEXT_PUBLIC_SITE_URL`=Vercel domain); add the Vercel domain to Sanity CORS origins; then ping me to re-run Lighthouse perf on the live Vercel preview (last open F6 checkbox).

---

## 2026-06-16 — F7.6b Studio authoring ergonomics

**Done:** Cleared the F7.6b deferred backlog — Sanity Studio (`/studio`) editor DX. Subagent-driven (7 tasks, two-stage review each), atomic commits. **Studio-only — no GROQ/site/seed/runtime changes; stored data shapes unchanged.**
- **`imageWithAlt` helper** (`src/sanity/schema/imageWithAlt.ts`): centralizes the alt-required image field that was copy-pasted across 6 schemas + hardens it — `r.required().custom()` now rejects whitespace-only alt (a lone space previously passed `.required()`). Two variants: `imageWithAlt` (named single field) + `imageMemberWithAlt` (array member; `name` omitted → `_type` stays bare `image`).
- **Rich list previews** (`src/sanity/preview.ts`, pure builders, unit-tested): article subtitle `Livros · PT` (category label + i18n language) + cover media; stadium `Club · Country (year)` + photo; place `Country · status` + photo. Year read via ISO-prefix regex (timezone-safe, mirrors `groupByYear` convention).
- **Three custom input components** (`src/sanity/components/`, thin React shells over unit-tested pure logic): `StarRatingInput` (click-stars, `options.max` 5/10, click-to-clear; wired on book/game/place/stadium ratings), `MatchScoreInput` (inline `Home n–n Away · competition` editor + live label for `stadiumVisit.matchResult`), `StatusSwatchInput` (Nocturno colour-chip radio group; book/game/place/stadium status). All a11y-labelled (`role="group"`/`aria-pressed`/`aria-label`).
- **Two-group desk** (`src/sanity/structure.ts`): `Pages` (6 i18n singletons) / `Content` (article/stadiumVisit/visitedPlace), replacing the flat default root. All 9 document types remain reachable.

**Problems / decisions:**
- **`_type` regression caught + fixed mid-flight (Task 1):** the plan named the previously-anonymous article-body + gameMeta-screenshot array members (`bodyImage`/`screenshot`), which would have changed their serialized `_type` from `image` → breaking `PortableBody`'s `types.image` serializer and orphaning seeded data in Studio. Corrected: `imageMemberWithAlt` takes an optional `name`; those two members stay anonymous (`_type:'image'`); stadium/place photos keep their pre-existing `name:'photo'`. Plan doc updated.
- **`@sanity/ui` direct dep (user-approved):** the custom inputs need Studio UI primitives; `@sanity/ui ^3.2.0` (already transitive under `sanity`) was promoted to a direct dep. Plus a `declare module '@sanity/types'` augmentation for the custom `options.max`/`options.statusScope`.
- **Manual `/studio` click-through is Diogo's:** Sanity Studio is login-gated, so the interactive verification (stars/score/swatch editing, previews, blank-alt rejection) can't be automated — left to Diogo. Code-level gates stand in.

**Gates:** 229 unit + build (SSG, `/studio` route compiles, site output unchanged) + `tsc` green; per-task two-stage review (spec + quality) + whole-branch `/code-review high` = **0 correctness bugs**. Review's minor flags: fixed the `imageWithAlt` `name!` footgun (split option types); backlogged the rest as intentional/low-value (status values double-declared for typegen literal inference; `isoYear`/colour-token inlining documented-intentional).

**Backlog (F7.6b minor):** status `options.list` ↔ `SCOPES` drift (kept separate so `sanity-typegen` infers literal unions); `isoYear` duplicates `groupByYear`'s prefix extraction; Studio colour hex mirrors `globals.css` tokens (Studio can't read site CSS vars — a shared TS constants module would remove the drift). Spec/plan: `docs/superpowers/specs/2026-06-16-f7.6b-studio-ergonomics-design.md`, `docs/superpowers/plans/2026-06-16-f7.6b-studio-ergonomics.md`.

---

## 2026-06-16 — F7.7 Index + identity re-skin (Nocturno) — **F7.7 + F7 COMPLETE**

**Done:** Reskinned the last F2/F4-era surfaces — index (`/`) + identity pages (`/eu`, `/cv`) — to Nocturno. Subagent-driven (5 implementation tasks + gates), atomic commits. **No schema/GROQ/seed changes.**
- **Index hero depth:** `.grain` overlay + inset accent-glow frame on the desktop photo; 50/50 layout + inline premium links untouched.
- **World gateway (new):** `WorldGateway` renders 4 self-tinting world cards below the hero — each sets an inline `--card-accent` from its `--accent-{world}` token (the `ArticleCard` pattern; the index has no `data-theme`, so cards self-tint), `.surface-glass` + per-world hover glow, `Dock`-label title + new i18n blurb + arrow, whole card → localized world page. `font-mono-hud` section kicker.
- **`/eu`:** `<Spotlight>` portrait, `surface-2` hobby chips, `.glow-accent` CV CTA, HUD map kicker.
- **`/cv`:** HUD header kicker, `.glow-accent` download, `surface-2` skill chips, accent-glow timeline dots, HUD `CategoryBlock` titles.
- Index + identity stay on the brand accent (user-pickable); only the gateway cards carry world neon. i18n keys added pt/en.

**Problems:** none structural. The seed `aboutPage` has no `portrait` and `cv` has no `pdfFile`, so the Spotlight portrait + the DownloadButton are guarded out — the planned E2E for those was swapped to always-rendered assertions (CV CTA visible; CV HUD heading) and noted. Both code paths ship correctly and activate once Rui authors a portrait/PDF in Studio.

**Gates:** 193 unit + 99 E2E (fresh server, +3) + build (SSG) green; visually verified mobile/tablet/desktop (4-world gateway each in its neon, brand-accent chrome, HUD kickers, spotlight/glow). Whole-branch `/code-review` = **0 Critical/Important**.

**Decisions / cleanup:** review confirmed the EN gateway hrefs localize correctly (`/${segment}` matches `routing.pathnames` keys → next-intl maps `/futebol`→`/football`), i18n keys present in both locales, no a11y name-collision with the inline premium links. Cleanup applied: WorldGateway card label/arrow use the `text-[var(--card-accent)]` utility instead of repeated inline styles (dropped a dead `text-text`).

**Backlog (F7.7 minor):** extract a shared `<AccentCard>` (WorldGateway + ArticleCard duplicate the `--card-accent`/surface-glass card) and a `<Kicker>` (the `font-mono-hud` kicker is repeated in WorldGateway/AboutPage/CvPage); the `/eu` portrait column is empty until a portrait is seeded.

**F7 phase-close:** ran `graphify update .`; `/graphify --update` to regenerate the wiki/report. **F7 (Nocturno maximalist redesign) is complete** — every surface (4 worlds + article/publications + index + identity) reads as one Nocturno language.

---

## 2026-06-16 — F7.6 Article/CMS enrichment (reader-facing Nocturno) — **F7.6 COMPLETE**

**Done:** Brought the article reading experience + `/publicacoes` grid up to the world-page Nocturno standard. Subagent-driven (fresh implementer + spec/quality review per task, atomic commits), 10 implementation tasks + gates.
- **Per-world accent on articles:** `ArticlePage` wraps in `<WorldTheme theme={category}>` (reuses the F7.3 shared component — inline parse-time script, no FOUC, clears on SPA-leave). All 4 categories are worlds → no orphan/fallback case.
- **No schema/GROQ/seed changes** — `ARTICLE_BY_SLUG` already projected `bookMeta`/`gameMeta`/`footballMeta`/`travelMeta` whole + `"slug": slug.current`, so the rich meta had every field for free.
- **Hero reskin:** bleed cover (`21/9`/`16/9`) + gradient + `.grain` + glass title strip + accent-world badge; `.glow-accent` block fallback for cover-less articles.
- **Rich `ThemeMeta` card** (`.surface-glass` + accent-world border) per theme — `StarRating`/pills/quote (livros), platform chips/completion badge/hours + `GameScreenshots`→`<Lightbox>` (videojogos), club+subtype (futebol), country+status (viagens). New pure `screenshotsToCaptures` mapper (3 unit tests).
- **Portable Text** accent-world quote/links + Fraunces headings, wrapped in shared `<Prose>`. **`ArticleCard`** glass + per-category glow. **Filter chips** glass + active accent tint.
- Bilingual i18n keys added (`pages`/`genre`/`quote`/`hoursPlayed`/`completion`/`gameCompletion.*`/`lightbox.*`).

**Problems:** macOS case-insensitive FS collision — the planned `themeMeta.ts` collided with `ThemeMeta.tsx` (`TS1149`), broke the `ThemeMeta` import; renamed the mapper to `screenshotsToCaptures.ts` (matches the exported fn). No other surprises.

**Gates:** 193 unit + 96 E2E (fresh server, +4 article tests) + build (SSG) green; visually verified mobile/tablet/desktop (amber livros w/ cover, purple videojogos w/ screenshot strip + completion pills, glass cards/chips, active filter accent tint). Whole-branch `/code-review high` (3 correctness + 4 cleanup angles, 1-vote verify) = **0 Critical/Important**.

**Decisions / non-issues:** the one correctness candidate — `gameMeta.screenshots` lacks the `lqip` projection so the Lightbox blur-up placeholder never fires for game screenshots — is an **accepted tradeoff** of the no-GROQ-change scope (thumbnails + full lightbox images still render via `urlFor` on the asset ref; only the blur placeholder is absent). Cleanup applied: replaced inline `var(--accent-world,…)` styles with the `text-accent-world`/`border-accent-world` utilities (on-pattern with LampHero/BookTimeline) in PortableBody + ThemeMeta.

**Backlog (F7.6 minor, deferred):** `Pill` could fold into shared `CounterPills`/a `ui/Pill`; `GameScreenshots` duplicates the `CaptureLab`/`StadiumGallery`/`TravelGallery` gallery+lightbox pattern (extract a shared `ui/GalleryGrid`); `accentStyle(category)` helper for the repeated filter-chip inline style; cover-less article hero is a sparse empty `21/9` block (consider shrinking or inline title); `meta.accentVar` now a dead read in `ArticleHero`. **Studio authoring ergonomics (F7.6b)** explicitly out of scope: custom desk/previews/input components, editor-side required-alt validation.

---

## 2026-06-16 — F7.5 Viagens world (Nocturno travel map) — **F7.5 COMPLETE**

**Done (subagent-driven, fresh implementer + spec + quality review per task, atomic commits):**
- Rebuilt `/viagens` (`/en/travel`) from the lightest 3-section page into the 7-section blue travel world (`--accent-viagens` `#4FA8FF`). Mini-brainstorm decisions: **"Full enrich + interactive map→Spotlight + standard 7 sections"**.
- **Schema:** `visitedPlace` enriched (all additive/optional) — `photos[]` (image hotspot + required alt/optional caption, mirrors `stadiumVisit`), `rating` (1–5), `highlight` (bool), `blurb` (text), `visitedDate` (date), `continent` (enum). `VISITED_PLACES_QUERY` projects all (photos via `{..., "lqip": asset->metadata.lqip}`), sort `sortRank → visitedDate desc → year desc`. `/eu` + `/futebol` consume the same query + cast `as Place[]` → ignore the new fields, no regression.
- **Map signature:** `<WorldMap>` gained ONE additive optional `onSelect?(place)` prop (pin click + Enter/Space, role img→button + cursor only when present). `/eu` + `/futebol` pass nothing → identical behaviour. `MapHero` (now a client component) holds `selected` state (default = featured), derives pins via `placesToPins`, looks the rich place up by name, and swaps a `<Spotlight>` card (photo/blurb/country/year/rating); wishlist pins render text-only gracefully.
- **Helpers (pure, unit-tested):** `aggregatePlaceStats` (locais/países/continentes/wishlist, distinct-count, `filter(Boolean)` on continents), `pickFeatured` (highlighted visited → fallback top-rated, cap 6, excludes wishlist), `collectPlacePhotos` (visited photos → shared `Capture`: name→gameTitle, country→platform; skips photoless/wishlist), `placeDate` (`visitedDate ?? ${year}-01-01`), `placesToPins`.
- **Sections:** MapHero (interactive map ↔ Spotlight), O Diário (4 `<Odometer>` — **odometers only, no estado pills** since places aren't articles, the futebol call), Em Destaque (`<Carousel>` of featured), O Roteiro (timeline by year via generic `groupByYear`+`placeDate`, continent chip, blue `bg-accent-world` dot), Por Visitar (wishlist grid, dashed accent border), A Galeria (photos → `<Lightbox>`), Próximo Destino (pulsing CTA → `/publicacoes?categoria=viagens`). `<WorldTheme theme="viagens" />` added (was unused on the old page). Old writings row (`ArticleCardRow`/`CounterPills`) dropped — CTA covers the path.
- **i18n** (pt/en) Viagens namespace replaced; dead `countersTitle`/`writingsTitle`/`counters`/`status`/`emptyWritings`/`cta` keys dropped. **Seed** (`seed-viagens.mjs` + `places.json`): enriched 6 places (4 visited w/ rating/blurb/visitedDate/continent + placeholder photo content-hash deduped reusing `rui-stadium.webp`; 2 wishlist; Braga+Madrid highlighted). **E2E** `tests/viagens.spec.ts` rewritten (hero spotlight, pin-click swaps spotlight, 4 ledger odometers, featured carousel, timeline+wishlist, gallery lightbox lifecycle, CTA route, EN `/en/travel`, mobile).
- **Gates:** 189 unit + 92 E2E (fresh server, no cross-world regression) + build (SSG) green. Visually verified mobile/tablet/desktop — blue accent from first paint (no FOUC), ledger 4/3/1/2 counts up on scroll, all 7 sections render, pin-click swaps the spotlight. Final whole-branch review = merge-ready, 0 Critical/Important.

**Problems / decisions:**
- **Seed ownership collision (caught in plan self-review, fixed before execution):** `seed-identity.mjs` already seeded `visitedPlace` docs from the same `places.json` with `place-<id>` ids. The new `seed-viagens.mjs` reusing a different id scheme would have duplicated every place (12 pins). Fixed by making `seed-viagens.mjs` use the identical `place-<id>` scheme (overwrites in place) AND removing the places block from `seed-identity.mjs` — `seed-viagens.mjs` is now the sole owner of `visitedPlace` docs.
- **Plan test data bug (caught in T1 review):** the plan's `aggregatePlaceStats` test expected `paises: 2` for input PT/ES/JP (3 distinct countries). Implementation was correct; the test expectation was wrong → corrected to `paises: 3`.
- **Odometers read 0 in a non-scrolled fullPage screenshot** — IntersectionObserver (threshold 0.4) never fires when the page isn't scrolled; confirmed counting to 4/3/1/2 on the tablet capture where the ledger was in view. Not a bug.

**F7.5 review backlog — RESOLVED (parallel-agent follow-up, same day):** 3 read-only investigators (selection robustness / helper+timeline edges / adversarial diff hunt) confirmed which backlog items were real bugs. Fixed: (1) **`groupByYear` timezone year-rollback** (the strongest finding, surfaced by the adversarial hunt) — `new Date("2025-01-01").getFullYear()` returns 2024 in negative-offset TZ; switched to reading the ISO year prefix (`d.slice(0, 4)`), timezone-independent; new unit test green under `TZ=America/Los_Angeles` (was red). Benefits viagens (synthesised `YYYY-01-01`) + the latent Jan-1 case in futebol/livros. (2) **`MapHero` `byName`→`byCoord`** — keys pin selection on `lat,lng` so duplicate place names no longer collapse. (3) **Empty `<h3>` year heading** for undated items (WCAG empty-heading) — all three timelines now omit the heading when `year === 0`, keeping the items. Investigators confirmed the rest as non-issues (pickFeatured tie-break = V8 stable sort; `aggregatePlaceStats` empty-string continent unreachable via schema dropdown; `urlFor` on the projected photo shape carries the asset ref; `placeDate` truthiness guard catches `''`; role-swap/keys/hydration/i18n/routing/seed all sound; Live stale-selection is a transient display artefact, no crash — deferred). 190 unit + 92 E2E (fresh server) + build green. Commits `6248132`/`4ac9f0d`/`eb9dc76`.

## 2026-06-16 — F7.4 Livros world (Nocturno reading room) — **F7.4 COMPLETE**

**Done (subagent-driven, fresh implementer + spec + quality review per task, atomic commits):**
- Rebuilt `/livros` as the amber reading-room world. Mini-brainstorm decisions: "Full vision + new fields", all 5 new `bookMeta` fields, cover-wall Lightbox as the gallery section, 7-section lineup (lamp toggle kept — the Livros signature).
- **Per-status colour tokens (deferred from F7.1):** `--book-read`/`--book-reading`/`--book-wishlist` (orange/green/purple per PRD), dark+light, `@theme inline` mappings, WCAG ≥4.5:1 proven by `tokens.test` (reading/wishlist reuse the proven futebol/videojogos accent hexes). ADR-010 updated (additive, no new ADR).
- **Schema:** `bookMeta` + `pages`/`finishedDate`/`favourite`/`quote`/`genre`. GROQ: `CURRENT_READS`/`WISHLIST_SPOTLIGHT`/`READ_TIMELINE` projections extended; `READ_TIMELINE` ordered by `coalesce(finishedDate, publishedAt) desc`. No new queries — favourites/cover-wall/pages-sum derived in JS from `READ_TIMELINE` (all read books).
- **Helpers (pure, unit-tested):** `aggregateBookStats` (read/reading/wishlist/pagesRead, NaN-guarded), `pickFavourites` (flagged → fallback top-rated, cap 6), `collectCovers` (read covers → shared `Capture`: title→gameTitle, author→platform, quote→caption). `BookCard` gained the new fields.
- **Primitive extensions (backward-compatible):** optional `color` prop on `<Odometer>` (default world accent), optional per-item `tone` on `<CounterPills>`.
- **Sections:** LampHero reskin (Mesa de leitura — `<Spotlight>` halo, amber accent, current-read quote, lamp toggle preserved), ReadingLedger (O diário — 4 `<Odometer>` per-status tinted + clickable status `<CounterPills>` → `/publicacoes?categoria=livros&estado=…`), FavouritesShelf (A prateleira — `<Carousel>`), BookTimeline reskin (Diário de leitura — finishedDate grouping, genre chip, `--book-read` dot), Wishlist (Por ler — purple badges), CoverWall (A estante — covers → `<Lightbox>`), NextChapterCTA (Próximo capítulo — pulsing band). `<WorldTheme theme="livros" />`.
- **i18n** (pt/en) Livros namespace replaced; dead `mapTitle`/`countersTitle`/`cta` keys dropped. **Seed** (`seed-articles.mjs` + `livros.json`): +3 books (5 read / 2 reading / 2 wishlist, 2 favourites), all enriched; seeder now handles `finishedDaysAgo`→`finishedDate` + a placeholder cover (content-hash deduped, reuses `rui-stadium.webp`) referenced per book. **E2E** `tests/livros.spec.ts` rewritten (lamp toggle, 4 ledger odometers, status-counter route, favourites carousel keyboard, timeline+wishlist nav, cover-wall lightbox lifecycle, CTA route, EN, mobile).
- **Gates:** 179 unit + 90 E2E (fresh server) + build (SSG) green. Visually verified mobile/tablet/desktop — amber accent from first paint (no FOUC), ledger 5/2/2/2635 with correct per-status colours (orange/green/purple/amber), all 7 sections render. Final whole-branch review = merge-ready, 0 Critical/Important.

**Problems / decisions:**
- **Stale `.next` data cache in E2E (recurring, see F7.3):** after the T12 seed, the Playwright build (`npm run build`) reused Next's `.next/cache` fetch results → SSG'd `/livros` baked pre-seed data (3 read books, no covers), so the cover-wall section gated out and its E2E failed. Fixed by `rm -rf .next` before the gate build; no code change. The 9 livros specs + full suite then passed.
- **T3 test coverage:** the implementer's first pass replaced richer pre-existing `pickSpotlight`/`zeroFillStats` tests with the plan's thinner versions; caught in review and restored (superset), then hardened (`aggregateBookStats` NaN guard + spread, stronger favourites cap test).
- **Quote on the reading book is intentional:** `CURRENT_READS_QUERY` projects `quote` so the LampHero shows the current read's highlighted passage; `collectCovers` only pulls read books, so it never leaks into the cover wall.

**F7.4 review backlog (minor, deferred):** cover-wall Lightbox HUD renders the full `quote` (can wrap on narrow viewports — a `line-clamp`/truncation would match futebol's short photo captions); the cover-wall HUD has no `StarRating` (shared `Capture` carries no rating — minor spec deviation, accepted to avoid changing the shared primitive); seed `genre` strings are PT-only and render on the EN page too (intentional placeholder, like `author` — Rui fills real data in Studio).

## 2026-06-16 — F7.3 Futebol world (Nocturno groundhopping) — **F7.3 COMPLETE**

**Done (subagent-driven, fresh implementer + spec + quality review per task, atomic commits):**
- Rebuilt `/futebol` as the green-neon groundhopping world. Mini-brainstorm decisions: "Full vision + new fields", 7-section metaphor lineup (approved), fold in the shared FOUC fix.
- **Task 0 — shared FOUC fix:** `<WorldTheme>` → `src/components/ui/`. Server component renders an inline parse-time `<script>` setting `html[data-theme]` before first paint (SSG-safe; same pattern as the layout's accent script) + a `WorldThemeClient` ('use client') for set-on-mount/restore-on-unmount across SPA nav. Retrofitted videojogos (fixes its prod FOUC); deleted old file.
- **Schema:** `stadiumVisit` — `photo`→`photos[]` (required alt/optional caption), string `matchResult`→object (home/away/homeScore/awayScore/competition), + `capacity`/`attendance`/`rating`(1–5)/`highlight`. `STADIUM_VISITS_QUERY` projects all.
- **Helpers (pure, unit-tested):** `aggregateStadiumStats`, `pickPanteao`, `collectStadiumPhotos` (reuses the shared `Capture` type: stadium→gameTitle, club→platform), `formatMatch` (EN-dash score).
- **Sections:** GroundhopHero reskin (Noite de Jogo — `<Spotlight>` featured-stadium card + WorldMap), FootballScoreboard (O Marcador — 4 `<Odometer>`, supersedes old CounterPills), Panteao (`<Carousel>`), VisitTimeline reskin (O Calendário — structured score + attendance), WishlistTargets (Por Conquistar), StadiumGallery (A Bancada — `<Lightbox>`), WhistleCTA (Apita o árbitro — pulsing CTA → `/publicacoes?categoria=futebol`). `<WorldTheme theme="futebol" />`.
- **i18n** (pt/en) Futebol namespace replaced; dead `countersTitle`/`counters` keys dropped. **Seed** (`seed-futebol.mjs` + `stadium-visits.json`): structured scores, 3 highlighted stadiums, placeholder photos uploaded once (content-hash deduped) + referenced. **E2E** `tests/futebol.spec.ts` rewritten (hero featured, scoreboard, panteão, timeline+wishlist, gallery→lightbox, CTA, EN, mobile).
- **Gates:** 166 unit + 87 E2E (fresh server) + build (SSG) green. Visually verified mobile/tablet/desktop — green accent from first paint (no FOUC), scoreboard counts 4/2/4/15, all 7 sections render, carousel/lightbox interactive. Final whole-branch review = merge-ready, 0 Critical/Important.

**Problems / decisions:**
- **CounterPills dropped:** the 4 scoreboard odometers (estádios/países/jogos/golos) supersede the old non-clickable pills (futebol counters don't map to `/publicacoes` filters). Diverged from the approved lineup note; surfaced + accepted.
- **CDN cache lag in E2E:** the seed writes to Sanity, but the build's `useCdn:true` fetch raced the CDN → gallery section briefly empty (0 photos). Resolved by clean `.next` rebuild after propagation. No code change.
- **`_reference/` commit hygiene:** an implementer's `git add -A` swept pre-existing read-only `_reference/` working-tree changes into the FOUC commit; unbundled via `reset --soft` + restored-staged. Subsequent tasks instructed to `git add` specific files only.
- **Dead `countStats` re-export** in `futebol.ts` (orphaned once CounterPills removed) deleted in a `refactor:` commit.
- **User UX review (pre-merge):** repeated Rui placeholder photo + mobile map-first order both confirmed intentional/known (placeholder → Rui adds real stadium photos in Studio; map-first is inherited F5 behaviour). Left as-is.

## 2026-06-16 — F7.2 Videojogos world (Nocturno) — **F7.2 COMPLETE**

**Done (subagent-driven, fresh implementer + spec + quality review per task, atomic commits):**
- Rebuilt `/videojogos` as the PS5 dark/neon games world. Decision (mini-brainstorm): "Full vision + new schema" — all sections built, with new Sanity data.
- **Schema:** `gameMeta` gained `screenshots[]` (image + required `alt` + optional `caption`, hotspot), `completion` (enum none/completed/platinum), `hallOfFame` (bool), `hoursPlayed` (number). `GAMES_QUERY` projects all four (screenshots via `{..., "lqip": asset->metadata.lqip}`).
- **Helpers (pure, unit-tested):** `pickHallOfFame` (flagged → fallback top-rated finished, capped 6), `aggregateStats` (finished/platinums/hours/backlog), `collectCaptures` (flatten screenshots, null-guarded, alt→title fallback).
- **Reusable primitives → `src/components/ui/`** (deferred from F7.1, built just-in-time with real consumers): `<Spotlight>` (lit halo), `<Odometer>` (count-up on IntersectionObserver, pure `odometerFrames`), `<Carousel>` (scroll-snap + centered-item spotlight focus, keyboard nav), `<Lightbox>` (dialog + HUD + full focus trap reusing the ContactModal pattern). All reduced-motion gated; all use the ref-callback pattern (repo's `set-state-in-effect` rule).
- **Sections:** NowPlayingHero reskin (wrapped in `<Spotlight>`, world-accent border), `OdometerBand` (+ clickable `CounterPills`), `HallOfFame` (Carousel), `QuestLog` (backlog quest list), `TrophyCabinet` (completed+platinum grid, platinum badge — replaces deleted `FinishedMosaic`), `CaptureLab` (gallery → Lightbox), `PressToContinue` (arcade CTA band). `<WorldTheme>` client component sets `html[data-theme='videojogos']`.
- **i18n** (pt/en) extended; dead keys (`countersTitle`/`mosaicTitle`/`emptyMosaic`/`cta`/`emptyLab`) removed. **Seed** (`seed-articles.mjs` + `seed-data/videojogos.json`): 4th finished game (Hades II), completion/hallOfFame/hoursPlayed, + a placeholder screenshot uploaded once to Sanity assets (content-hash deduped) and referenced. **E2E** `tests/videojogos.spec.ts` rewritten (9 tests: sections, counters, carousel keyboard, lightbox open/nav/Escape, press-start route, EN, mobile).
- **Gates:** 156 unit + 84 E2E (fresh server) + build (SSG) green. Visually verified at mobile/tablet/desktop (purple neon accent, odometer 2→4 col, carousel focus mechanic, captures, PRESS START). Final whole-branch review = ready to merge, 0 correctness bugs.

**Problems / decisions:**
- **E2E stale-server trap:** Playwright `reuseExistingServer` reused a pre-seed `next start` even after `pkill` — `pkill` patterns miss the **port-bound** process. Fix: kill by port (`lsof -ti:3100 | xargs kill -9`) + clean `.next` rebuild. Reinforces the e2e-fresh-server protocol.
- **Odometer hydration:** lazy `useState(matchMedia)` caused a reduced-motion hydration mismatch (server 0 / client value). Fixed: init `0` always, jump to value post-mount in the ref callback.
- **Deferred (F7 backlog):** first-paint accent FOUC — `WorldTheme` sets `data-theme` in a client effect, so SSG HTML paints the orange default then flips to purple. Best fixed once for all worlds via a server-rendered `data-theme` (world-shell layout / pre-hydration script) in a later F7 task. CSS comment in `globals.css` already anticipates a layout-level mechanism.
- Spec/plan: `docs/superpowers/specs/2026-06-15-f7.2-videojogos-design.md`, `docs/superpowers/plans/2026-06-16-f7.2-videojogos.md`.

---

## 2026-06-15 — F7.1 cross-cutting (Task 7: Sanity LQIP blur placeholders) — **F7.1 COMPLETE**

**Done:**
- Added `asset->metadata.lqip` to all 8 cover-image GROQ projections in `src/sanity/queries.ts` (ARTICLE_BY_SLUG, ARTICLES_LIST, CURRENT_READS_QUERY, WISHLIST_SPOTLIGHT_QUERY, READ_TIMELINE_QUERY, FOOTBALL_ARTICLES_QUERY, GAMES_QUERY, TRAVEL_ARTICLES_QUERY). Each bare `coverImage,` became `coverImage{..., "lqip": asset->metadata.lqip}` — the spread preserves all existing fields.
- Wired `placeholder={lqip ? 'blur' : 'empty'}` + `blurDataURL={lqip ?? undefined}` to all 6 `next/image` consumers: ArticleCard, ArticleHero, BookTimeline, LampHero, NowPlayingHero, ArticleCardRow.
- Type handling: `ArticleCard` and `ArticleHero` had `{alt?: string}` cover types — extended to `{alt?: string; lqip?: string}`. The other 4 files use `any` (project convention) — no change needed.
- The null-guard (`lqip ? 'blur' : 'empty'`) makes it safe when assets have no LQIP metadata (e.g. seeded covers without metadata generated).
- Build: 0 TS errors, 53/53 pages generated. Unit: 139/139. E2E: 82/82 (fresh server). Commit: `1d76fee`.

**Problems / decisions:**
- No new dependency (Sanity provides the LQIP base64 string per asset natively via `asset->metadata.lqip`).
- F7.1 is now complete. Next: merge `feat/f7.1-cross-cutting` to `main`, then start F7.2 Videojogos.

---

## 2026-06-15 — F7.0 Nocturno design system

**Done:**
- Gap analysis identified F5 thematic pages as an intentionally-minimal template missing the PRD's immersive vision (5 distinct domains each need their own visual language, not palette variations). Owner decision: full-site maximalist redesign, "Nocturno" language (dark-first, orange brand + per-world neon, Fraunces+Inter+Space Grotesk). F7.0 ships the **token-only global reskin** — zero component churn; worlds rebuilt in F7.1+.
- **globals.css rewritten:** token names preserved (backward-compatible), values swapped (dark-first tokens), new tokens surface-2/text-faint/ok/accent-lt/accent-world/games-2, glass/glow/neon/grain utilities added.
- **Space Grotesk HUD font** added (for UI labels/caps).
- **ADRs 009 + 010:** retire the Terrosa lock (ADR 005), introduce Nocturno language spec.
- **tokens.test** rewritten green (covers new token values, light/dark contrast).
- **AGENTS.md + memory updated** (session protocol, no impact to dev flow).
- 136 unit tests + build green.

**Next:** F7.1 — shared primitives (Carousel/Spotlight/Lightbox/Footer/themed BackToTop/dock centered-top), clickable category tags, per-status colours, image pipeline. Then F7.2 Videojogos (neon arcade).

---

## 2026-06-14 — F5 `/viagens` travel page (F5 fourth task) — **F5 COMPLETE**

**Done:**
- Mini-brainstorm with visual companion (data-model question in terminal, then a hero-layout mockup) → spec → plan → subagent-driven execution. Merged-clean on `feat/f5-viagens`.
- **Decision — map = ALL visited places, separate from articles:** Diogo was explicit that the travel map should show every place Rui has visited, NOT be tied to the articles ("são coisas diferentes"). So the map reuses the existing `visitedPlace` data + `<WorldMap>` + `VISITED_PLACES_QUERY` (all from `/eu`). Rejected extending `travelMeta` with coords / a new `trip` doc type. Travel articles (`travelMeta`) are a separate editorial layer below. Hero = full-width map (it shows everything → breathes at full width, vs `/futebol`'s 50/50 split).
- **Lightest thematic page:** NO new content type (where `/futebol` added `stadiumVisit`, here `visitedPlace` already exists). Only new schema = `viagensPage` singleton. Counters JS-derived from places.
- 112 unit + 7 viagens E2E + build (SSG) green. `/code-review` = 0 correctness bugs.

**Problems / decisions:**
- Map intentionally overlaps `/eu`'s (same `visitedPlace` data) — accepted: `/eu` is identity context, `/viagens` is the travel home where the map is the hero + the travel writing.
- Trimmed unused `excerpt` from `TRAVEL_ARTICLES_QUERY` (the cards show country+status, not excerpt) — same over-fetch cleanup as `/futebol`.
- Surfaced (not fixed): `prose-sm` is an inert Tailwind class in every thematic-page hero (should be `prose prose-sm`) — narrative renders unstyled site-wide; logged for F6 polish.

**F5 retrospective (4 pages):** `/livros` (lamp + status timeline), `/futebol` (groundhopping map + `stadiumVisit`), `/videojogos` (B-Terrosa now-playing + cover mosaic), `/viagens` (all-places map). Pattern held: theme `*Page` singleton + GROQ + RSC landing + JS-derived counters, reusing `<WorldMap>` where a map fit. N=4 makes several shared shapes real (counter component, map-hero/writings shell, `countStats`, seed boilerplate, `<StarRating>`) — all logged as F6 deferred cleanups in STATUS. End-of-phase `graphify update` run per AGENTS.md.

**Next:** merge `feat/f5-viagens` → main, then **F6 — polish + production** (SEO, a11y audit, image pipeline, Lighthouse ≥ 95, analytics, domain + prod env).

---

## 2026-06-14 — F5 `/videojogos` games page (F5 third task)

**Done:**
- Mini-brainstorm with visual companion (3 concept mockups, then a neon-vs-Terrosa comparison) → spec → plan → subagent-driven execution. Merged-clean on `feat/f5-videojogos`.
- **Decision — "B-Terrosa":** Diogo loved concept B (arcade / now-playing + cover-art mosaic) but flagged that neon/CRT would clash with the locked design system. Kept B's **structure** (spotlight + mosaic), dropped the neon — rendered in Terrosa palette + Fraunces + accent glow (reusing the `/livros` lit-lamp treatment). The "visual games" feel comes from box-art, not colour. Rejected C (platform shelves — `platforms` is an array, a game would appear on multiple shelves).
- **No new content type:** the existing `gameMeta` (`status` playing/finished/backlog, `rating` 0–10, `platforms[]`) drives everything. **Single `GAMES_QUERY`** fetched once; counters/spotlight/mosaic derived in JS (`splitByStatus`/`countStats`/`pickSpotlight`) — cleaner than `/livros`' 4 queries, and counters here DO map to real `/publicacoes?estado=` filters (unlike `/futebol`'s stadium counters). Only new schema = `videojogosPage` singleton.
- 109 unit + 7 videojogos E2E + build (SSG) green.

**Problems / decisions:**
- **`/code-review` caught a real bug E2E missed:** the rating guard `rating !== undefined` lets GROQ `null` through (Sanity returns missing optional fields as JSON `null`, not omitted), so an unrated game would render the literal "★ null/10". All 3 seeded games have ratings → E2E was blind to it. Fixed in both `NowPlayingHero` and `FinishedMosaic` with `typeof rating === 'number'` (admits a valid 0, rejects null/undefined) — matching the null-safe truthiness guards already shipped in `/livros`.
- Rating scale differs from books (0–10 vs 0–5) → rendered as numeric `★ N/10`, not a 5-star glyph row.

**Deferred (quality, recorded in STATUS):** N=3 now makes shared shapes real — a generic status-counter component (`BookCounters`/`GameCounters` duplicate the tone palette + structure), a shared `pickSpotlight`, shared seed boilerplate. Not done here to keep the task focused.

**Next:** merge `feat/f5-videojogos` → main, then the last F5 page `/viagens` (interactive map, `travelMeta`; mini-brainstorm first).

---

## 2026-06-14 — F5 `/futebol` groundhopping page (F5 second task)

**Done:**
- Mini-brainstorm with visual companion (3 spine mockups + 2 hero mockups) → spec → plan → subagent-driven execution (implementer per task group + spec/quality review). Merged-clean on `feat/f5-futebol`.
- **Decision — spine C (hybrid):** groundhopping map **and** an editorial layer, hero split 50/50 (narrative | map). Rejected B (editorial-only, no map → loses identity) and pure-A (map-only, articles hidden).
- **Data model:** new `stadiumVisit` locale-neutral doc type (mirrors `visitedPlace`) drives map + counters + timeline; `futebolPage` per-locale singleton (mirrors `livrosPage`) for narrative/tagline. Football articles use the existing `footballMeta` unchanged.
- **Reuse over abstraction:** `<WorldMap>` reused as-is — `visitsToPlaces` sets `name = "Stadium · Club"` so the existing hover label carries the club with **zero change to the shared component** (`/eu` unaffected). Counters derived in JS (`countStats`) — no stats query, deliberately avoiding the `BOOK_STATS_QUERY`/`zeroFillStats` shape that `/livros` marked for cleanup.
- **`groupByYear` generalized:** new generic `src/lib/groupByYear.ts` (`<T>(items, getDate)` → `{year, items}`) for the visit timeline. The `/livros` copy stays as-is (stable + tested); folding it into the generic remains a deferred cleanup.
- 102 unit + 6 futebol E2E + build (SSG) green.

**Problems / decisions:**
- `/code-review high` (7-finder fan-out) found **0 correctness bugs**. Two finders mid-chased non-bugs (resolved: `city` IS in `STADIUM_VISITS_QUERY`; counter `0` renders fine; `new Date(date-only).getFullYear()` is a latent TZ off-by-one but SSG builds on UTC and seed dates avoid Jan-1 boundaries — shared with the `/livros` pattern, not a regression).
- Applied the one actionable cleanup: trimmed unused `publishedAt`/`subtype`/`club` from `FOOTBALL_ARTICLES_QUERY` (over-fetch; `WritingCard` never read them).
- Seed runs against the production dataset: 7 `stadiumVisit` (4 visited across PT+ES → 2 countries, 3 wishlist) + 2 `futebolPage`. SSG bakes counts at build (same staleness caveat as `/livros`/`/eu`).

**Deferred (quality, recorded in STATUS):** fold `/livros` `groupByYear` into the generic; extract a shared counter-tone palette (`BookCounters`/`StadiumCounters` duplicate the hex triplet); share seed boilerplate across `seed-livros`/`seed-futebol`; optional `Place.subtitle` if the map ever renders club separately.

**Next:** merge `feat/f5-futebol` → main, then F5 `/videojogos` (mini-brainstorm first).

---

## 2026-06-14 — F4 identity pages (/eu, /cv) — F4 complete

**Done:**
- Brainstorm (visual companion) → spec → plan → subagent-driven execution (fresh implementer + spec + code-quality reviewer per task). 6 tasks; merged-clean on `feat/f4-identity`.
- **Schemas:** `cv` + `aboutPage` per-locale singletons (i18n plugin), `visitedPlace` locale-neutral. `cv` has NO contact fields (privacy by construction). `seed-identity.mjs` seeds bilingual placeholder data (2 cv + 2 about + 6 places).
- **`/cv`:** hybrid layout — timeline (Experience/Education, open-ended dates → "Present") + collapsible `<details>` blocks (Skills/Languages/Certificates/Awards/Volunteering). PDF CTA → `cv.pdfFile` asset (`text-on-accent` token + standard focus ring). Privacy E2E scans the page for email/phone.
- **`/eu`:** inverted 50/50 (portrait left / narrative right; stacks mobile), Portable Text bio + hobby chips + CV CTA. `<WorldMap>` = d3-geo + topojson + world-atlas; pure `projection.ts` shared by paths + pins; visited (solid) / wishlist (dashed) pins, hover labels, per-pin `<title>` for SR. Reusable for `/futebol` (F5).
- 83 unit + 42 E2E + build green. ADR 007.

**Problems / decisions:**
- **`react-simple-maps` rejected** after verifying compat: v3 last published 2023-07, peer-caps at React 18; project is React 19. Used the maintained `d3-geo`/`topojson-client` primitives directly — better long-term + reusable.
- **Real GROQ bug caught by subagent-driven review at the first consumer:** the Task-3 "robust ordering" fix `order(status == "visited" desc, …)` is INVALID GROQ ("unexpected postfix operator desc") — only surfaced when `/eu` first ran the query (build failed). Fixed with a `select()` sort-rank in an outer projection (clean `Place` result shape).
- **Plan code bugs the reviewers fixed:** macOS case-collision `Timeline.tsx`/`timeline.ts` → renamed `CvTimeline.tsx`; dead `md:open` Tailwind class removed (mobile-accordion downgraded to collapsible-everywhere, YAGNI); `<img>` → `next/image` per the locked codebase convention; design-system token + a11y heading-outline fixes on the CV button/blocks.
- Messages live at `src/i18n/messages/` (not a top-level `messages/`).
- Seed has no portrait/PDF yet → `/eu` left column + `/cv` download render empty/absent by design; Rui uploads real CV/bio/portrait/PDF + places in Studio.

**Next:** merge `feat/f4-identity` → main, then F5 (thematic pages; install `ui-ux-pro-max` reference at phase start).

---

## 2026-06-14 — F3c SSG article pages (F3 complete)

**Done:**
- **SSG package** (best practice for a content site, composed with the Live API): article pages are statically pre-rendered while `sanityFetch`/`<SanityLive>` keep them live; new articles render on demand. Closes F3.
- **Accent revert (unblocks SSG):** last session accent persistence had moved to a server cookie read in the layout (`cookies()`), which forced every page dynamic — defeating SSG. Reverted to localStorage + an inline pre-hydration `<head>` script (no flash). The layout now has no dynamic functions → the index is `●` SSG again.
- **Token-gated `generateStaticParams` + `dynamicParams = true`** on all 4 article routes: `if (!process.env.SANITY_API_READ_TOKEN) return []` (CI builds dynamic, green) else `client.fetch(ARTICLE_SLUGS, …)` (tokenless public read) pre-renders the published slugs. Verified both parities (no token → `●` shell + on-demand; token → 24 paths pre-rendered).
- Article-page Playwright E2E (PT/EN/404/mobile). Full gate green (73 unit + 34 E2E + build).

**Problems / decisions:**
- Why the token gate: with the token, `generateStaticParams` returns slugs → Next pre-renders pages whose runtime `sanityFetch` needs the token (present in that build env). Without it, returning `[]` avoids pre-rendering pages that would fail the tokenless CI build. Clean CI/Vercel parity.
- The benign next-themes inline-script React-19 dev warning stays suppressed in `ThemeProvider`; the accent script is the same harmless pattern.
- Webhooks stay out of scope — the Live API covers revalidation.

**Next:** F4 — identity pages (`/eu` world map, `/cv` timeline + PDF), PT + EN.

---

## 2026-06-14 — F3b publications grid

**Done:**
- Brainstorm + spec + 9-task plan, subagent-driven. `/publicacoes` grid with **server-side** filtering: `searchParams` → pure `parseFilters` (unit-tested) → `ARTICLES_LIST` GROQ (bound params: locale + optional category + optional per-theme status). `ThemeFilterBar` (Geral + 4) and `SubFilterChips` are next-intl `Link`s that set `?categoria=&estado=`; the grid streams in `<Suspense>` keyed per filter. `ArticleCard` (cover, theme badge, title, excerpt clamp, localized date, book star rating). Sub-filter values reuse the F3a `status`/`subtype` enums + `Article.*` i18n labels.
- Decided server-side over client/hybrid: SEO (each filter = a crawlable URL), scale (GROQ filters/slices server-side, no full-corpus download), single source of truth (URL→params→query), native Live-API/RSC fit. Per-click nav cost mitigated by link prefetch + Suspense skeleton.

**Problems / decisions:**
- Review caught a `RangeError` risk in the book star rating (out-of-range `rating` → negative `repeat`); clamped to 0–5. Strengthened the sub-filter E2E with `toHaveCount`. Empty-state E2E skipped — not triggerable with the current seed (every valid category+status combo has ≥1 doc); the branch is trivial.
- No pagination/text-search yet (YAGNI; query is ordered + ready for a future `slice`).

**Next:** F3c — article/grid E2E is largely here; remaining F3c is SSG of article slugs (now that seed content exists) + the article-page E2E. Then F3 done.

---

## 2026-06-13 — F3a content model + article template

**Done:**
- Brainstorm + spec + 12-task plan. F3 decomposed into F3a (content model + article template), F3b (publications grid), F3c (seed + article/grid E2E). Subagent-driven.
- Hybrid model: one `article` document type (shared fields + Portable Text body) + 4 per-theme metadata **object** schemas (footballMeta/bookMeta/gameMeta/travelMeta), conditional by `category`. Doc-level i18n via `@sanity/document-internationalization` (pt/en). Live Content API (`client.ts` + `live.ts` `defineLive`, `<SanityLive/>` in layout). Localized dynamic pathnames `/{tema}/[slug]`↔`/{theme}/[slug]` (4 thin route files → shared `ArticlePage`). Template: hero (cover via `@sanity/image-url`, Fraunces title, theme-accent badge — local tint only, no global `data-accent`), centered Portable Text body, per-theme `ThemeMeta` block, localized back link. `category.ts` pure + unit-tested.

**Problems / decisions:**
- ADR 002 chose the Live Content API; the current `defineLive` requires a read token → new env var `SANITY_API_READ_TOKEN` (server-only, Viewer). Build stays tokenless (dynamic routes, no build-time fetch); runtime needs it.
- `@sanity/image-url` v2 exports `SanityImageSource` from the root (not `/lib/types/types`).
- **SSG deferred to F3c:** the spec called for `generateStaticParams` over published articles, but that needs a build-time fetch (token + seeded content) which only exists at F3c. Articles render dynamically for now; SSG lands with the seed. Documented here rather than silently dropped.
- Adding dynamic localized pathnames tightened next-intl's `router.replace` typing → a safe cast in `LanguageToggle`.
- Review fixes: removed an `as never` that broke the EN back-link URL; guarded `ThemeMeta` against an empty box; deduped a double `sanityFetch` via `cache()`; dropped a dead helper.
- **Regression caught:** the F2 one-screen index had silently broken the dock/settings scroll + smoke E2E (the prior gate passed against a stale reused Playwright server). Fixed the tests (body spacer for scroll room; assert current hero content) and added an AGENTS rule to run the E2E gate against a fresh server.

**Verification (Task 11) + debug session:** seeded 12 bilingual articles (24 docs, 3/category, all status/subtype values) via a write-token mutation script (`scripts/seed-articles.mjs` + `scripts/seed-data/*.json`, content generated by parallel agents) — brings F3c's seed forward. Verified the article page in a real browser (Chrome MCP): hero, theme badge, localized date, per-theme metadata, Portable Text all render. Fixes found while verifying:
- **Locale detection broke article deep links:** with detection on, an EN-cookie browser hitting a PT article URL was redirected to the EN path with the PT slug → 404. Set `localeDetection: false` (URLs explicit; locale via the Settings toggle).
- **Accent persistence → cookie:** moved off the inline pre-hydration script to a cookie the server reads (`data-accent` set in the layout) — no flash, no inline script. Cost: `/[locale]` is now dynamically rendered (acceptable — content is already dynamic via Live API; revisit for SSG/ISR in F6).
- **Benign next-themes warning:** React 19 dev flags next-themes' inline theme `<script>` ("Encountered a script tag…"); next-themes 0.4.6 is unmaintained with no fix (next-themes#387). Suppressed that one dev-only message in the `ThemeProvider` wrapper. Prod unaffected.
- **`suppressHydrationWarning` on `<body>`** for browser-extension mutations (ColorZilla `cz-shortcut-listen`).
- `@sanity/image-url` v2: named `createImageUrlBuilder` (default export deprecated).

**Next:** merge F3a → F3b (publications grid). F3c now only needs the article/grid E2E + SSG (seed content already in the dataset).

---

## 2026-06-13 — F2 Index page (F2 complete)

**Done:**
- Brainstorm + spec (`docs/superpowers/specs/2026-06-13-index-page-design.md`) + 10-task plan. Migrated the demo hero to React: `Hero` (server, 50/50 split + `t.rich` headline/narrative), `HeroPhoto` (`next/image`), `ScrollAffordance` (client), pure `scroll-affordance.ts` (unit-tested). Replaced the TEMP placeholder; rewrote the `HomePage` i18n (dropped title/intro/tokensLink). Subagent-driven (now the default).
- Decisions honored: Fraunces (not the demo's Libre Caslon); 5 premium links routed through next-intl to the thematic pages; scope = hero + mobile photo section only (publications feed is F3).

**Problems / decisions:**
- Real photo existed (`_reference/imagens/IMG_4068.HEIC`) but HEIC is unrenderable + EXIF-rotated. Converted one-off with `magick -auto-orient -resize 1600 -quality 82` → `public/rui-stadium.webp` (1200×1600, 216 KB). Full HEIC→WebP pipeline stays F6.
- `t.rich` tag callbacks are `(chunks) => ReactNode`, not components with a `children` prop — an implementer passed a `({children}) => …` component and tripped TS2322; fixed to the inline-chunks form.
- Scroll affordance gated on actual scrollability (`docH - viewportH <= 32 → none`), so the desktop one-screen hero shows no misleading down-arrow; it lights up when F3 adds content below. Listeners via a React 19 ref-callback returning cleanup (avoids `useEffect` per the lint rule).
- Review nits fixed: decorative down-arrow → `aria-hidden`; added an EN-locale E2E (`/en` → `books` → `/en/books`) so localized-pathname routing is actually exercised.

**Next:** F3 — CMS + publications. Set `RESEND_API_KEY` + `CONTACT_TO_EMAIL` in Vercel before relying on the contact form in previews/prod.

---

## 2026-06-13 — F2 Contact modal + ADR 006

**Done:**
- Brainstorm + spec (`docs/superpowers/specs/2026-06-13-contact-modal-design.md`) and 9-task plan (`docs/superpowers/plans/2026-06-13-f2-contact.md`). ADR 006 picks **Resend via a server Route Handler** (`POST /api/contact`) over Formspree/mailto. Centered modal (ADR 005 #5), third+ reuse of the Dock `openPanel` pattern.
- Subagent-driven execution: `resend` dep + `.env.example`, pure `validate.ts` (unit-tested, shared client/server), Route Handler (honeypot + validation + Resend + graceful 500 on missing key), `Contact` i18n, `SocialLinks` (copy-to-clipboard), `ContactForm` (state machine + honeypot), `ContactModal` (backdrop, focus trap, dismissal), Dock wiring, Playwright E2E.
- Workflow change committed this session: subagent-driven is now the AGENTS.md default (no more execution-mode prompt); `ui-ux-pro-max` skill scoped to F5 reference only (must respect locked tokens/ADRs).

**Problems / decisions:**
- lucide-react 1.x dropped brand icons (Linkedin/Twitter/Github/Instagram absent) → rebuilt via `createLucideIcon` with the genuine legacy lucide stroke paths + the simple-icons X glyph (rendered filled, since it's a fill path).
- Code review flagged: focus escaped the modal during the 2s success window → success message now focusable + focused on transition; honeypot gained `name="company"`; success auto-close timer cleared on unmount; invalid-form E2E strengthened to assert a visible error. The "4 vs 5 social links" finding was a spec-wording artifact — the 5th contact point is the email row (4 networks + email), clarified in the spec.
- `react-hooks/set-state-in-effect`: the new effects only call `.focus()` / `clearTimeout` (no setState), so they comply.
- Social hrefs ship as placeholders (Rui swaps later); `RESEND_API_KEY` + `CONTACT_TO_EMAIL` must be set in Vercel — without them the form shows an error state, not a crash.

**Next:** Index page migrated from the demo (replaces the TEMP `min-h-screen` placeholder) — last F2 task.

---

## 2026-06-13 — F2 Settings popover

**Done:**
- Brainstorm + spec (`docs/superpowers/specs/2026-06-13-settings-popover-design.md`) and 10-task plan (`docs/superpowers/plans/2026-06-13-f2-settings.md`). Architecture A: panel state lifted to `Dock` (owns `openPanel` + the trigger element), a single adaptive `SettingsPopover` rendered once so it serves all four dock variants. The same pattern will host the Contact modal.
- Subagent-driven execution: `accent.ts` (pure logic, unit-tested) + pre-hydration script, `onAction` threaded with the trigger element, `SettingsPopover` shell (anchor-rect positioning, dismissal, focus trap, motion), `ThemeToggle`/`AccentPicker`/`LanguageToggle`, `Settings` i18n namespace, Playwright E2E. Accent reuses the existing thematic tokens; initial accent is `default` (Terrosa).

**Problems / decisions:**
- Code review found three must-fix: the pre-hydration script duplicated the accent id list + storage key (drift risk) → now imported from `accent.ts` and `JSON.stringify`-interpolated; `aria-modal="false"` contradicted the focus trap → `"true"`; the "above" placement could render offscreen on a short viewport → `top` clamped to `>= GAP`. Also moved initial focus to the first control (Shift+Tab was escaping the container-focused trap).
- `react-hooks/set-state-in-effect` (same rule as the Dock) blocked the planned `useEffect(setMounted)` gate → used lazy `useState` initializers. Safe here because the controls only render after the gear is clicked (client-only, never SSR'd), so no hydration mismatch.
- Mobile-hero (top of page, 375px) shows all items directly with no FAB, so the mobile E2E clicks the gear directly rather than expanding a FAB (corrected from the plan's draft test). Added E2E for the riskier untested paths: click-outside dismissal and desktop-bar below-placement geometry.

**Next:** Contact modal (+ email provider ADR) — wire the Dock's contact stub into the same `openPanel` pattern. Then migrate the Index from the demo (replaces the TEMP `min-h-screen` placeholder).

---

## 2026-06-13 — F2 Navigation Dock

**Done:**
- Brainstorm + spec for the Dock (`docs/superpowers/specs/2026-06-13-dock-design.md`): four-state machine, decoupled hero detection, file decomposition. Decisions: lucide-react icons, branch scoped to the Dock only (Settings/Contact stubbed), mobile FAB as a vertical list.
- Subagent-driven execution of the 11-task plan (`docs/superpowers/plans/2026-06-13-f2-dock.md`), each task spec- + quality-reviewed: `dock-items`/`dock-state` (pure, unit-tested), `useDockState` hook, `MagnifyItem` (motion), `DockBar`, `MobileDock`, `Dock` orchestrator, i18n, layout mount + hero sentinel, Playwright E2E (3 breakpoints).

**Problems / decisions:**
- Plan originally specced flat `pathnames` strings; code review caught this violates ADR 003 (localized pathnames). Owner confirmed EN thematic slugs: football/travel/books/games. Fixed to per-locale objects.
- IntersectionObserver does not fire during programmatic scroll in headless Chromium → replaced with a scroll+resize `getBoundingClientRect` geometry check (more reliable everywhere, also removed a redundant dual-render).
- New `react-hooks/set-state-in-effect` lint rule (only surfaces in the full gate, not per-task typecheck) flagged synchronous setState in effects → moved `reduced` to a lazy `useState` initializer, folded the sentinel lookup into the scroll handler, dropped a redundant `hidden`-reset effect, and removed the unused `_prevHidden` param from `nextHidden`.
- Added `focus-visible` rings per spec a11y. Deferred to F6 a11y audit: focus-triggered tooltips (currently native `title`, hover-only).
- TEMP `min-h-screen` placeholder section on the index gives the page scroll height for E2E; replaced by the real index in the next F2 task. `#hero-sentinel` stays.

**Next:** Settings popover (gate `useTheme()` on mounted; accent picker needs a pre-hydration `data-accent` script).

---

## 2026-06-13 — F1 Technical foundation

**Done:**
- Brainstorm of design tokens (visual companion): Fraunces+Inter typography, "Terrosa" accent palette, warm dark mode, single-variable accent system (`data-theme` for thematic pages, `data-accent` for the user picker, picker wins). Spec: `docs/superpowers/specs/2026-06-12-design-tokens-design.md`.
- Subagent-driven execution of the F1 plan (10 tasks, each with spec + quality review): Next 16 scaffold, next-intl, fonts, WCAG contrast utility + tokens in `globals.css`, next-themes dark mode, embedded Sanity Studio, Playwright smoke, GitHub Actions CI.
- Sanity project created (`ybcb9481` / `production`); Vercel project linked to GitHub with env vars + per-branch previews.

**Problems / decisions:**
- 4 approved accent hexes failed WCAG; tone-adjusted (same hue) and re-approved: livros light `#A07212`→`#8A630F`, futebol light `#3A7D44`→`#35743F`, default dark `#B55A46`→`#CB6E57`, livros dark `#C29335`→`#BB8C2E`. Dark accents clear only 3:1 vs white → white text on dark accent fills must be large/bold (noted in spec for F2).
- Next 16 + styled-components breaks the documented direct `NextStudio` import in the RSC worker (`createContext is not a function`); resolved with a `'use client'` boundary (`StudioLoader`).
- `npm ci` desynced between npm 10/11 over `@swc/helpers`; pinned via `overrides` (see CHANGELOG).
- Locale detection kept on (default): an EN-preferring visitor at `/` is served EN. Decided to keep industry-standard detection rather than force `/` to PT.
- First Vercel production deploy failed as expected — `main` is still at F0 (no app). Goes green on merge of PR #1.

**Next:** merge PR #1 → main, then F2.

---

## 2026-06-12 — Project inception + F0

**Done:**
- Analyzed all source material (`_reference/PRD`, `CMS`, `demos`, `imagens`) with parallel agents.
- Verified stack against June 2026 ecosystem (web research): Next 16.2, Tailwind 4.2, Sanity v5, Motion 12, next-intl, Vitest 4 + Playwright, Vercel Hobby. Astro evaluated and rejected.
- Owner decisions: phased roadmap; docs-as-code + graphify continuity; full PT+EN from day one.
- Design doc written, approved, committed. F0 executed: repo reorg, ADRs 001-005, canonical docs, CLAUDE.md, graphify integration.

**Problems:**
- Source HEIC photos store portrait shots as landscape with EXIF rotation — any image pipeline must auto-orient (noted in PRD §7).

**Decisions:** see ADRs 001-005.

---

## 2026-06-14 — F5 `/livros` thematic page

**Done:**
- Brainstorm (visual companion) → spec → plan → subagent-driven execution. Layout "Spotlight" (hero split 50/50) chosen over "Secretária"/"Timeline"; lamp behavior C (illuminate card + hero-scoped warm glow); timeline layout A (single column + year markers).
- New `livrosPage` per-locale singleton (i18n plugin) for hero copy; 4 new per-status GROQ queries over existing `article`+`bookMeta`. Pure helpers `groupByYear`/`pickSpotlight`/`zeroFillStats`/lamp persistence unit-tested. Components: `LampHero` (client: toggle, localStorage, glow, carousel), `BookCounters`, `BookTimeline`, `LivrosPage` (RSC). `Livros` i18n namespace (pt/en). Seed extended (6 books, 2024–2026) + `seed-livros.mjs`; `seed-articles.mjs` skips singleton seed files.
- Resolves ADR 005 #3 (three identical hero buttons → distinct affordances: lamp toggle, counters→grid, timeline links, CTA).
- 94 unit + 48 E2E + build green. Visually verified at mobile/tablet/desktop, lamp on/off, carousel, multi-year timeline.

**Problems:**
- Code-quality review flagged a star-rating overflow (`'☆'.repeat(5 - Math.round(rating))` throws if rating > 5; Sanity validation is advisory only). Fixed by clamping to 5 in `LampHero` + `BookTimeline`. (Two other "critical" findings — `intro.required()` and a comment nit — were false positives: `aboutPage.narrative` is intentionally optional and `intro` has an i18n fallback.)
- During visual verification the SSG-built page showed stale counts (1/1/1) while the dataset had 3/2/1. Root cause: SSG bakes build-time data and the Sanity CDN edge can be stale at the build instant (`useCdn:true`); confirmed correct in dev mode (fresh per-request fetch). Same pattern across `/eu`,`/cv`,`/publicacoes` — logged as an F6 backlog item (SSG-vs-fresh tradeoff for count-bearing pages), not a regression.

**Decisions:** lamp glow scoped to the hero (not the page) to avoid colliding with the global dark-mode; `LampHero` owns the whole hero (narrative passed as `children`) so the glow can wrap both columns.

---

## 2026-06-14 — F6 deferred cleanups (T1+T2+ArticleCardRow)

**Done:**
- Cleared most of the F5 shared-shape debt, subagent-driven (fresh subagent per task + two-stage spec/quality review), atomic commits, unit-green each step. New shared-UI home `src/components/ui/`.
- T1: installed `@tailwindcss/typography` (devDep) + `@plugin` in `globals.css`; `prose-sm` was fully inert (no plugin, no prose defs) so hero/about narratives rendered unstyled. Now styled via a new `<Prose>` wrapper, token-aware (`prose-p:text-text-muted`/`prose-headings:text-text`/`prose-a:text-accent`, `dark:prose-invert` — the `@custom-variant dark` was already wired).
- T2: folded `/livros` `groupByYear` into the generic `src/lib/groupByYear.ts` (`group.items`).
- T3: extracted `<StarRating>` (clamp 0–5, negative/0→null, optional empty stars); gives `BookTimeline` its previously-missing aria-label. Videojogos `★ N/10` left untouched.
- T4: unified `countStats` into `src/lib/countStats.ts` (generic over `{status,country}`); futebol/viagens re-export `StadiumStats`/`PlaceStats = CountStats`.
- T5: collapsed BookCounters/StadiumCounters/GameCounters/PlaceCounters into one `<CounterPills>` (tone-by-slot, clickable Link/disabled via `href`+count). All 16 data-testids + href queries preserved.
- T6: extracted `<ArticleCardRow>` replacing FootballWritings+TravelWritings (per-card `renderMeta` for excerpt vs country/status).
- Review fixes: added `@/` alias to `vitest.config.ts` (source now uses `@/lib/...` consistently — the missing alias was a trap: relative→`@/` passed tsc but failed vitest); `<Prose>` wrapper (T1); renamed videojogos `countStats`→`countByStatus` (collision with the lib `countStats`).
- 123 unit + 68 E2E (fresh server, CI=1) + build (SSG) green. `/code-review high` (7 finder angles + verify) = 0 correctness bugs.

**Problems:**
- `/code-review` flagged one real behavior change: a wishlist book seeded with `rating: 0` previously rendered "0/5 ☆☆☆☆☆" in the publications grid; `StarRating` returns null for falsy rating, so it now shows nothing. Judged correct (0 = unrated for an unread wishlist book), not a regression — accepted.
- Reviewer subagents twice returned mid-thought without a findings table; re-dispatched to force the verdict. The "DRY" nit on the non-clickable `CounterPills` branch was a false lead (its testid must sit on the pill span itself, so wrapping `{pill}` would add a DOM node) — deduped instead by extracting shared `pillCls`/`inner`/`pill` locals while keeping DOM identical.

**Decisions:** skipped the generic `ThemeLandingPage` shell (the 4 thematic heroes — map+grid / map+centered / spotlight / lamp-toggle — diverge too much; abstraction would be fragile) and the seed-boilerplate share (low value). Installed the Tailwind Typography plugin (owner choice) over hand-rolled utility classes, for proper Portable Text styling.

---

## 2026-06-14 — F6 SEO (metadata, dynamic OG, sitemap, robots)

**Done:**
- Brainstorm → spec → plan → subagent-driven (fresh subagent per task, two-stage review). 9 tasks + review fixes, atomic commits.
- `src/lib/site.ts` (constants + `toLocale`) and `src/lib/seo.ts` (`buildMetadata`: canonical + hreflang pt/en/x-default + OG + twitter; `localizedUrl` pure resolver applying `localePrefix:'as-needed'`; `ogImageUrl`). getPathname doesn't resolve under vitest, so `localizedUrl` reads `routing.pathnames` directly.
- Default metadata in the locale layout (`metadataBase`, `title.template`, OG/twitter/robots) + index page (`title:{absolute}`). Every page's `generate*Metadata` now flows through `buildMetadata`.
- Dynamic OG at `/og` via `next/og` (branded theme card; static Fraunces instance — the variable ttf crashed satori; added `/og` to the next-intl proxy matcher exclusion).
- Sanity `seo` object (optional metaTitle/metaDescription/ogImage) on `article` + 6 singletons; GROQ `coalesce` fallbacks (`seoTitle`/`seoDescription`/`seoImage`).
- `sitemap.ts` (static keys derived from `routing.pathnames` × locales with hreflang; per-article-doc entries with `lastModified=_updatedAt`, token-gated) + `robots.ts` (disallow /studio + /api/, bare host).
- New i18n `description` keys per namespace (pt+en). New env `NEXT_PUBLIC_SITE_URL`.
- 130 unit + 73 E2E (fresh server) + build green. Decided (research-backed) on the dedicated optional `seo` object + `coalesce` fallback over derive-only or mandatory fields.

**Problems:**
- `/code-review high` (7 finder angles, 2 independent finders converged) caught a real SEO defect: article hreflang alternates were built from a single slug, but PT/EN articles are SEPARATE documents with DIFFERENT slugs (`uma-breve-historia-do-tempo` vs `a-brief-history-of-time`) and the seed creates no `translation.metadata` linkage — so the emitted `<link hreflang>` URLs 404. Fixed by dropping cross-locale `languages` on article pages (canonical-only) and emitting one sitemap entry per doc at its own localized URL (no broken alternates, no no-op dedup). Bilingual article hreflang deferred to a backlog item (needs translation linkage, created only when Rui translates via Studio).
- Minor review fixes: robots `host` must be a bare hostname (`new URL(SITE_URL).host`); OG empty-`?title=` now falls back to SITE_NAME (`||` not `??`).
- The new `seo` GROQ projections aren't in the generated query types (sanity-typegen not regenerated) → `as any` casts, matching the existing repo convention. Backlog: run sanity-typegen.

**Decisions:** OG images dynamic (`next/og`) over static; per-locale URL prefix handled in `localizedUrl` (since getPathname needs request scope vitest lacks); article pages canonical-only until translation linkage exists.

---

## 2026-06-15 — F6 a11y audit fixes

**Done:**
- Thorough a11y audit (Explore agent over alt text / keyboard / ARIA / forms / motion), triaged, then 4 fixes subagent-driven (fresh implementer + spec + quality review per task, atomic commits).
- **Skip-to-content link + single `<main>` landmark**: layout renders a focus-revealed `.skip-link` (i18n `Dock.skipToContent`) as the first focusable element → `#main-content`; `{children}` wrapped in the only `<main id="main-content" tabIndex={-1}>`. The 7 pages that each had their own `<main>` converted to `<div>` (no nested-main). `.skip-link` utility in `globals.css` (locked tokens only).
- **ContactForm fields**: `required`/`aria-required`, `aria-invalid`, and conditional `aria-describedby` → error `<span>` `id`s, so AT associates each error with its field.
- **LampHero**: off-state card-wrapping button got `aria-label={labels.lampOff}` (was an unlabeled button).
- **WorldMap pins**: outer `<svg>` `role="img"`→`"group"` (was collapsing the subtree for AT); each pin `<g>` is now `tabIndex={0}` + `role="img"` + `aria-label`, with `onFocus`/`onBlur` mirroring hover so the tooltip shows on keyboard focus, plus a focus/hover ring `<circle>` (accent token). `pinLabel()` single-sources `<title>` + `aria-label`.
- 130 unit + 75 E2E (fresh server, +2 new a11y tests) + build (SSG) green. `/code-review high` (all 7 angles traced over the diff) = 0 correctness bugs.

**Decisions / discarded as non-issues:** external-link new-tab indicator (links are same-tab); `occasional-bounce` already reduced-motion gated; reduced-motion "faster duration" is WCAG-acceptable (not a failure); cover `alt ?? ''` next to an adjacent heading is decorative-valid (editor-controlled alt → Studio backlog); ContactForm success/error already had `role="status"`/`role="alert"`. Focusable map pins add one tab-stop per place — accepted as the intended fix (roving-tabindex would be gold-plating).

**Backlog (a11y):** editor-required alt-text validation in Studio; revisit roving-tabindex if map pin counts grow large.

---

## 2026-06-15 — F6 Lighthouse: a11y + perf-JS

**Done:**
- Full Lighthouse run (24 URLs, mobile, prod build on :3100, CLI batched). **SEO 100** everywhere; **Best Practices 96** everywhere; **a11y 94–100**; **perf 80–94**. Subagent-driven (implementer + spec + quality review per task), atomic commits.
- **Best Practices 96** root cause = `errors-in-console`: the `<SanityLive>` SSE to `ybcb9481.api.sanity.io` is blocked by CORS on localhost. Environmental → 100 in prod once `voxlopes.com` is added to the Sanity CORS origins. **Deploy-config item, not code.** (Also: the first run showed SEO 92 from a port mismatch — server on :3013 vs baked `NEXT_PUBLIC_SITE_URL=:3100` made the canonical point off-origin; re-running on :3100 → SEO 100. Lighthouse must be run on the port that matches the baked site URL.)
- **a11y → 100** on all audited pages. Three real failures, all dark mode (next-themes `defaultTheme="system"` → Lighthouse renders dark, reachable by any dark-OS user):
  1. **Contrast (ADR 008):** white-on-accent fills at 14px = 3.04–3.57:1; `CounterPills` shipped **hardcoded hex tones** (2.5–3.78:1) bypassing tokens; tinted chips 3.78/4.28. Fix = mode-aware `--on-accent` (`#1C1B1B` in dark → 4.82–5.65:1 on every accent, decided Option A over darkening fills), de-hardcode CounterPills onto the five `--color-accent-*` utilities (proven ≥4.5 as text by `tokens.test`), solid `bg-accent`/`text-on-accent` tags, muted chips → `text-text`. Strengthened `tokens.test` (filled-UI 3:1 → 4.5:1, both modes) so this can't regress.
  2. **heading-order** on the 4 thematic pages: pure tag fixes (ArticleCardRow/FinishedMosaic h4→h3, LampHero SpotlightCard h3→h2) — visual size unchanged.
  3. **label-content-name-mismatch** (livros): a regression from the prior a11y branch — the lamp-off card button's `aria-label` didn't contain its visible text (WCAG 2.5.3). Reverted that one attribute (the visible content names it).
- **Perf-JS: no shippable win.** Investigation (read-only) found NO low-risk leak: the embedded Studio is fully isolated from `(site)`, `<WorldMap>`'s `world-atlas` JSON is correctly route-split (map pages only), next-intl messages + SanityLive are tiny. The ~130 KiB "unused-JS" is core-js polyfills (~39k, the only real lever) + irreducible framework runtime + `motion` (~42k, only removable by lazy-loading the global Dock → UX risk, deferred). **P1 modern `browserslist` is a no-op under Turbopack** (Next 16 build ignored it — core-js chunk byte-identical), so it was reverted rather than shipped as dead config. The meaningful perf gate is the **Vercel preview** (CDN + Brotli that localhost lacks) + the image pipeline (LCP).

**Problems:**
- `tests/publications.spec.ts` was red — but not from this branch: the test hardcoded `toHaveCount(1)` for 'read' books while the live Sanity dataset has drifted to **3**. Made the assertion a range (`>=1 && < livrosCount`) that proves the sub-filter narrows without coupling to seed counts.

**Decisions:** Option A (mode-aware `--on-accent`, dark label on accent in dark) over darkening accent fills — cheaper (1 token, no new hexes), higher contrast headroom; ADR 008. Perf-JS left untouched (no low-risk win); re-validate perf on Vercel.

**Deploy follow-ups:** add `voxlopes.com` to Sanity CORS origins (clears the BP console error → 100); re-run Lighthouse perf on the Vercel preview; optional `motion`/Dock lazy-load if perf needs it.
