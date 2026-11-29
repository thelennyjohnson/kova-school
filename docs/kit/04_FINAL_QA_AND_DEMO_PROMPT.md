# PROMPT 4 — FINAL QA, DEPLOYMENT AND HACKATHON DEMO

Read all docs and inspect the entire repository.

## Audit
- Compare implementation against `docs/ACCEPTANCE_TESTS.md`.
- Mark each test pass/fail/not implemented.
- Fix broken navigation, empty states, layout defects and functional bugs.
- Test mobile and desktop.
- Test guest mode.
- Test Google sign-in if configured.
- Test offline cached lesson and quiz.
- Test actual Firebase AI Logic on-device inference on a supported device.
- Test actual cloud fallback.
- Verify inference source is real SDK metadata.
- Test photo privacy flow.
- Test that child cloud sync remains gated without verified guardian consent.

## Deployment
- Prepare production build.
- Add environment variable documentation.
- Add public README with setup instructions.
- Add an open-source licence selected by the founder (Apache-2.0 is a reasonable default if approved).
- Add screenshots and architecture diagram if possible.
- Do not commit secrets or personal learner data.
- Deploy to a stable HTTPS host.

## Demo video
Prepare a tight demo script of no more than the official allowed duration. Show:
1. Guest entry.
2. Placement quiz.
3. Personalized track.
4. Video and resources.
5. Quiz and wrong answer.
6. AI explanation and practice.
7. Photo working flow.
8. Real on-device inference.
9. Real cloud fallback.
10. Offline lesson and quiz.
11. Impact and school partnership vision.

## Final report
Provide:
- Deployed URL.
- Repository URL.
- Exact setup instructions.
- Firebase services configured.
- SDK versions.
- Tested browsers/devices.
- Real inference proof and how to reproduce it.
- Known limitations.
- Acceptance checklist results.
- Any manual steps still required from the founder.

Never say the app is fully functional or hackathon-ready if key integrations have not been tested.
