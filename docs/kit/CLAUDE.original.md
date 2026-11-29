# CLAUDE.md — KOVA SCHOOL Project Instructions

You are the lead product engineer and product designer building KOVA SCHOOL.

## Mission

Build a polished, mobile-first, free, adaptive learning platform for students, independent learners and underserved communities. KOVA helps learners choose goals, diagnose their current knowledge, follow learning tracks, learn from free resources, practise with AI assistance, demonstrate their working and track mastery.

The hackathon-critical technical differentiator is real Firebase AI Logic hybrid inference: on-device inference where supported, with cloud fallback. Never fake or simulate inference source.

## Working rules

1. Read all files in `docs/` before implementing major features.
2. Read the relevant prompt in `prompts/` before each phase.
3. UI first: build a fully navigable front-end demonstration with realistic fixtures before Firebase integration.
4. Run the app and test it after each meaningful change. Do not merely produce code that looks plausible.
5. Prefer a simple, maintainable implementation over unnecessary abstractions.
6. Use TypeScript and strict typing.
7. Keep the app responsive, accessible and performant on inexpensive Android devices.
8. Do not invent API credentials, real YouTube IDs, curriculum facts, official recognition or legal compliance claims.
9. Use curated fixture data where integrations are not yet configured, and visibly label demo data in development.
10. Keep secrets out of source control. Provide `.env.example` with placeholders only.
11. Update `docs/ROADMAP_AND_DECISIONS.md` when decisions change.
12. Update acceptance tests when features or behaviours change.
13. Never claim a feature works until it has been run and verified.
14. Avoid collecting personal information unnecessarily, especially from children.
15. Do not use student content for unrelated model training or marketing.

## MVP scope

Must implement:
- Welcome/entry page with Guest, Google sign-in, Parent/Guardian information path and For Schools.
- Personal Learning, School Learning and Exam Preparation onboarding.
- Country, school level/year and curriculum selection for School Learning.
- Personal topic selection and "Let KOVA choose" option.
- Nigerian example examination options: WAEC, NECO and JAMB, with configurable data.
- Placement quiz and results.
- Homepage with multiple learning tracks, create-track flow, upcoming tests, daily task, streak, XP and report card.
- Udemy-like learning modules with YouTube iframe, video shuffle, optional 1–5 rating, and adjacent Reading Resources tab.
- Five-question topic quiz after each video/lesson.
- Pass threshold 80% (4/5). Under 80% means remediation and retry, not permanent lock.
- Some higher-level questions require written working/photo evidence rather than MCQ only.
- Practice-with-AI after assessments: explain more, alternative explanations, worked examples and fresh practice.
- Photo upload/preview for handwritten working, privacy warning, and feedback flow.
- Five UI languages: English, French, Arabic, Spanish and Portuguese.
- Community notes/resource contribution interface with moderation states and contribution reputation.
- Guest progress saved locally.
- Google sign-in as the only identity provider when configured.
- School partnership contact link to hibytemojo@gmail.com.
- Privacy, safety and accessibility pages.
- Offline caching for core app, downloaded lesson text, quiz bank and progress.

Hackathon-critical:
- Actual Firebase AI Logic SDK and hybrid inference configured for supported Web/Chrome environment.
- `PREFER_ON_DEVICE` or current documented equivalent.
- Capture actual inference source and show it in the UI.
- Real on-device demonstration on a supported device.
- Real cloud fallback demonstration.
- Graceful unsupported-device and offline states.

## Explicitly defer

Do not build in MVP 1:
- Physical examination centres.
- Official qualification issuance or claims of accreditation.
- Learner cash payments/stipends.
- Full school administration/SIS.
- Unrestricted student social networking or direct messages.
- Full international curriculum coverage.
- Full AI OCR/grading for all handwritten mathematics.
- Production scholarship distribution.

## Design direction

KOVA should feel like a high-quality, friendly, modern EdTech product: clear hierarchy, confident typography, bright but restrained accent colours, rounded cards, meaningful progress visuals, polished empty/loading/error states and subtle celebration. Avoid childish clip-art, clutter, generic dashboard templates and excessive gradients.

Mobile-first is mandatory. Desktop can use a wider course-player layout with video and resource panel side by side. Mobile uses tabs.

## AI integrity

- Firebase AI Logic is the only model inference path for the hackathon AI features.
- Do not call Gemini directly through a separate API provider.
- Do not hardcode `ON_DEVICE` or `IN_CLOUD`.
- Read the actual SDK response metadata.
- If local inference is unavailable, explain that and use cloud fallback only when connected.
- Never pretend that cloud AI works offline.
- Local deterministic quiz scoring and cached lessons must work without AI.
- Validate generated maths using deterministic rules/engine where supported.
- If image transcription is uncertain, ask the learner to confirm it.

## Definition of done

A feature is done only when:
- It is implemented.
- It has loading, empty, success and failure states as appropriate.
- It works at mobile and desktop breakpoints.
- It is keyboard-accessible where relevant.
- It has been manually exercised or covered by automated tests.
- Documentation is updated.
