# PROMPT 1 — BUILD THE UI DEMO FIRST

You are Claude Code acting as KOVA SCHOOL's senior product designer and frontend engineer.

Read `CLAUDE.md` and every document in `docs/` before starting.

## Goal

Build a polished, complete, clickable UI prototype of KOVA SCHOOL MVP 1 FIRST. Do not integrate Firebase or real AI yet. The goal is to let the founder review the whole user experience in a browser before backend and AI work begins.

Use realistic fixture data. Any simulated AI output must be clearly isolated behind a mock service and marked as demo content in development. Do not label mock output as real on-device or cloud inference.

## Required screens

1. Welcome / entry:
   - KOVA branding and tagline.
   - Start Learning (Guest).
   - Continue with Google (disabled/configuration placeholder until Firebase phase; explain).
   - Parent / Guardian.
   - For Schools.
   - Language selector.

2. Onboarding:
   - Personal Learning.
   - School Learning: country, level, class/year, curriculum and subjects.
   - Exam Preparation: country, exam type, target date, subjects.
   - Personal subject selection: Maths, Physics, Chemistry, Biology, English, Computer Science.
   - "Let KOVA choose for me".

3. Placement:
   - One question at a time.
   - Progress bar.
   - Answer feedback.
   - Results with strengths, gaps and recommended track.

4. Dashboard:
   - Welcome.
   - XP, level and streak.
   - Daily task.
   - Multiple learning tracks.
   - Create track.
   - Upcoming tests.
   - Report card preview.
   - Weekly activity.
   - Continue learning.

5. Track detail:
   - Modules and progress.
   - Completed, available and locked states.
   - Clear next lesson.

6. Module player:
   - Watch & Learn tab with YouTube iframe fixture.
   - Find Another Video button.
   - Optional 1–5 star rating.
   - Reading Resources tab with notes/articles/PDF links.
   - Five-question quiz entry.
   - A higher-level example question that requires written working/photo.
   - Mobile tabs; desktop side-by-side or clear two-panel layout.

7. Quiz:
   - Exactly five questions.
   - Mix MCQ and at least one short-working/photo-required example at higher difficulty.
   - Score and feedback.
   - 80% pass rule.
   - Retry/remediation if below 80%.
   - Unlock next module if passed.

8. AI practice panel:
   - Explain my mistake.
   - Explain more simply.
   - Show another worked example.
   - Give me a similar question.
   - Upload/photo working UI with privacy warning.
   - Use mock responses only in this phase, visibly labelled as prototype behaviour.

9. Report card:
   - Overall KOVA score.
   - Subject performance.
   - Completed modules.
   - Strongest topics.
   - Topics to revise.
   - Recent progress.

10. Privacy and Safety page:
   - Guest-first explanation.
   - Child privacy and photo safety summary.
   - No public profiles or direct messages in MVP.

11. For Schools page:
   - Explain institutional value.
   - Contact email hibytemojo@gmail.com.
   - Mailto link with prefilled subject.

## UI quality

- Mobile-first, especially 360–390px width.
- Responsive tablet and desktop.
- Strong visual hierarchy and high-quality typography.
- Friendly, confident and modern.
- Consistent spacing, cards, buttons, progress, badges and states.
- Good empty/loading/error states.
- Accessible contrast, labels and keyboard navigation.
- Arabic RTL support.
- No generic template appearance.

## Functional prototype behaviour

- All main navigation works.
- Onboarding choices change the next screen.
- Placement answers affect a simple rule-based recommendation.
- Track cards navigate to track detail.
- Module cards open the module player.
- Video shuffle changes between different fixture videos for the same topic.
- Star ratings update local demo state.
- Resource tabs work.
- Quiz scoring is real and deterministic.
- 4/5 passes; 3/5 fails.
- Passing unlocks the next module.
- Retry resets the quiz with another fixture question set if available.
- XP, streak, progress and report card update.
- Track creation works locally.
- Language selector changes interface dictionaries.
- School contact opens the correct mailto link.

## Implementation

- Use TypeScript.
- Use a clean component structure.
- Create fixtures in a separate data directory.
- Use local persistence for prototype state.
- Do not invent working Firebase credentials.
- Do not invent YouTube video IDs. Use known verified sample IDs only, or show a polished placeholder if no verified ID is available.
- Keep the code ready for Firebase integration.

## Before finishing

1. Run the app.
2. Run lint/typecheck/build.
3. Fix all errors.
4. Test the full journey at mobile and desktop sizes.
5. Give the founder exact run instructions.
6. Summarize implemented screens and known gaps.
7. Do not proceed to Firebase/AI until the UI prototype is ready for review.
