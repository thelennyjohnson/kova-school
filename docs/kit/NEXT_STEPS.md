# NEXT STEPS — how to keep building (read this first)

**Main build:** `design/kova-ui-v4.html` (single HTML file). Chunks A–F are done. **Do Chunk G next (the last design chunk).**
Full specs and master prompt: `docs/UI_V4_CHUNKS_AND_MASTER_PROMPT.md`. Product rules: `CLAUDE.md`.

## Paste this to start the next session (Chunk G)

You are continuing KOVA SCHOOL's UI. Work on ONE chunk only: **Chunk G, polish, QA and handoff.**

Read first: `CLAUDE.md`, `docs/NEXT_STEPS.md`, `docs/UI_V4_CHUNKS_AND_MASTER_PROMPT.md`, and `design/kova-ui-v4.html`.

Fix these known leftovers with small patches:
1. Page `<title>` still says "UI v3"; make it "KOVA SCHOOL".
2. Remove wording that sounds like unfinished sample content: lesson text "Channel: sample"; "Curriculum: Nigerian National Curriculum (sample)" (keep an honest limited-coverage note without the word "sample"); the "SAMPLE GUARDIAN VIEW" card on the Parent page (fake data: remove it).
3. The "Upcoming tests" card on the menu shows made-up entries. Replace with real data only: if the user chose Exam preparation and entered a date, show that exam and a days-left count; otherwise show a friendly empty state ("No tests added yet") with an "Add a test date" button that opens a small date picker saving to `S.f`.
4. Remove the hidden Prototype tag element and any dead code (`S.tmsg`, unused `DEV` branches) if safe. Keep the `DEV` flag object.
5. Fix any bug you find at 360px and 1280px, light and dark, keyboard only, and with reduced motion. Check the quiz overlay, Kova Explain modal focus trap, the awards grid and the KOVA AI page.
6. Run the JS syntax check and the emoji scan (there must be none).
7. Verify persistence by reloading: progress (`kova.progress.v1`) and chats (`kova.chats.v1`) must survive.

Do NOT invent YouTube IDs. `VIDS` stays empty until a human supplies verified, embeddable IDs; the "Open on YouTube" fallback is correct meanwhile.

Rules: small patches, never rewrite. Icons only, no emoji. Existing tokens and helpers only. No new libraries. Contrast at least 4.5:1.

Finish by updating `docs/BUILD_STATUS.md` (design track complete, list anything left) and writing `docs/PORT_PLAN.md`: a short plan for porting v4 into the real app (React/Vite from the earlier zips) and continuing the app track: persistence in IndexedDB, Firebase auth, Firestore sync, Firebase AI Logic with real inference-source display (replacing `tutorReply`, `getExplanation`, `photoReply`), PWA/offline, tests. Reply with three short parts (what changed, what you could not verify, the first port step), then stop.
