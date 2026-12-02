# KOVA SCHOOL — Chunk plan (small, ordered, each fits one short session)

Rule: do the first unchecked chunk only. Each chunk lists scope, files and "done when". Always finish with `npm run build && npm test`, tick the box, add a changelog line in `docs/AI_HANDOFF.md`, re-zip.
Port rule for UI chunks: copy the exact markup/copy from `design/kova-ui-v4.html` (search the function name given), swap `onclick="x()"` for `data-go` / `data-a`, keep everything else identical.

- [x] **C0 Handoff + scaffold.** Pins, lockfile, doctor, licence, docs.
- [x] **C1 Shell + static screens.** welcome, privacy, parent, schools, guide; router, state, theme.

- [x] **C2 Content model + offline question bank (no UI).**
  Files: `src/data/types.ts`, `src/data/bank.ts`, `src/data/curriculum.ts`, `tests/bank.test.ts`.
  Types: `Question {id, subject, topic, level 1-5, q, options?:string[], answer, why, work?:boolean, source:'bank'|'ai'}`.
  Subjects: Mathematics, Physics, English (+ General Knowledge for placement/game). Modules per subject: Maths keeps the 6 v4 modules (Number sense, Fractions, Decimals, Percentages, Ratios, Algebra foundations); Physics and English get 6 modules each (author titles, minutes).
  Bank size targets: placement pool >= 8 questions per level 1-5 for Maths, Physics, General Knowledge, and >= 10 per level for English (so 15 never repeats). Module quizzes: >= 10 questions per module (quiz picks 5; retry uses different ones). Millionaire pool: >= 6 per level 1-5 per subject. Keep questions Nigeria-friendly and correct; mark `source:'bank'`.
  Done when: tests check every question has its answer inside its options, no duplicate ids, counts meet targets.

- [x] **C3 Placement engine + screens.** Port `onb`, `place`, `res`.
  Files: `src/core/placement.ts`, `src/screens/onboarding.ts`, `tests/placement.test.ts`.
  Engine (pure, unit-tested): staircase on level 1-5, start level 2; correct = +1, wrong = -1 (clamped). Stop when `asked == max` (10 for Maths/Physics/GK, 15 for English) OR early stop when `asked >= min` (6 for Maths/Physics/GK, 10 for English) and the last 4 levels span <= 1. Estimated level = rounded average of the levels of the last 4 asked weighted by correctness. Gaps = topics missed. Skip at any point: use answers so far; with 0 answers assign level 1.
  UI: keep v4 look. Progress bar = asked/max. Text: "Placement · question N of up to M · X left". Add a "Skip for now" `btn ghost` below the question. After Skip or finish, `res` shows Strengths, Gaps, recommended start module, and (for several subjects) one placement per selected subject in turn.
  Questions come through `getQuestions()` in `src/ai/questions.ts` (AI first, validated and cached, then the bank; done in C5).
  Done when: engine tests pass; flow onb -> place -> res -> menu works with the bank; skip works.

- [x] **C4 Menu, tracks, course, lesson, quiz, awards, report, cert.** Port `menu`, `tracks`, `course`, `lesson`, `report`, `cert`, quiz overlay (`startQ`, `ques`, `fin`, `conf`), `checkAwards`, `bump`.
  Files: `src/screens/home.ts`, `src/screens/learn.ts`, `src/screens/report.ts`, `src/screens/quiz.ts`.
  Make every screen work per subject (track list shows Mathematics, Physics, English tracks). Quiz takes 5 questions from the module's bank and pass at 4/5. Keep `kova.progress.v1` keys compatible. Replace the fixed "Upcoming tests" card as in the original kit's Chunk G (real exam date + days left, otherwise "No tests added yet" with an "Add a test date" button).
  Done when: a full lesson -> quiz -> pass -> next module unlock -> award toast loop works for all three subjects, and progress survives reload.

