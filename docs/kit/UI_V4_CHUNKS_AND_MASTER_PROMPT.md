# KOVA UI v4 — Chunk Plan and Master Prompt

Base file: `design/kova-ui-v4.html` (single-file HTML design, icon-only, light and dark themes). **v4 is the current main build.** Do not use v3.

## STATUS (checked against the uploaded v4 file, 2026-11-26)
| Chunk | Status | Notes |
|---|---|---|
| A. Colour + wording | MOSTLY DONE | Six section accents (`--c1..--c6`, with `--cNt` tints) exist; `DEV={labels:false,mockAI:true}` exists and hides the Prototype tag, inference chip and scripted-text notes. Leftovers go to Chunk G. |
| B. Certificate progress | DONE | "N modules left until your certificate", segmented bar, `cert` page, non-accredited wording. |
| C. Kova Explain modal | DONE (videos empty) | `getExplanation()`, `openX()`, focus trap, Esc, backdrop close, "Ask KOVA AI to go deeper". `VIDS` is empty, so the modal shows "Open on YouTube" search links until a human adds verified IDs. |
| D. Report card awards | DONE | 8 awards (14 levels) computed from saved counters; stats row; "Latest award" strip on the menu; unlock toast and pop animation. Progress now saved on the device (`kova.progress.v1`). Lessons tiers are 2/4/6 because the track has 6 modules. |
| E. AI Tutor home | DONE | "What would you like to study today?", three starters, chat thread + composer, `tutorReply(kind,text)` (mock), fixed-rule answer grading, working read-back/confirm. Chat lives in memory (`S.chat`, `S.chatId`, `S.chatTopic`). |
| F. Chat history on device | DONE | `kova.chats.v1` (max 50), autosave on every message, Archived chats list on the KOVA AI page, `chatview` route with Continue / Delete (confirm), Clear all (confirm). Photos saved as a flag only. |
| G. Polish + QA + handoff | **NEXT** | Includes the leftovers listed below. |

**Leftovers to fix in Chunk G:** page `<title>` still says "UI v3"; lesson text "Channel: sample"; "Curriculum: ... (sample)" wording; "SAMPLE GUARDIAN VIEW" card (fake data); fixed "Upcoming tests" entries are made-up (decide: remove, or make them real from the exam date the user entered); the Prototype tag element is still in the HTML (hidden), remove it when shipping.
**Human task, not for the AI:** supply verified, embeddable YouTube IDs for `VIDS[moduleIndex]=[{id,title,channel,lang}]`.
Rule for every chunk: **edit the existing file in small patches, never rewrite it.** One chunk per session. Stop at the end of each chunk and report.

## What v4 adds (from the founder's brief)
1. More colour on the menu, still subtle (green stays the action colour).
2. "Kova Explain" button after every answer, correct or wrong, opening a modal with the AI explanation and recommended videos.
3. Continue-learning card shows how many modules are left until the certificate.
4. Report card gets awards.
5. Remove all demo/prototype wording so the app feels ready to ship.
6. AI Tutor home: "What would you like to study today?" with three starter buttons.
7. Tutor chats saved on the device, with an Archived chats list and a conversation view.

## Chunks (do in this order)

### Chunk A — Colour system + wording clean-up (small)
- Add section accent tokens (light / dark), used only for icon chips, a thin top border and small badges. Never full-colour fills.

| Section | Light tint / accent | Dark tint / accent |
|---|---|---|
| My tracks (light purple) | #efe9fd / #6d4fd6 | #2a2146 / #b7a2ff |
| Report card (orange) | #fff0e0 / #c25e00 | #3a2812 / #ffab57 |
| AI Tutor (blue) | #e5f1ff / #1b6fd1 | #16304f / #7db8ff |
| Community (rose) | #ffe9f0 / #c2305f | #3d1a27 / #ff8fb0 |
| Privacy & safety (teal) | #dff6f4 / #0b7f78 | #123a37 / #5fd8cf |
| For schools (amber) | #fff6d6 / #946a00 | #3a3010 / #f2c94c |

