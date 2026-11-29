# UPDATE CHUNKS (founder feedback, 2026-11-29)

Work ONE chunk per session. After each: `npm run build && npm test`, browser-check, update `docs/AI_HANDOFF.md` changelog, re-zip, stop. All UI reuses existing classes/tokens; list any addition under "Design additions" in AI_HANDOFF.

## U1. KOVA AI chat flow
- [x] Starter buttons ("Help me practice my worst topics", etc.) appear only on an empty chat. After one click they are gone for good: no starter row and no "New chat" row inside a running chat.
- [x] Sending a message must not jump the page. No scroll to the bottom of the page; keep the scroll position, keep focus in the input, and only bring the newest message into view if it is off screen.
- [x] New chat icon button in the page header (archive button added in U2).

## U2. Archived chats as a modal
- [x] Remove the big "Archived chats" card from under the chat.
- [x] Put an icon button (archive icon) beside the page title and subtext. It opens a modal (`.xm` / `.xd` classes) listing saved chats as plain text rows: title, topic, time. No icons on the rows.
- [x] Tapping a row expands it in place to show the conversation (accordion) with "Continue this chat" and "Delete". "Clear all chats" with confirmation at the bottom of the modal. Modal scrolls inside itself, never stretches the page.
- [x] Remove the separate `chatview` screen once the modal covers it.
- [x] Explain modal "Ask KOVA AI about this" still works from a quiz (test it).

## U3. Rotating placeholder, remove the benefits card
- [x] Delete the "How KOVA AI helps" card.
- [x] The message box placeholder types in letter by letter, holds, fades out, then types the next one. First-person phrases (e.g. "Help me practice for my coming test"). Stops while the learner is typing; respects reduced motion (then it just swaps phrases, no typing).
- [x] Layout of the AI page without the side card: single centred column.

## U4. Entry and leave flows
- [x] Welcome buttons read "Continue as guest" and "Continue with Google".
- [x] "Continue as guest" goes to the dashboard (menu) if the learner already has progress (placement taken); only a brand-new learner goes to placement.
- [x] Leaving the placement test goes to the dashboard when the learner already has an account/progress, and to the welcome page only for a brand-new learner.
- [x] Browser-check: new learner, returning learner, leave placement for both.

## Done
U1, U2, U3, U4 all done 2026-11-29 (see AI_HANDOFF changelog). Next: docs/NEXT_CHUNK.md (N2 real AI check, N3 ship kit, N4 demo script).
