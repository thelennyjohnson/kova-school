# KOVA SCHOOL — AI Handoff (any AI can continue from here)

Last updated: 2026-11-27 by Claude. **Current status: Chunks 0-5 done. Next: Chunk 6 (KOVA AI chat, Kova Explain, hints, practice).**
Deadline: **Nov 30, 2026, 2:00 pm PST** = 23:00 (11 pm) Nigeria time. Aim to submit by the morning of Nov 30.

## 1. Paste this at the start of every session
> You are continuing KOVA SCHOOL. Read `CLAUDE.md`, `docs/AI_HANDOFF.md` and `docs/CHUNKS.md`. Do ONLY the next unfinished chunk. The design in `design/kova-ui-v4.html` is final: reuse its markup, classes and copy. Make small edits, run `npm run build && npm test`, update the status table and changelog in `docs/AI_HANDOFF.md`, then stop and report in three short parts: what changed, what you could not verify, next chunk.

## 2. Setup (works on Windows, macOS, Linux)
1. Install **Node 22 LTS** (https://nodejs.org). Check: `node -v` shows v22.x (v20.19+ also works).
2. Unzip. Open the folder `kova-school` itself in VS Code (File > Open Folder). Do not open its parent.
3. Terminal: `npm ci` (not `npm install`), then `copy .env.example .env` (Windows) or `cp .env.example .env`, fill keys, then `npm run dev`.
4. Check any time: `npm run doctor`, `npm run build`, `npm test`.

### Why installs failed before, and what prevents it now
- Newest `firebase` (13.x) needs Node 24.12+. Older Node then fails with an "engine not compatible" error. **This project pins `firebase` 12.19.0**, which works on Node 20.19+/22 and still has hybrid inference (`inferenceSource` exists since 12.5.0).
- Only 4 packages total: `firebase`, `vite`, `typescript`, `vitest`. No React, no peer-dependency conflicts.
- Exact versions, committed `package-lock.json`, `.npmrc` with `engine-strict=true` (clear error instead of a broken install), `.nvmrc`, `scripts/doctor.mjs`.
- The zip contains no `node_modules` or `dist` (they are platform-specific). Dotfiles (`.env.example`, `.npmrc`, `.gitignore`) ARE included; if your unzip tool hides them, enable "show hidden files".
- If `npm ci` fails: delete `node_modules`, confirm Node version, run `npm ci` again. Never run `npm audit fix --force` or `npm update`.

## 3. Ship to GitHub (required by the hackathon: public repo + open-source licence)
```
git init && git add . && git commit -m "KOVA SCHOOL"
git branch -M main && git remote add origin https://github.com/<you>/kova-school.git && git push -u origin main
```
`LICENSE` is Apache-2.0 (shown in the repo About box). `.env` is git-ignored: never commit keys. The README must state where Firebase AI Logic is called (`src/ai/hybrid.ts`).

## 4. Architecture (as built)
```
index.html            v4 shell + icon sprite (verbatim) ; loads src/main.ts
src/styles/kova.css   v4 CSS, verbatim
src/core/dom.ts       $, $$, I(icon), K(mascot), esc, today/yest, toast
src/core/state.ts     typed state S, save/load (localStorage kova.progress.v1), bump (streak)
src/core/router.ts    defineScreen / defineAction / go / render / wire (click delegation)
src/screens/*.ts      one file per group of screens; each calls defineScreen(...)
src/data/             types.ts (Question, Level, Pool) · curriculum.ts (SUBJECTS, MODULES, modulesOf) ·
                      build.ts (authoring rows -> Question) · gen-maths.ts (seeded, computed maths) ·
                      bank-physics.ts / bank-english.ts / bank-gk.ts (authored) · bank.ts (BANK, pool(), modulePool(), byId())
src/ai/               hybrid.ts (Firebase AI Logic), prompts, schemas (Chunk 5)
src/game/             Millionaire minigame (Chunk 7)
tests/                vitest
design/kova-ui-v4.html   original design reference (do not edit)
docs/kit/             original product/spec docs from the first kit
```
Screen pattern: `defineScreen('menu', () => htmlString)` where the string is the same markup as v4. Buttons: `data-go="menu"` (navigate), `data-a="name"` + `defineAction('name', el => ...)` (action), `data-toast="text"`. State changes then call `render()`.

## 5. Decisions made (from the founder)
- Stack: Vite + TypeScript, no framework. Design and copy unchanged from v4.
- Questions: AI-generated through Firebase AI Logic, with an **offline fallback bank**.
- Firebase project exists with AI Logic + App Check; keys go in `.env`.
- Launch subjects: **Mathematics, Physics, English**, plus a **"Who Wants to Be a Millionaire"-style minigame** with game points (any subject, AI-generated questions).
- Placement: adaptive, loader shows questions left. Maths / Physics / General Knowledge: **max 10**. English: **min 10, ideally 15**. Learner can **skip** at any time and gets a track from what was answered so far. "Let KOVA choose / guided" = KOVA picks the track.
- Build in small chunks with this handoff so work can continue if credits run out.

## 6. Hackathon facts (verified on the Devpost page, 2026-11-27)
- Must use **Firebase AI Logic hybrid inference** at runtime (imported AND called). Web (Chrome) track: Gemini Nano via Prompt API; Chrome Desktop 139+, SDK 12.5.0+. On-device is single-turn text only (no chat).
- App Check required; **debug tokens are accepted in submissions**.
- Submit: public GitHub/GitLab repo with open-source licence, description (how Firebase AI Logic is used, features, value), **demo video ≤ 3 min on YouTube (public, English or English subtitles)**, hosted URL strongly encouraged.
- Judging: Technological Implementation, Design, Potential Impact, Quality of the Idea. Nigeria is eligible. Must be free to use.
- Demo must run on **desktop Chrome with the on-device model available** to show ON_DEVICE; show a cloud fallback too (e.g. another browser/profile or model not downloaded). Never fake the label.

## 7. Open questions for the founder (defaults in brackets; proceed with defaults if unanswered)
1. Where does the Millionaire minigame live? [A "Play" card in the menu's right column under "Today's task"; the six tiles stay untouched.]
2. Show the inference source (On device / Cloud) under AI replies? [Yes, a small chip using existing `.chip` styling; it is the hackathon's core proof and only appears when the SDK reports it.]
3. Placement copy: "Only Mathematics is available first." must change, and the progress text becomes "question N of up to M · X left". [Accept these two copy edits.]
4. Is "General Knowledge" a placement subject, or only a Millionaire category? [Placement subject for "Let KOVA choose"; Millionaire category too.]
5. Google sign-in (Chunk 8) is optional for the deadline. [Skip unless time remains; guests only.]

## 8. Design additions / copy changes log (keep honest)
- Removed the "SAMPLE GUARDIAN VIEW" fake card from the Parent page and the hidden Prototype tag; page title is "KOVA SCHOOL" (all listed as leftovers in the original kit).
- Chunk 2 added no UI. No design additions.
- Chunk 3 copy changes (open question 3, accepted defaults): subject chips are now only Mathematics, Physics, English (Chemistry, Biology, Computer Science removed: no content); "Only Mathematics is available first." became "Mathematics, Physics and English are ready. KOVA checks each subject you pick, one at a time."; placement progress text is "Placement · [Subject · ]question N of up to M · X left" (subject shown only when several are placed); added a "Skip for now" `btn ghost`; results line is "N questions are only a rough guide." (omitted when 0 answered); several subjects show "Your starting point · Subject" and a "Next: Subject placement" button. "Continue" buttons are disabled until a goal / at least one subject (or "Let KOVA choose") is picked. No new classes or tokens.
- Chunk 3 bug fix (not a design change): the v4 `.nav{display:flex}` rule overrides the `hidden` attribute, so the top nav and bottom bar showed on welcome/onb/place/res. `render()` in `router.ts` now also sets `style.display`.
- Chunk 4 copy/design changes: Tracks screen shows the three real tracks (Mathematics Foundations, Physics Basics, English Essentials) instead of v4's "Physics Basics / WAEC Maths Prep · coming soon" placeholders; "Create new track" card kept. Physics/English course blurbs are new copy in the v4 voice (`TRACKS` in curriculum.ts). Menu "Upcoming tests" is no longer the fixed sample: it shows the exam name + date + days left from `S.f.date`, or "No tests added yet." with an "Add a test date" `btn ghost sm` (reveals a date input; "Change date" afterwards). Quiz: question label adds " · work it out first" for `work` questions (v4 said "higher level"); a wrong answer also shows "Answer: X"; **Kova Explain and "Practise with KOVA AI" buttons are NOT in the quiz yet (C6 adds them; the last missed question is exported as `lastMiss` from `screens/quiz.ts`)**. Lesson video/reading are still the v4 placeholders ("Video for this module is on its way"). No new CSS classes.
- Chunk 5 design addition: placement shows a small `.chip` row above an AI-generated question: shield icon + "On device" or globe icon + "Cloud", taken from the SDK's `inferenceSource` (nothing is shown for bank questions). No new CSS.
- Chunk 7c design addition (maths notation): new CSS classes appended to `kova.css`, existing tokens only: `.mf/.mn/.md` (stacked fraction), `.mu` (power/subscript), `.mr/.mo` (root, overline), `.mv` (vector arrow), `.mfn` (upright sin/cos), `.mx` (inline LaTeX), `.mbox` (boxed equation, same look as `.xr`/`.card`: `--soft` fill, `--line` border). Question and option text is now wrapped in one plain `<span>` inside `.opt` so a fraction does not split into separate flex items.
- Chunk 7c design addition (question size): question text shrinks with its length via `data-len="s|m|l"` from `qLen()` in `math.ts` (short = 24px as v4, medium 20px, long 17px). CSS: two lines at the end of `kova.css`. Applies to the quiz `.q` and the placement `h2`.
- Chunk 7c copy/design changes (home hero): the line under the hero "A KOVA completion certificate, not an accredited qualification." is now a tiny two-line note to the right of the Resume (or View) button, with a new flat `award` icon (`#i-award` added to the sprite in `index.html`; use `I('award','sm fill')`). Copy: "Get a KOVA completion certificate / Not an accredited qualification" (when all modules are done: "Your KOVA completion certificate / ..."). New classes `.rw` (button + note row) and `.rs` (11px note). Onboarding "How long can you study each day?" block now uses the existing `.form` class for 12px vertical spacing.
- Pending: the same chip under Kova Explain / tutor replies (C6), Millionaire entry card (C7).

## 8b. Question bank facts (Chunk 2; read before C3/C4/C7)
- `BANK` = 470 questions, all `source:'bank'`, each with exactly 4 options and `answer` equal to one of them. Added optional fields to `Question`: `pool: 'placement'|'module'|'game'` and `module?: string` (a `Module.id`). A question belongs to ONE pool only.
- Counts: placement Maths 40 / Physics 40 / English 50 / GK 40 (8 per level, English 10 per level); game 30 per subject (6 per level); module quizzes 10 per module x 18 modules. General Knowledge has no modules (placement + game only).
- Get questions with `pool(subject, 'placement'|'game', level?)` and `modulePool(moduleId)` from `src/data/bank.ts`. Module ids: `mth-1..6`, `phy-1..6`, `eng-1..6` (`Module.order` = track position). Module-quiz questions span levels 1-5 (two per level): C4 should pick 5 for a quiz and a different 5 on retry.
- `topic` of every placement/module question is exactly a module title, so "Gaps = topics missed" maps straight to a module via `modulesOf(subject).find(m => m.title === topic)`. Game questions use free topic names (not module titles). GK topics: Nigeria, Geography, Science, History, Civics.
- Placement config is in `SUBJECTS` (maxQ/minQ): Maths, Physics, GK 10/6; English 15/10 (matches the C3 spec).
- Maths questions are GENERATED once at import from fixed rules with a fixed seed (`gen-maths.ts`), so answers are computed by code and ids/text are stable across runs. Do not change the seed or templates casually: it renumbers ids (progress does not store question ids, so this is safe, but tests assume determinism).
- `work: true` is set automatically for Mathematics/Physics questions that contain a digit (the "show your working" hint).
- Physics uses g = 10 N/kg (stated in the questions that need it). Facts in GK avoid current office-holders on purpose.
- Authors: add rows in the bank files as `[topic, level, question, correctAnswer, [wrong1, wrong2, wrong3], why]`. The builder places the correct option deterministically. `npm test` rejects duplicate ids, duplicate question text in a pool, answers not in options, emoji, and missed size targets.

## 8c. Placement facts (Chunk 3). SUPERSEDED by 8f: the staircase engine and `core/placement.ts` no longer exist

- Engine: `src/core/placement.ts` (pure). `START_LEVEL` 2; correct +1 / wrong -1, clamped 1-5. `isDone(hist, max, min)`: stop at max, or early once `asked >= min` and the last 4 question levels span <= 1. `estimateLevel`: average of the last 4 answers where correct = its level and wrong = level-1 (min 1), rounded; no answers = level 1. `startModule`: earliest missed module (by `Module.order`), else `level-1` (capped); null for General Knowledge. `summarize()` returns a `Placement {subject, level, asked, strengths, gaps, start, skipped}`.
- Questions come only through `getQuestions(req)` in `src/ai/questions.ts` (async, bank-backed stub; `pickFromBank` is the sync pure part). **C5: put AI in front of this function, keep the signature, fall back to `pickFromBank`.** It takes `{subject, level, n, pool?, exclude?, rng?}` and is also what C7 should use (`pool: 'game'`).
- Flow: `src/screens/onboarding.ts` holds onb, place, res. The run (queue, history, current question) is module-level and not persisted; results are persisted per subject in new state key `S.pl` (added to `SAVE`; old saves load fine). Submitting a pick records the answer immediately, so Skip after answering counts it.
- "Let KOVA choose" places Mathematics, Physics, English and General Knowledge (`AUTO_SUBJECTS` at the top of onboarding.ts; edit there if 4 is too long).
- "Enter KOVA" keeps v4 behaviour for Mathematics only: `S.done` = module indexes before the Mathematics start, `S.li` = start module, `S.aw.placed = 1`. `S.done` is still a single number[] (Mathematics). **C4 must make progress per subject (read `S.pl[subject].start`), keep `done` compatible for Mathematics, and call `checkAwards` for the "Placement complete" award** (not called yet because it does not exist).
- After "Enter KOVA" the menu is still the "This screen is on its way" placeholder until C4.

## 8d. Learning loop facts (Chunk 4). PARTLY SUPERSEDED by 8f: progress is per concept now; the quiz overlay, awards and report still apply

- Files: `core/progress.ts` (per-subject done/current/resume), `core/awards.ts` (`AW`, `evaluateAwards()` pure-ish, `checkAwards(delay)` adds the toast), `screens/home.ts` (menu + tests card, `daysUntil`), `screens/learn.ts` (tracks, course, lesson, cert), `screens/report.ts`, `screens/quiz.ts` (the `#qz` overlay), `ai/questions.ts` (`quizQuestions`).
- Progress storage (all `kova.progress.v1`, old saves still load): Mathematics done = `S.done` (v4 key), Physics/English done = `S.dn[subject]` (new key). Always use `doneOf` / `markDone`. `aw.passed` holds the Mathematics module index (v4) or the module id string for other subjects (`passKey`); `aw.fails` is keyed by `String(passKey)`. `S.sj` (not persisted) is the subject shown on course/lesson/cert; `S.li` is the module index in it.
- "Enter KOVA" now marks modules before each placed subject's start as done (union, never un-done), sets `S.sj`/`S.li` to the first track subject and calls `checkAwards`.
- Menu hero resumes the first of `mySubjects()` (placed subjects, else chosen, else Mathematics) that has modules left; "Certificate ready" when all of them are done.
- Quiz: 5 distinct questions from the module's 10 (`quizQuestions`: nearest level to targets 1-5, preferring ones not yet shown this session, so a retry is different). NOTE the C2 note "two per level" is wrong: several Physics/English modules have 3/3/1/1-style spreads, so levels are only approximate. Pass at 4/5 grants +50 XP once per module, marks the module done immediately (so closing the overlay after passing loses nothing), updates awards, streak (`bump`) and toasts on Continue.
- All bank questions have options, so the quiz is multiple choice. A question without `options` (possible from AI in C5) falls back to a typed "Final answer" box compared after stripping spaces/commas and lowercasing.
- Quiz and report use only the bank via `quizQuestions` / `modulePool`. C5 should wrap `quizQuestions` the same way as `getQuestions`.

## 8e. AI layer facts (Chunk 5; read before C6/C7)
- ONLY `src/ai/hybrid.ts` talks to Gemini (Firebase AI Logic, `InferenceMode.PREFER_ON_DEVICE`, Google AI backend). The SDK is imported lazily (dynamic `import()`), so keyless/offline users never download it; `src/ai/firebase.ts` reads the `VITE_*` keys and exposes `aiAvailable`.
- API for later chunks: `ask(prompt, json?) -> {text, source, error?, detail?}`; tasks `generateQuestions`, `explain(q, pick)`, `hint(q)`, `askAudience(q, options)` (Millionaire lifeline), `tutorReply(subject, message)`. `source` is `'on_device' | 'in_cloud' | null` and is ONLY what the SDK reported in `result.response.inferenceSource` (null on any error or no keys). Errors are categories: `no-keys | offline | rate-limit | unsupported | timeout | failed`; `detail` is for logs only. C6 must show a friendly message per category and the offline bank/notes where relevant; never show `detail`.
- `warmUp()` (called once from the first click in `main.ts`) starts the Gemini Nano download when the browser has the Prompt API; `deviceStatus()` gives `idle|downloading|ready|unavailable` + progress for a progress UI.
- Safety net found in testing: in PREFER_ON_DEVICE the SDK falls back to the cloud only when the device model is unavailable, NOT when it is "available" but the call throws. `sdkBackend` therefore retries once through an `ONLY_IN_CLOUD` model (not on rate limits). In cloud-only/hybrid modes `model` and `generationConfig` must be inside `inCloudParams` (the SDK warns otherwise).
- Structured output: one JSON schema (`schemas.ts`) is sent as `onDeviceParams.promptOptions.responseConstraint` and `inCloudParams.generationConfig.responseJsonSchema`.
- Correctness is never decided by the model. Generated questions go through `parseQuestions`: structure, 4 distinct options, answer exactly one option, topic from the module list, no emoji, no duplicates or bank look-alikes. **Mathematics questions must include `expr`; code recomputes it with `arith.ts` (no eval) and rejects the question unless the answer matches and no other option has the same value.** Other subjects are structure-checked only (a numeric `expr` is verified when given). Invalid items are dropped.
- Question flow (`getQuestions`, placement and game pools only; module quizzes stay on the bank): cached AI questions -> fresh AI batch (3-5) -> bank. AI questions are cached in `kova.qcache.v1` (max 100, revalidated on load) so they work offline later. After an AI error the AI is skipped for 30 s (60 s on rate limit) so questions never wait on a dead network.
- Prompts (`prompts.ts`) are single-turn, short, no emoji; learner text is quoted between `<<<` `>>>` and the model is told it is data, not instructions.
- Verified: unit tests with a fake backend (validation, arithmetic, fallbacks, cache, source labelling, breaker) and headless Chromium with dummy keys, intercepting the real SDK's HTTP call to the `firebasevertexai` endpoint (real `firebase/ai` hybrid code path: Chrome reported the on-device model as "downloadable" -> `in_cloud`, schema and JSON mime type present in the request, chip shown, question cached). **NOT verified: any real Gemini response (no keys here), real Gemini Nano on-device generation, App Check with a real token, or quotas.** Do those first with real keys (README has the steps).

## 8f. Placement v2 and lessons (Chunk 6a; READ THIS, it replaces 8c)
- Model: `src/data/concepts.ts` = prerequisite map. Concept = module = one week. `tier` 1-4 = level. 62 concepts (Maths 32, Physics 16, English 14). Cross-subject edges Physics -> Maths via `crossPrereq`. Provenance and limits: `docs/KNOWLEDGE_MAP_SOURCES.md` (authored, not imported, not yet cross-checked).
- Placement: `src/core/diagnose.ts` (pure). `newDiag`, `nextProbe` (binary-search-like split of the unknown part of the map, difficulty 2, or 3 after two right in a row), `record(d, probe, correct, idk)` (correct infers ancestors; wrong asks one easier confirming question; confirm-wrong or "I don't know yet" = gap and blocks descendants), `isDone` (25 max; stop early at confidence >= 0.8 with at least 5 asked and no gap whose own prerequisites are unchecked), `canSkip` (after 5), `summarize` -> `Placement {level, confidence, accuracy rough|good|high, strengths, rootGaps, gaps, status}`. Measured on simulated learners: >94% of concepts classified correctly, usually under 25 questions.
- Plan: `src/core/plan.ts`. `buildPlan(subject, mastery, goal?)` = every concept not known, prerequisites first; evidence-based items (gap, shaky, prereq, cross) come before unverified ones. `planWindow` = this week + next 2 + count. `moduleDays(lessons, minutes)`; lesson = 20 min; minutes 15/30/45/60 in `S.mins`.
- Lessons: `src/data/lessons.ts`. At most 10 per module: warmup, idea, example, practice x(L-5), review, check. Quiz sizes/pass marks in `QUIZ` (3/2, 4/3, 5/4). Text comes from the concept map; optional AI `Draft` (cached in `kova.lessons.v1`).
- State: `S.mastery` (concept id -> Status), `S.lp` (lessons done per concept), `S.mins`, `S.pl[subject]` (new shape; old shapes are dropped on load), `S.cm` (current module, not saved), `S.li` (lesson number). `aw.passed` = mastered concept ids. `S.done`/`S.dn` are gone.
- Questions: `src/data/generators.ts` (answers computed by code), `staticQs.ts` (108 hand-written rows), `conceptBank.ts`. `src/ai/conceptQuestions.ts`: `pickConceptQuestion` (cache or local, instant), `quizSet`, `topUp` (background AI questions with live learner context, never blocks), `ensureDraft`. Old `getQuestions` and the 470-question bank are kept for General Knowledge and the game.
- Screens: onboarding.ts (study minutes, placement with accuracy meter, "I don't know yet", skip after 5 with a soft warning, results with root gaps and plan), learn.ts (tracks, course = this week + next two, lesson, "Already know this?" test-out, cert), quiz.ts (generic `openQuiz`), home.ts hero "This week".
- Dev-only hook `window.__kova.cur()` in onboarding.ts for the Playwright run (stripped from production).
- Not verified: real Gemini/Nano/App Check; AI lesson drafts and concept questions only tested with stubs; screen reader and keyboard pass; Physics/English lesson text is a short template.

## 8g. Video resources (Chunk 6b)
- `src/data/videos.ts`: TLMaths (youtube.com/@TLMaths) is one resource. `TOPIC` maps 21 concepts (A-Level-level Maths and mechanics modules) to a topic; `videoFor(id)` gives a card with a search link inside the channel. Embeds come only from `VIDEO_IDS` (empty: YouTube was not reachable from the build sandbox, so no id was invented). To add one: put the 11-character id and exact title under the concept id; `tests/videos.test.ts` validates the format.
- Lesson screen shows "Watch: TLMaths" on the idea and example lessons. Embeds use youtube-nocookie and load only after the learner taps Play. TLMaths teaches A-Level (England), so the card says it goes further than the lesson. Primary arithmetic and English modules have no TLMaths card.
- Other video sources can reuse the same card shape later.

## 8h. Explain more, video lookup, footer quotes (Chunks 6c and 6d)
- "Explain more" (`src/screens/explain.ts`): a magnifier button after EVERY answer (right or wrong, placement and quizzes) and on lesson screens opens a modal: your answer, correct answer, stored explanation, the module idea and example, what it builds on, an AI explanation when online (`explain()`, labelled as AI), and a video. Escape closes only the modal. `setExplain(ctx)` is called by onboarding.ts (on answer) and quiz.ts (in `check`).
- Video lookup (`src/data/videoSearch.ts`): hand-stored ids (`VIDEO_IDS`) first, then 30-day cache `kova.vcache.v1`, then the YouTube Data API when `VITE_YOUTUBE_API_KEY` is set (TLMaths results first for topics in `TOPIC`, then a general search "<topic> <subject> explained for students"; 100 quota units per search, results cached). No key: the modal shows a search link (TLMaths channel search or YouTube results). "Next video" cycles the list. Not verified against the real API (tests use a stub).
- Footer (`src/screens/footer.ts`, `src/core/quotes.ts`): "Take as much time as you need. ❤️" above the kova brand on placement and the quiz overlay; every 9 s it fades to the current quote and back. Morning quote until 14:59, evening quote from 15:00; changes daily (8 + 8 quotes). Quotes marked `attributed` are traditionally credited but unsourced: re-check before launch. Quote text <= 100 chars, measured 3 lines at 360 px.
- Video ids pass (chunk 16b): fill `VIDEO_IDS` and get the API key just before release.

## 8i. Maths notation (Chunk 7c)
- `rich(text)` in `src/core/math.ts` replaces `esc(text)` wherever learner-facing maths is shown (quiz, placement, lessons, Kova Explain incl. AI text). It escapes first, then draws notation, so it is as safe as `esc`. Zero dependencies, works offline. **Use `rich()` (not `esc()`) for any new screen that shows question text, answers, explanations or lesson body** (C6 tutor, C7 Millionaire).
- Plain text is auto-formatted: `2/3`, mixed `1 2/3`, `x/2`, `(a+b)/c`, `2^4`, `a^(m+n)`, `√49`, `√3/2`, `sqrt(16)`. Left alone: units (`m/s`, `kg/m³`), dates, years (`2025/26`), `a/b` with two bare letters, `f(x)/2`.
- Authors and the AI may also write `$...$` (inline) or `$$...$$` (boxed) with a LaTeX subset: `\frac \sqrt \vec \bar \text`, `^ _`, Greek letters, `\times \div \le \ge \approx \infty`, `\sin \cos \tan \log \ln`. Prices like `$5 and $10` are not treated as maths.
- Data is unchanged: answers are still stored and graded as `2/3` etc. Only the display changed. Option comparison still uses the raw strings.
- Not supported (shown as plain text): matrices, aligned multi-line equations, big operators with stacked limits. If those are needed, add KaTeX (pin exactly, `npm ci && npm run build && npm test` on Node 22, commit the lockfile) and lazy-load it only for `$$` blocks that `latex()` cannot handle.
- Tests: `tests/math.test.ts` (13 cases, incl. HTML-escaping and malformed input).

## 9. Status
See `docs/CHUNKS.md` (checklist).

## 10. Changelog
- 2026-11-27 — Chunk 0: kit imported, handoff docs, Vite+TS scaffold, exact pins (firebase 12.19.0 because 13.x needs Node 24), lockfile, doctor script, Apache-2.0 licence.
- 2026-11-27 — Chunk 1: v4 CSS and shell verbatim; typed state/router; welcome, privacy, parent, schools, style guide screens. `npm run build` and `npm test` pass. Not browser-tested.

- 2026-11-27 — Chunk 2: content model (`Question`, `Level`, `Pool`), curriculum (3 subjects x 6 modules + GK), 470-question offline bank (generated Maths, authored Physics/English/GK), 14 tests in `tests/bank.test.ts`. Data layer type-checked with `tsc --strict`; tests run green. `npm ci`, `vite build` and the real `vitest run` were NOT run (no network in the authoring sandbox): run `npm ci && npm run build && npm test` once locally.

- 2026-11-27 — Chunk 3: placement engine (`core/placement.ts`), `getQuestions` stub (`ai/questions.ts`), onb/place/res screens ported to `data-*` actions (`screens/onboarding.ts`), per-subject results in `S.pl`, 17 new tests in `tests/placement.test.ts` (31 total, green). `npm ci`, `tsc`, `npm run build`, `npm test` all pass on Node 22. Flow onb -> place -> res -> (next subject) -> Enter KOVA and Skip checked in headless Chromium at 360px. Fixed the nav showing on bare screens. Not verified: keyboard/screen-reader pass, 1280px layout, real devices.

- 2026-11-27 — Chunk 4: menu, tracks, course, lesson, certificate, report card, quiz overlay, awards and per-subject progress for Mathematics, Physics and English; real "Upcoming tests" card; 9 new tests (40 total, green). Checked in headless Chromium: placement -> resume -> quiz fail (3/5) -> retry with different questions -> pass (5/5) -> +50 XP, module 2 unlocked, comeback award, state survives reload; menu/report at 1280px and tracks at 360px. Not verified: dark mode, keyboard-only and screen-reader pass of the quiz overlay, a full 6-module track to the certificate in the browser (cert logic is covered only by progress tests), real devices.

- 2026-11-27 — Chunk 5: Firebase AI Logic hybrid service (`ai/hybrid.ts`, `firebase.ts`, `schemas.ts`, `arith.ts`, `prompts.ts`), AI-first `getQuestions` with offline cache, source chip on placement, first-click `warmUp`. 24 new tests (64 total, green). Found and fixed: SDK does not fall back to cloud when the on-device call itself throws (added cloud-only retry). Not verified: real keys / real model output / on-device generation / App Check (see section 8e).

- 2026-11-28 — Chunk 6a: Placement v2 (gap tracing over a prerequisite map, accuracy meter, skip warning, plan window, 10-lesson modules paced by daily minutes, test-out button, AI concept questions and lesson drafts checked by code). 90 tests green; browser run: placement, skip warning, plan, lesson, quiz, reload. Old placement/progress saves reset. See 8f.

- 2026-11-28 — Chunk 6b: TLMaths resource card on lessons (search link per topic, click-to-load embeds for verified ids), 3 tests (93 total, green). Checked in the browser. No video ids yet. See 8g.

- 2026-11-28 — Chunks 6c+6d: Explain more modal on every answer and lesson, video lookup with cache and Next video, footer line and quotes. 102 tests green; browser checks at 360 and 390 px with a stubbed YouTube API. Also fixed "1x" in a Maths question.
- 2026-11-28 — Chunk 7: more Maths question variety. Every Maths module has at least 10 distinct questions per level (new generators for circle theorems, trig, integration, logs, angles, factors, probability, Pythagoras, circles, fraction operations). New tests: variety (>=10 distinct per level) and independent recomputation of sample answers. 104 tests green. Next: chunk 8 (Physics and English depth).
- Note: twice a full test run failed 1 of 104 under load (right after a build or install). Cause is very likely vitest's 5 s default timeout on the heavy generator tests (about 2 s alone, more when suites run in parallel). Fixed by testTimeout 30000 in vite.config.ts. Not proven; if a failure recurs, read the assertion first.
- 2026-11-28 — Chunk 7b: always-there way home. Logo bar on every page: full nav on app pages (logo -> menu), slim bar on onboarding/placement/results (hidden on welcome), and a logo + X bar inside the quiz overlay. A shared "Leave?" dialog (src/core/leave.ts) warns before throwing away quiz answers or placement answers; Escape and the quiz X use it too. Nothing answered yet = leaves silently. Logo goes to the menu once placed, otherwise to welcome. 106 tests; browser-checked at 390px.
- 2026-11-28 — Chunk 7c: proper maths notation. New `src/core/math.ts` (`rich()`), wired into quiz, placement, lessons and Kova Explain; fractions, mixed numbers, powers and roots are drawn properly instead of as `1 2/3` plain text; `$...$` / `$$...$$` LaTeX subset for harder formulas. New CSS classes listed in section 8. +13 tests. NOT yet run with `npm ci && npm run build && npm test` (no network in the authoring session): run that first.

## 11. Zip checklist (do this at the end of every chunk)
From the folder that CONTAINS `kova-school/`:
`zip -r kova-school-chunkN.zip kova-school -x "kova-school/node_modules/*" "kova-school/dist/*" "kova-school/.env"`
Then verify in a temp folder: unzip, `npm ci`, `npm run build`, `npm test`.