- Green (#178a43 light, #3ecf72 dark) stays for buttons, progress and the Continue hero.
- Check text contrast is at least 4.5:1 in both themes.
- Remove visible demo wording: the "Prototype" tag and chip, "Demo date", "(demo)", "Demo text", "Video placeholder", "scripted" notes, the "Inference source: not connected" chip.
- Put the dev flags at the top of the script: `const DEV={labels:false,mockAI:true}`. With labels false nothing says demo. Keep the flag so a dev can turn labels back on.
- Replace demo dates with neutral content ("Fractions checkpoint · Fri").
- Never show an inference source (on-device or cloud) unless it was really read from the SDK.

### Chunk B — Continue learning + certificate progress (small)
- Hero shows "N modules left until your certificate" plus a segmented progress bar with one segment per module, and a small certificate icon.
- Wording: "KOVA Certificate of Completion". Do NOT say accredited, official or recognised. Add a small line: "A KOVA completion certificate, not an accredited qualification."
- When 0 left, the hero becomes "Certificate ready" with a View button (a simple certificate card, no PDF yet).

### Chunk C — Kova Explain button and modal (medium)
- Button "Kova Explain" with the bot icon in the quiz feedback bar after every answer, green or red.
- Modal (focus trapped, Esc, close button and backdrop click, returns focus to the button):
  1. Question, "Your answer" and "Correct answer".
  2. "Why" in 2–4 short steps, plus a "Common mistake" line.
  3. "Watch next": 2–3 YouTube iframes using `youtube-nocookie.com/embed/<id>`. Show title, channel and audio language. IDs must be human-verified. If an ID is missing or embedding fails, show a thumbnail-style card with an "Open on YouTube" link.
  4. Buttons: "Ask KOVA AI to go deeper" (opens the tutor with this question) and "Done".
- The explanation text comes from a function `getExplanation(question, pick)` that is mock now and swapped for Firebase AI Logic later. Never invent video IDs.
- The modal must not block finishing the quiz; closing returns to the feedback bar.

### Chunk D — Report card awards (medium)
- Awards grid with earned / locked states, a progress bar and an earned date. Starter set:
  - First lesson completed
  - Lessons completed (5, 10, 25 tiers)
  - Longest streak (3, 7, 30 days)
  - Perfect score (5/5)
  - Comeback (passed after a retry)
  - Curious mind (used Kova Explain 5 times)
  - Placement complete
  - Track finished
- Show "Longest streak" as a stat as well as an award. Keep a small "Latest award" strip on the menu player card.
- Award state is computed from saved progress, never hard-coded.
- Celebration: a small pop animation plus a toast when one unlocks (respect reduced motion).

### Chunk E — AI Tutor home (small)
- Title "What would you like to study today?" and a short sub-line. The three buttons:
  - "Help me practice my worst topics": starts from the weakest topics (placement gaps and missed questions).
  - "Help me practice for my test": uses the upcoming test or exam topics.
  - "Explain this working": opens upload-a-photo or paste-your-working, with the privacy note and a "confirm what was read" step.
- Below the buttons: a message box and the chat thread. Replies come from `tutorReply()` (mock now).
- Keep the photo privacy note and "AI is not the only judge of maths".

### Chunk F — Chat history on device (medium)
- Storage: `localStorage` key `kova.chats.v1` in this HTML (wrapped in try/catch and tolerant of empty storage). In the React app use IndexedDB instead.
- Schema: `{id,title,topic,createdAt,updatedAt,messages:[{role,text,ts}]}`. Keep the 50 most recent chats.
- Tutor page gets an "Archived chats" section: a row per conversation (title, topic, date, message count). Click opens a full conversation page with Back, "Continue this chat" and Delete. Add "Clear all chats" with a confirm step.
- Privacy line: "Chats are saved on this device only."
- Empty state for no chats.

### Chunk G — Polish, QA and handoff (small)
- Check at 360px and 1280px, light and dark, keyboard only, reduced motion. Fix bugs.
- Re-run the emoji scan (there must be none) and the JS syntax check.
- Update `docs/BUILD_STATUS.md` (done / left), then re-zip.
- Decide the port: React app next, or keep the HTML as the design reference.

## Credit-saving rules
- Patch with edit operations; never regenerate the whole file.
- Do one chunk per session. After each chunk, write 3 lines to BUILD_STATUS and stop.
- Reuse existing helpers (`I()` icon helper, `toast()`, `go()`, tokens). Do not add libraries.
- No screenshots, no long explanations. Report only what changed and what is still open.

---

# MASTER PROMPT (paste at the start of each session)

You are continuing KOVA SCHOOL's UI. Work on ONE chunk only.

**Read first:** `CLAUDE.md`, `docs/BUILD_STATUS.md`, `docs/UI_V4_CHUNKS_AND_MASTER_PROMPT.md`, and `design/kova-ui-v4.html`.

**Which chunk:** [WRITE THE CHUNK LETTER, e.g. "Chunk C"]. Do not start any other chunk.

**Product context:** KOVA is a free, mobile-first adaptive learning platform. The home is a video-game-style menu (Continue learning, My tracks, Practise with AI, Report card, Community notes, Privacy & safety, For schools). Structure is Coursera-like (syllabus, modules, lessons). Feel is Duolingo-like (gamified progression, friendly motion). Flow: Welcome (Guest, Google, Parent, Schools) → Onboarding (Personal / School / Exam) → Placement → Menu → Track → Lesson → 5-question quiz (pass at 4/5, never permanently locked) → Kova Explain → AI tutor.

**Design rules:**
- Icons only (outline, 24px, 2px stroke). No emoji anywhere.
- Primary green on white with a full dark theme. Use the section accents from the plan subtly (icon chips, thin borders, small badges), not full fills.
- 8px spacing grid, radius 12/16/24, Nunito, text contrast at least 4.5:1, visible focus ring, 44px touch targets.
- Respect `prefers-reduced-motion`. Mobile-first at 360px; desktop up to 1120px.
- Use only tokens and helpers already in the file.

**Product rules:**
- No visible "demo", "prototype", "placeholder" or "scripted" wording. Keep the internal `DEV` flags. Never display an AI inference source that was not read from a real SDK response.
- AI is never the sole judge of maths. Photos of working: privacy note and a "confirm what was read" step.
- The certificate is a KOVA completion certificate. Never claim it is accredited, official or recognised.
- Never invent YouTube IDs. Use only human-verified ones; otherwise show the "Open on YouTube" fallback card.
- Chat history and progress stay on the device. No data is sent anywhere in this phase.
- No new libraries. Keep it a single HTML file.

**How to work:**
1. Make small edits to the existing file. Do not rewrite it.
2. After editing: run the JS syntax check, scan for emoji, and click through the changed flow at 360px and 1280px in light and dark if a browser is available. Say clearly if you could not test something.
3. Update `docs/BUILD_STATUS.md` with what is done and what is left, and add a changelog line.
4. Reply with three short parts: what changed, what you could not verify, and the next chunk. Then stop.
