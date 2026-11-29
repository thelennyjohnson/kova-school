# CLAUDE.md — KOVA SCHOOL (read first, every session)

Any AI agent continuing this project: read this file, then `docs/AI_HANDOFF.md`, then work ONE chunk from `docs/CHUNKS.md`.

## What this is
KOVA SCHOOL: a free, mobile-first adaptive learning app for the **#BuildHybridAI 2026** hackathon (Firebase AI Logic hybrid inference, Web/Chrome). Deadline: **Nov 30, 2026, 2:00 pm PST** (= 11:00 pm Nigeria time).

## Non-negotiable rules
1. **The design is final.** `design/kova-ui-v4.html` is the visual and copy source of truth. `src/styles/kova.css` is that file's CSS, verbatim. Do not restyle, rename, reword or re-lay-out. If new UI is unavoidable, reuse existing classes and tokens only, and list it in `docs/AI_HANDOFF.md` under "Design additions".
2. Stack: Vite + TypeScript (strict), **no UI framework**. Screens return HTML strings (same markup as v4). No inline `onclick`: use `data-go`, `data-a`, `data-change`, `data-toast` (see `src/core/router.ts`).
3. Dependencies are pinned exactly. **Never** add or upgrade a package without running `npm ci && npm run build && npm test` on Node 22 and committing `package-lock.json`. Do not use caret ranges.
4. AI = Firebase AI Logic only (`firebase/ai`, `InferenceMode.PREFER_ON_DEVICE`). Never call Gemini any other way. Never hardcode or guess the inference source: read `result.response.inferenceSource`.
5. The app must work with no keys and offline using the offline question bank. AI is an upgrade, never a requirement.
6. Maths/answer correctness is decided by fixed rules, never by the model.
7. Icons only, no emoji. Guests: no personal data collected. Photos never leave the device unless the learner consents in the UI.
8. Work in small patches. One chunk per session. End each chunk: `npm run build && npm test`, update `docs/AI_HANDOFF.md` (status + changelog), re-zip with `npm run pack`-equivalent steps in `docs/AI_HANDOFF.md`, stop.
