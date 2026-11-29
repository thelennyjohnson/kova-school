# Technical Architecture — KOVA SCHOOL MVP 1

## Recommended stack

Use a simple modern TypeScript web stack. Preferred default:
- React + TypeScript + Vite.
- Tailwind CSS or an equivalent consistent styling system.
- React Router.
- A lightweight state store (Context or Zustand; avoid unnecessary complexity).
- Firebase JS SDK.
- Firebase AI Logic Web SDK for hybrid inference.
- Firebase Authentication with Google provider.
- Firestore for synchronized data when signed in and consent conditions permit.
- IndexedDB for guest/local-first data.
- Service worker / PWA tooling for caching.
- Vitest and Playwright for tests.

Claude may choose a closely equivalent stack if the repository already has one. Explain the choice and update this document.

## High-level components

1. Presentation: welcome, onboarding, dashboard, track, lesson player, quiz, report card, privacy and schools pages.
2. Learning engine: curriculum catalogue, tracks, module graph, placement rules, quiz scoring, mastery and XP.
3. AI service: Firebase AI Logic wrapper, prompt templates, structured output parsing, inference source telemetry and graceful fallback.
4. Resource service: curated YouTube catalogue, reading resources and community submissions.
5. Persistence: IndexedDB for guest/offline state; Firebase for authorized cloud sync.
6. Safety: privacy notice, child-account restrictions, moderation states, secure image handling.

## Suggested directory structure

```text
src/
  app/
  components/
  pages/
  features/
    onboarding/
    placement/
    dashboard/
    tracks/
    lessons/
    quizzes/
    ai-tutor/
    resources/
    report-card/
    account/
    schools/
  data/
    fixtures/
    curricula/
    question-banks/
  lib/
    firebase/
    storage/
    i18n/
    validation/
  services/
    learning-engine/
    ai/
    resources/
    sync/
  types/
  styles/
public/
  icons/
  manifest.webmanifest
docs/
```

## Persistence strategy

Guest:
- IndexedDB for tracks, answers, progress, preferences and locally saved lesson data.
- Avoid localStorage for large or sensitive image blobs.
- Guest photos should be temporary and deleted after analysis/session unless explicitly saved.

Signed-in adult:
- Firebase Auth Google.
- Firestore sync for necessary learning records.
- Security rules restrict users to their own records.
- Do not expose personal learning records publicly.

Child:
- Do not enable cloud child account/profile sync until a guardian consent and verification workflow is implemented and reviewed.
- A guardian UI mock is not proof of consent.
- Do not collect child data just to make the demo work.

## Firebase configuration

- Use `.env.example` with placeholder Firebase project configuration.
- Keep config values environment-specific.
- Configure Firebase App Check for production services as appropriate.
- Set Firestore security rules and test them with the emulator.
- Do not put service-account credentials or private API keys in frontend code.
- Firebase web config is not a substitute for security rules.

## Hybrid AI service interface

Create one application service, e.g. `hybridTutorService`, with methods:
- `explainMistake(input)`
- `explainDifferently(input)`
- `generatePractice(input)`
- `recommendNextModule(input)`
- `analyseWorkingImage(input)` (cloud/compatible capability only, with explicit consent and privacy handling)

Each result should include:
- Parsed structured content.
- Actual inference source from Firebase SDK metadata, where provided.
- Model/task status.
- Error information if unsuccessful.

Do not invent metadata. If the SDK does not expose source for a particular request, show "Source unavailable" rather than guessing.

## Offline handling

- Cache app shell and static assets.
- Cache explicitly selected lesson text and question bank.
- Save progress transactionally in IndexedDB.
- Show online/offline indicator.
- Queue sync only for records that are safe and authorized to sync.
- Do not queue private photos indefinitely.
- YouTube embeds do not become offline merely because the page is cached.

## Maths validation

Use deterministic logic for supported answer types:
- Exact MCQ answer matching.
- Numeric answer comparison with defined tolerance.
- Simple algebraic equivalence using a suitable math library if needed.
- Unit-aware validation only when a domain-specific validator is implemented.

AI may interpret a student's working and explain it. It must not be the sole correctness oracle.

## Resource catalogue

Use curated fixture data first. Each video record:
- `id`
- `topicId`
- `youtubeVideoId`
- `title`
- `channel`
- `language`
- `level`
- `duration`
- `licenseOrSourceNote`
- `ratingAverage`
- `ratingCount`

Only use verified, embeddable IDs. Never fabricate IDs or claim a video is available without checking.

## Security and quality

- Validate all user input.
- Sanitize rendered user-contributed content.
- Use moderation status for notes.
- Apply Firestore rules and App Check where applicable.
- Add error boundaries and useful error states.
- Use accessibility labels and keyboard navigation.
- Avoid sending identity/profile data to AI prompts.
