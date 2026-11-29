# NEXT CHUNK — read this first (any AI, any session)

Deadline: **Nov 30, 2026, 2:00 pm PST = 11:00 pm Nigeria time.** Aim to submit the morning of Nov 30.
Rules: `CLAUDE.md` (design is final, 4 pinned dependencies, AI only via `src/ai/hybrid.ts`, code decides correctness, works offline with no keys).

**Paste to start any session:**
> You are continuing KOVA SCHOOL. Read CLAUDE.md, docs/AI_HANDOFF.md (section 8l and the changelog at the end) and docs/NEXT_CHUNK.md. Do ONLY the first unchecked chunk in the "Build chunks" list. When done: `npm ci && npm run build && npm test`, tick the chunk here, add a changelog line to docs/AI_HANDOFF.md, re-zip (AI_HANDOFF section 11), then stop and report: what changed / what you could not verify / next chunk.

Each chunk below is self-contained (goal, files, steps, done-when). They are small on purpose, so a session that runs out of credits loses at most one chunk. Handing over to a different AI needs nothing but this file.

## State now (updated after N4)
- N4 done: `docs/DEMO_SCRIPT.md` and production-build QA (`docs/qa/final_qa.py`). A3 done: misconception tags (210 tests). Real `npm ci && npm run build && npm test` pass. N3 done: offline PWA, install card, status row. A1 done: tutor knows the learner. Next AI chunk: none required.
- Founder still to do, in order: N2 (real-key AI check), then deploy (README "Deploy" section; every placeholder is already in place).

## State after A0 (older)
- Done: tutor, Millionaire, placement by gap tracing, tracks, report card, **A0 (AI status footer + modal, `docs/DEVPOST.md` draft)**.
- 153 tests pass; `tsc` and `vite build` pass. The founder's `.env` is filled in.
- **NEVER verified with real keys:** a real Gemini reply, real Gemini Nano on-device generation, App Check with a real token. N2 below fixes that and is the most important thing.

## How AI is used today (so a new AI does not have to rediscover it)
| Feature | Function in `hybrid.ts` | Task label in status panel | Fallback when AI is unavailable |
|---|---|---|---|
| Placement and practice questions | `generateConceptQuestions`, `generateQuestions` (JSON schema, answers recomputed by code) | Practice questions | Offline bank (470 questions) and generators |
| Lesson wording ("another example", "watch out") | `generateLessonDraft` (checked by code) | Lesson wording | Stored lesson text |
| Explain modal | `explain` | Explanations and hints | Stored explanation |
| Tutor chat free questions | `tutorReply` | Tutor replies | Lesson idea + "practice" |
| Millionaire "Ask KOVA AI" | `askAudience` | Millionaire helper | Lifeline disabled |
| `hint` | defined, **not used by any screen yet** | Explanations and hints | n/a |

Gaps in the current use (A1 fixes the first; A3 the last): the tutor does not know the learner's gaps; the root-gap diagnosis is pure code and the AI only explains afterwards; wrong answers are explained by a one-off guess, not by tags made when the question was written. (Private mode and an AI study pack were considered and dropped: the offline PWA covers the offline story.)

## Build chunks (do in order; tick when done)

- [x] **A0. AI status footer + insights modal + DEVPOST draft.** `src/ai/stats.ts`, `src/screens/aistatus.ts`, footer in `index.html`, tests in `tests/aistatus.test.ts`, `docs/DEVPOST.md`.

- [ ] **N2. Real AI check (founder runs it; an AI can write the checklist result into README).** With keys in `.env` and an App Check debug token: in desktop Chrome 139+ confirm one tutor reply, one Explain and one placement question each show a real "On device" or "Cloud" chip, and the footer panel counts match. Force Cloud once (a second Chrome profile without the model). Fill the README "Verified" section with ONLY what was seen. Without keys: skip and say so.
  Done when: README "Verified" lists what was seen, with the date and browser version.

- [x] (done 2026-11-29, see AI_HANDOFF 8m) **A1. Tutor that knows the learner. (small, high value)** Goal: the tutor answers with the learner's real gaps in mind.
  Files: `src/ai/prompts.ts` (`tutorPrompt`), `src/ai/hybrid.ts` (`tutorReply`), `src/screens/tutor.ts` (`freeReply`), test in `tests/tutor.test.ts`.
  Steps: extend `tutorPrompt` with the `Ctx` already used for questions (`knows`, `struggles` = concept NAMES only, never learner free text), the current concept's `idea` and `example` when a lesson is open, and the last 2 chat turns as quoted data (`<<< >>>`, clipped). Keep the instruction to guide, not give homework answers.
  Done when: unit test shows the prompt contains the gap names and the last turn; learner text is still clipped and quoted; build and tests pass; status panel still counts "Tutor replies".

- [~] **A2. Private mode: DROPPED by the founder (2026-11-29).** Offline PWA is the privacy/offline story instead. Do not build.

