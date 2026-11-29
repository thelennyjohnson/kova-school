# PROMPT 2 — FUNCTIONAL CORE, FIREBASE AND GOOGLE SIGN-IN

Read `CLAUDE.md` and all relevant docs.

The UI prototype has been reviewed. Now turn it into a functional application while preserving the approved design.

## Implement
- Firebase project initialization from environment variables.
- Google provider using Firebase Authentication.
- Guest-first access.
- Adult signed-in progress synchronization.
- IndexedDB local progress and offline persistence.
- Firestore data model and security rules.
- App Check setup guidance.
- Track creation and persistence.
- Placement scoring.
- Quiz attempts and mastery.
- Video ratings.
- Reading resources.
- Community contribution submission with pending moderation.
- Report card calculation.
- XP, streak and daily challenge.
- i18n for English, French, Arabic, Spanish and Portuguese.

## Child-account restriction
Do not enable cloud creation/sync of child profiles until a verified guardian consent process is implemented and legally reviewed. Google sign-in does not equal guardian consent. Keep Parent/Guardian as a clear, safe flow and do not fake consent verification.

## Offline
- Cache app shell and selected learning text.
- Cache question bank.
- Grade fixed quizzes locally.
- Persist local progress.
- Explain that YouTube streaming, cloud AI and community sync need connectivity.
- Do not claim cached YouTube embeds work offline.

## Security
- Add Firestore rules that deny public reads of private learning records.
- Users can access only their own records.
- Public resource catalogue contains only approved educational resources.
- Validate and sanitize community submissions.
- Never store secrets in the client.
- Provide `.env.example`.

## Verification
Run emulator tests where possible, unit tests, typecheck, lint and production build. Explain any Firebase console steps that the founder must complete manually. Do not claim cloud services work until tested with a real configured Firebase project.