- [x] **C5 Firebase + hybrid AI service (the hackathon core).**
  Files: `src/ai/firebase.ts`, `src/ai/hybrid.ts`, `src/ai/prompts.ts`, `src/ai/schemas.ts`, `src/ai/questions.ts`, `tests/schemas.test.ts`.
  - `firebase.ts`: init app from `import.meta.env`, App Check (`initializeAppCheck` with `ReCaptchaV3Provider(VITE_RECAPTCHA_SITE_KEY)`; in dev set `self.FIREBASE_APPCHECK_DEBUG_TOKEN = VITE_APPCHECK_DEBUG_TOKEN` before init). If keys are missing, export `aiAvailable = false` and everything falls back to the bank.
  - `hybrid.ts`: `getAI(app, {backend: new GoogleAIBackend()})`, `getGenerativeModel(ai, {mode: InferenceMode.PREFER_ON_DEVICE})`. On-device requires a user gesture: call `initializeDeviceModel()` from the first click handler per the docs (https://firebase.google.com/docs/ai-logic/hybrid/web/get-started). Return `{text|json, source: result.response.inferenceSource, error?}`. `source` is ONLY what the SDK reports (`ON_DEVICE` or `IN_CLOUD`); on error or no key return `source: null`.
  - Tasks (single-turn, short prompts): `generateQuestions(subject, level, topic, n)` (JSON schema output, validated), `explain(question, pick)`, `hint`, `tutorReply`, `askAudience` (Millionaire lifeline).
  - Validation: parse JSON, check shape with a hand-written validator, check answer is inside options, reject duplicates, for arithmetic questions recompute the answer with a safe evaluator. Any failure -> offline bank question. Treat user text as untrusted; never render model output as HTML (`esc`).
  - Cache generated questions in `localStorage` (`kova.qcache.v1`, max ~100) so they work offline later.
  Done when: with keys, a placement question and a Kova Explain call return real SDK `inferenceSource`; without keys the app still works.

- [x] (built 7d, needs browser check) **C6 KOVA AI tutor + Kova Explain wired to AI.** Port `tutor`, `chatview`, chat history (`kova.chats.v1`), `openX`/`getExplanation`, `tutorReply`, photo working flow.
  Files: `src/screens/tutor.ts`, `src/screens/explain.ts`.
  Replace the mock `tutorReply`, `getExplanation`, `photoReply` with `src/ai/hybrid.ts` calls; answers still graded by fixed rules. Show inference source chip under each AI reply (only when `source` is non-null; see open question 2). Handle: model downloading, unsupported browser, offline, rate limit -> friendly message plus offline explanation from the bank's `why`.
  Done when: tutor chat works on desktop Chrome with on-device model AND via cloud fallback; archived chats still work.

- [x] (built 7d, needs browser check) **C7 Millionaire minigame + game points.**
  Files: `src/game/millionaire.ts`, `src/screens/game.ts`, `tests/millionaire.test.ts`.
  15 questions with levels rising 1-5 (3 per level), prize ladder in "points", safe havens after Q5 and Q10, lifelines: 50:50, Ask KOVA AI (hybrid hint), Skip. Subject picker: Mathematics, Physics, English, General Knowledge. Questions from `getQuestions()` (AI first, bank fallback). Game points saved as `gp` in progress and shown on the report card as a stat; game points also add small XP (e.g. 1 XP per 100 points, cap per day). Use existing classes (`.opt`, `.pb`, `.card`, `.chip`, `.foot`).
  Done when: a full game can be played offline (bank) and online (AI) and points persist.

- [ ] **C8 (optional) Google sign-in + Firestore sync.** Enable the disabled "Continue with Google" button; Firestore rules restricting users to their own doc; guests unchanged. Skip if time is short.

- [ ] **C9 Ship.** PWA/offline basics (cache app shell), Firebase Hosting deploy (`firebase.json`, `npm run build` -> `dist`), README (what it is, how Firebase AI Logic is used, setup, link to hosted app), 3-minute demo script run-through, Devpost text, final QA at 360px and 1280px, light/dark, keyboard, reduced motion. Final zip.

## Demo script (3:00, English)
0:00 problem (learners with gaps and unreliable internet) -> 0:20 guest start, pick Maths + Physics + English, adaptive placement with "questions left" loader and Skip -> 0:50 generated questions (show the source chip: On device) -> 1:20 lesson, quiz, wrong answer, Kova Explain -> 1:45 force cloud fallback (e.g. model not available) and show chip: Cloud -> 2:05 Millionaire minigame with 50:50 and Ask KOVA AI -> 2:35 offline: turn off Wi-Fi, quiz still works from bank/cache -> 2:50 impact line and repo/URL.

## Devpost description skeleton
Problem; Solution (adaptive placement, tracks, AI tutor, minigame); **How we use Firebase AI Logic** (PREFER_ON_DEVICE hybrid, `inferenceSource` shown to the user, structured JSON output, App Check, offline fallback bank); Impact (free, private on-device, works offline in low-connectivity settings; do not claim measured impact); What we built during the submission period.


## Later chunks (6a onward)
The live chunk plan (6a to 17) is kept in the founder's Docs file "KOVA SCHOOL: build plan in small chunks". Chunk 6a (Placement v2) is done: see AI_HANDOFF section 8f. The staircase placement described above was replaced.

- 7b (done): home link and leave-warning on every page, including quizzes and placement.
- 7c (done, needs `npm test` on your machine): maths notation. Stacked fractions, powers, roots and a `$...$` LaTeX subset via `src/core/math.ts` (`rich()`).
- 7h (done): replace fire streaks with planting streaks and activity-grown trees in KOVA Park; preserve the supplied game design, count only visible/recently active app time, and add icon-only social sharing from the park photo.
- 7i (done): compact the language picker to centered, one-row language names with right-aligned country flag icons; keep incomplete translations disabled and group Spanish, Chinese and Hindi under "Coming soon".
- 7j (done): hide “I don’t know yet” in placement feedback after the learner selects the correct answer.