- [x] (done 2026-11-29, see AI_HANDOFF 8p; real-model tag quality NOT verified until N2) **A3 (OPTIONAL, only after N3 and N4 are done). Misconception-aware wrong answers.** Today: Explain asks the model to guess "the most likely mistake" from the picked option text at explain time, and each lesson has one generic "Watch out" line. Nothing is tagged per wrong option and nothing is remembered across questions. This chunk adds generation-time tags. Goal: the wrong option a learner picks tells KOVA WHY they were wrong.
  Files: `src/ai/schemas.ts`, `src/ai/prompts.ts`, `src/data/types.ts`, `src/screens/explain.ts`, tests in `tests/schemas.test.ts`.
  Steps: in the question JSON add optional `traps`: for each wrong option, a short misconception phrase ("added the denominators"). Validate in code: drop `traps` that do not match an option; never affect `answer`. Pass the trap of the picked option into `explainPrompt` ("The learner chose X, which usually means: ...") and show it as one line in Explain ("You may have ..."). Questions without traps behave as today.
  Done when: schema test accepts and rejects bad traps; explain prompt includes the trap; correctness path unchanged; tests pass.

- [x] (done 2026-11-29, see AI_HANDOFF 8n; check its "NOT verified" list) **N3. PWA + install prompt + offline-ready status (replaces old A4 "study pack").** The 470-question bank, concept maps and lessons are already bundled in the JS and AI questions are already cached in `localStorage` (`kova.qcache.v1`), so a service worker that caches the app shell is what makes everything work offline.
  Files: `public/manifest.webmanifest`, icons in `public/` (from the existing mascot; PNG 192 and 512, plus maskable), `public/sw.js`, `index.html` (manifest link, theme-color), `src/core/pwa.ts` (new), `src/screens/aistatus.ts` and `src/screens/home.ts` (small UI), `tests/pwa.test.ts`.
  Steps: (1) manifest + icons. (2) `sw.js`: precache `index.html` and every file in `dist/assets` (including the lazy Firebase chunks, so on-device AI can still start offline); cache-first for those, network-first for navigations with cached fallback; runtime-cache the Nunito font files; NEVER cache Firebase/Gemini API calls or YouTube. Register only in production (`import.meta.env.PROD`), so `npm run dev` is not affected; version the cache name so a new deploy replaces the old one. (3) `pwa.ts`: capture `beforeinstallprompt`, expose `canInstall()`, `install()`, `isInstalled()` (display-mode standalone), `offlineReady()` (service worker active and shell cached), and a dismiss flag in `localStorage`. (4) UI, reuse `.card`, `.btn`, `.chip`: a dismissible "Install KOVA to learn offline" card on the Menu, shown only when installable, not installed and not dismissed; on iOS Safari (no install event) show the same card with "Tap Share, then Add to Home Screen". Also add an "Offline: ready / installed / not yet" row to the footer AI status modal. (5) Honest limits line in the modal: YouTube videos and cloud AI need internet; the on-device AI works offline only if the model is already downloaded.
  Done when: DevTools/Lighthouse reports installable; after one online visit the app loads and a quiz works with the network off; install card appears once and stays dismissed; `npm run dev` unaffected; build and tests pass.
  Then: README (replace "Status: in progress", where AI Logic is used, setup, App Check, hosted link, N2 Verified section) and sync `docs/DEVPOST.md`.

- [x] (done 2026-11-29, see AI_HANDOFF 8o; founder still records the video) **N4. Demo script + final QA.** `docs/DEMO_SCRIPT.md` (3:00, English, shot by shot) built from `docs/CHUNKS.md` and updated for the tutor, Millionaire and the AI status panel. Full run at 360px and 1280px, light and dark, keyboard only, reduced motion; `npm run doctor`; `npm ci && npm run build && npm test` on Node 22; final zip.
  Suggested demo beats: (1) problem in one sentence, (2) placement finds the root gap, (3) tutor reply with the "On device" chip, (4) open the footer panel and show the counts, (5) force Cloud and show the chip change, (6) turn the network off and keep learning.

- [ ] **N5 (only if time).** Physics/English depth, or Google sign-in + Firestore.

## Founder to do (not an AI job)
1. Run N2 with your keys. Do not paste keys into any chat.
2. `npm run build && firebase deploy --only hosting`. Add the hosted domain to the App Check reCAPTCHA key's allowed domains, or AI fails on the live site.
3. Push to a public GitHub repo (Apache-2.0 is included; `.env` is git-ignored).
4. Resolve every `[CONFIRM]` and `[ADD]` in `docs/DEVPOST.md`. Verify YouTube IDs in `VIDEO_IDS`.
5. Record the public YouTube demo (3 minutes max, English or subtitles) on desktop Chrome with the model downloaded; show cloud fallback too.
6. Submit on Devpost the morning of Nov 30, not at 10:59 pm.

## Suggested order for the time left
Today: N2 (you), deploy (you), A1 then N3 (AI). Tonight/tomorrow morning: N4 (demo script, final QA). A3 only if time and credits remain. Never trade the PWA or N4 for A3.
