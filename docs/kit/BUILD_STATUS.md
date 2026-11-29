# KOVA SCHOOL — Build Status & Handoff (READ THIS FIRST)

**Last updated:** 2026-11-26. **Start with `docs/NEXT_STEPS.md`.**

## Two tracks
1. **Design track (current focus):** `design/kova-ui-v4.html`, single-file HTML. Chunks A–F done. **Next: G (last)**, then E, F, G. See `docs/UI_V4_CHUNKS_AND_MASTER_PROMPT.md`.
2. **App track (paused):** the React/Vite prototype from the earlier zips (Chunks 0–1 done, Chunk 2 partly done). It is **not** in this zip and its visuals are superseded by v4. When the design track finishes, port v4 into the app and continue the app chunks below.

## Design track checklist
- [x] A. Section colours + wording clean-up (leftovers listed in the chunk doc, to finish in G)
- [x] B. Certificate progress on Continue learning
- [x] C. Kova Explain modal (videos still need human-verified IDs)
- [x] D. Report card awards (progress now saved in localStorage `kova.progress.v1`; real day-based streak)
- [x] E. AI Tutor home ("What would you like to study today?")
- [x] F. Chat history on device (Archived chats)
- [ ] G. Polish, QA, handoff

## App track (unchanged, for later)
## How to continue (any AI)
1. Read `CLAUDE.md`, then this file, then the prompt/docs named in the next chunk.
2. `cd app && npm install && npm run dev` (Node 20+). Check with `npm run build` (typecheck + bundle).
3. Build ONLY the next chunk. Do not start later chunks.
4. At the end: run build, tick the checklist below, add a changelog line, and re-zip.

## Chunk map
| # | Chunk | Status | Source prompt |
|---|-------|--------|---------------|
| 0 | Kit + handoff docs | DONE | — |
| 1 | Clickable UI demo (fixtures, mock AI) | DONE (build verified; not yet browser-tested) | prompts/01 |
| 2 | Real content: verified video IDs, more modules, question banks, reading resources | PARTLY DONE (see below) | docs/PRODUCT_SPEC §6-8 |
| 3 | Learning core: IndexedDB, retry question banks, mastery/XP/streak rules, router | TODO | ROADMAP Phase 1 |
| 4 | Firebase: Google auth, Firestore sync, rules, App Check | TODO | prompts/02 |
| 5 | Hybrid AI (Firebase AI Logic, real inference source) | TODO | prompts/03 |
| 6 | PWA/offline, accessibility, tests (Vitest/Playwright), i18n review | TODO | prompts/04 |
| 7 | Hackathon packaging: deploy, device demo, video | TODO | docs/DEMO_AND_HACKATHON.md |

## Chunk 1 — what is DONE (in `app/`)
- Welcome (Guest, disabled Google, Parent, Schools, Privacy), language selector (5 languages, RTL for Arabic; only ~20 key strings translated)
- Onboarding for Personal / School / Exam, "Let KOVA choose"
- Placement (5 Qs, feedback, rule-based gaps and recommendation)
- Dashboard: XP/level, streak, daily task, multiple tracks, create track, upcoming tests, weekly chart, report preview
- Track detail with completed / next / locked states
- Module player: video placeholder, find another video, 1–5 stars, reading tab, note-contribution UI (disabled)
- Quiz: 5 Qs, deterministic scoring, 80% rule, unlock next, retry (shuffled), working-required question with photo preview
- Mock AI practice panel (labelled prototype)
- Report card, Privacy, Parent info, For Schools (mailto with prefilled subject)
- localStorage persistence (prototype only)

## Chunk 1 — known gaps / honest caveats
- No browser/mobile visual test done yet. First task in Chunk 2: open at 360px and 1280px and fix layout bugs.
- `youtubeId` is `null` everywhere: placeholder shown. Humans must verify real embeddable IDs.
- Only Maths has content: 3 modules with 5 questions each; Percentages, Ratios, Algebra are locked stubs.
- Retry reshuffles the same 5 questions. Needs a larger bank (Chunk 2/3).
- Working question is graded on final answer plus non-empty working or photo; working is not checked.
- Report card score is simply modules passed / total (placeholder formula).
- Streak never increases (no date logic). Weekly chart and upcoming tests are static demo data.
- Navigation is an in-memory state switch (no URLs, no back button). Move to React Router in Chunk 3.
- Tracks ignore school/exam choices; onboarding answers (country, year, exam) are not saved.
- Translations are demo-quality and unreviewed; most UI strings are English-only.
- No service worker, no IndexedDB, no tests, no lint config.

## Explicitly NOT started
Firebase, Google sign-in, Firestore, Firebase AI Logic, real inference-source display, service worker/PWA, community moderation backend, guardian consent.

## Chunk 2 — progress
DONE (build + fixture checks pass; every MCQ answer is among its options):
- [x] Maths now has 6 modules (Percentages, Ratios, Algebra foundations added), 5 questions each
- [x] Second question set (`alt`) for Maths modules 1–3; retries alternate set A / set B, reshuffled
- [x] Physics track: Speed & motion, Forces (5 questions each; no second set yet)
- [x] Subject → modules map (`CONTENT`, `modsFor`, `findMod`, `subjectOf` in `src/data/fixtures.ts`); dashboard, tracks, report card and quiz now work for any subject
- [x] Onboarding country/year/exam are saved as `profile` and used in track names
LEFT for Chunk 2 (do these next):
- [ ] Browser-check at 360px and 1280px and fix layout bugs (never done in a real browser)
- [ ] Add human-verified YouTube IDs (still `null` everywhere; placeholder shown)
- [ ] Second question sets for modules 4–6 and Physics
- [ ] Real reading resources (notes are still placeholders)
- [ ] Chemistry, Biology, English, Computer Science content (these tracks open to an empty state)
- [ ] Expand i18n beyond ~20 strings; native-speaker review
- [ ] Questions are authored by the build AI and need a teacher review for accuracy and level

## Changelog
- 2026-11-26 — Chunk 0/1: imported kit, added `app/` UI prototype and this status file.
- 2026-11-26 — Chunk 2 (partial): modules 4–6, Physics track, alt question sets, saved onboarding profile.
- 2026-11-26 — Design track: `app/design/kova-ui-v3.html` (game-menu, Coursera structure, icon-only, dark theme). v4 chunk plan and master prompt added in `docs/UI_V4_CHUNKS_AND_MASTER_PROMPT.md` (Chunks A–G not started).
- 2026-11-26 — Received UI v4 from the founder; verified chunks A–C against the file; updated plan and added `docs/NEXT_STEPS.md`.
- 2026-11-26 — Chunk D done in `design/kova-ui-v4.html`: awards, streak logic, persistence. Logic unit-tested in Node; not browser-tested.
- 2026-11-27 — Chunk E done in `design/kova-ui-v4.html`: tutor home, starters, chat, mock `tutorReply`. Reply logic simulated in Node; not browser-tested.
- 2026-11-27 — Tutor rename and photo button: nav and menu tile now say "KOVA AI" (was AI Tutor). Camera icon button sits before Send in the composer; photo preview strip; photo messages show the image. Verdicts are only given on typed answers (fixed rules); `photoReply()` is the hook where Firebase AI Logic multimodal analysis goes later. Not browser-tested.
- 2026-11-27 — Composer polish: camera button is now a square (rounded-rectangle) ghost button matching other buttons; placeholder is "Type your question or take a picture".
- 2026-11-27 — Chunk F done in `design/kova-ui-v4.html`: chat history saved on device, Archived chats, chat view. Storage logic tested in Node (corrupt data, 50 cap, photo flag only); not browser-tested.
