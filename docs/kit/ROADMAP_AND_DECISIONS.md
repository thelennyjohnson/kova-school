# Roadmap and Decision Log

## Delivery phases

### Phase 0 — UI demo (first)
- Build all screens with fixture data.
- Complete onboarding, dashboard, tracks, module player, quiz, report card, privacy and school contact.
- Use mock AI responses clearly labelled as demo placeholders.
- Make the full journey navigable.
- Review visual design before backend work.

### Phase 1 — Functional learning core
- Placement engine.
- Track/module data.
- Five-question quizzes.
- Deterministic scoring and progression.
- IndexedDB persistence.
- Video shuffle and ratings.
- Reading resources.
- Report card and XP.

### Phase 2 — Firebase foundation
- Firebase project configuration.
- Google authentication.
- Firestore sync for eligible adult accounts.
- Security rules and App Check.
- Guardian workflow remains gated until verified consent is designed.

### Phase 3 — Hybrid AI
- Firebase AI Logic Web integration.
- Runtime local model capability checks.
- Actual inference-source reporting.
- Cloud fallback.
- AI explanation and practice generation.
- AI image working analysis with privacy protections.

### Phase 4 — Offline/PWA and hardening
- Service worker.
- Cached lesson content and quiz bank.
- Offline progress.
- Sync and error handling.
- Accessibility and mobile testing.

### Phase 5 — Hackathon packaging
- Public repo and licence.
- Deployment.
- Demo device validation.
- Three-minute video.
- Submission checklist.

## Explicit future product areas
- Physical test centres.
- Recognized certification through authorized partners.
- KOVA Opportunity sponsored learning support.
- School administration and institutional dashboards.
- More countries/curricula.
- Expanded community and teacher tools.

## Decision log

When changing a decision, add a dated entry:
- Date:
- Decision:
- Reason:
- Consequences:
- Docs updated:

## Current decisions
- Product name: KOVA SCHOOL.
- Initial platform: responsive web/PWA.
- Initial priority: mobile-friendly.
- Authentication: guest-first; Google only when sign-in is used.
- Main AI integration: Firebase AI Logic hybrid inference.
- Languages: English, French, Arabic, Spanish, Portuguese.
- Pass mark: 80% (4/5).
- School contact: hibytemojo@gmail.com.
- MVP excludes physical certification and cash rewards.

## Dated decisions
- Date: 2026-11-26
- Decision: Build in chunks; Chunk 1 is a UI-only demo. Progress is tracked in `docs/BUILD_STATUS.md`.
- Reason: Founder wants to review the UI before functionality; any AI must be able to resume.
- Consequences: Plain CSS and in-memory navigation for now (no Tailwind/Router yet); localStorage stands in for IndexedDB.
- Docs updated: BUILD_STATUS.md, README.md
