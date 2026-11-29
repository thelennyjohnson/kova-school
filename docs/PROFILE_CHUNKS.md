# PROFILE & POLISH CHUNKS (founder feedback, 2026-11-29)

**All P chunks done. Next: N2-N4 in `docs/NEXT_CHUNK.md`.**

Work ONE chunk per session. After each: `npm run build && npm test`, browser-check at 360px and 1280px (light and dark), update `docs/AI_HANDOFF.md` changelog, re-zip, publish a preview, update this file, stop.
Design rules for all of these: flat icons with NO tinted background tile or circle behind them; no card around everything (use spacing, dividers and lists); soft round shapes; existing tokens only. Record any new class under "Design additions" in AI_HANDOFF.

- [x] **P1 (done 2026-11-29). Orb avatar + profile header.**
  - `src/core/avatar.ts`: replace the face-with-skin avatar with a generated "orb" character: soft rounded blob body, pastel gradient from the seed, tiny face (eyes, mouth, blush), optional nubs (arms, ears, sprout). No skin tones, not fully human. Same seed = same picture. Tests updated.
  - Profile header (report page): the name has a small pencil icon at the end. Tap it, type, click away (or Enter) and it saves. A small "New picture" button sits directly under the picture. The separate "Type your name / New picture" card is removed.
- [x] **P2 (done 2026-11-29, includes the tracks card alignment fix). Report page: flat stats + order.** Longest streak / Total XP / Modules mastered / Game points: flat icons, no tinted background. Move "Overall KOVA score" up directly under the profile header, then "Your tracks".
- [x] **P3 (done 2026-11-29). Report page: structure, not cards.** Replace the card-per-section look with aligned sections (heading, hairline divider, content). "Strongest topics" and "Topics to revise" become ordered lists (numbered rows; stars for strongest), not chips in outlined cards. Awards grid aligned to the same rhythm. Check the same pattern on the menu profile card if it still looks boxed.
- [x] **P4 (done 2026-11-29). "AI can make mistakes" note.** In `src/screens/tutor.ts` (and anywhere else it shows) turn the `.warn` card into one line of small, muted text (`--mut`), no background, no border, no icon. Readable in light and dark.
- [x] **P5 (done 2026-11-29). Track page placement button.** Course screen (`src/screens/learn.ts`): if the learner has taken placement for this subject, the main button is "Continue track" and below it a secondary ghost "Retake placement" with a short warning ("Your progress in this track will be removed and you start again"), confirmed before anything is deleted. If not taken yet, show only "Take placement". Retake clears `S.pl[subject]`, that subject's `mastery` and `lp`.
- [x] **P6 (done 2026-11-29). Final pass.** Run the whole app at 360px and 1280px, light and dark, keyboard only, reduced motion. Fix leftovers. `npm ci && npm run build && npm test`. Final zip.
