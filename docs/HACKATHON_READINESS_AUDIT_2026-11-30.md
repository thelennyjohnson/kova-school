# KOVA SCHOOL — Hackathon Readiness Audit

**Audit date:** November 30, 2026. The app source was not changed. I restored `.env.example` from the Git index and updated this report locally; no commit, push, deployment, Firebase/Vercel setting change, or Devpost submission was made.

## GitHub, local work, and live site

The local branch is `main` at `19d453b` (`Ignore .vercel directory`). After fetching `origin`, local `HEAD` and `origin/main` were identical, with **0 commits ahead and 0 behind**. In other words, the latest changes described below are not pushed as commits; they remain in the local worktree.

There are staged asset/UI changes (including icons, music, SFX, and related UI wiring) and additional unstaged source changes. Some files have both staged and unstaged edits, so a future commit must be prepared from the complete intended diff, not just the index. New local work includes the voice modules and tests, the Firebase AI Logic model/photo/TTS changes, quiz-hint wiring, and a project-local Firebase agent skill. The local `.env` is ignored and untracked; the expected Firebase web config, reCAPTCHA site key, and YouTube API key variables were present locally. Their values were not displayed or copied into this report.

The tracked `.env.example` has now been restored byte-for-byte from the Git index. `git ls-files` confirms it is tracked, and both the staged and unstaged diffs are empty. `git check-ignore .env` confirms the local `.env` remains ignored; its values were not displayed.

The Vercel project metadata links this checkout to `kovaschool`, but a read-only retry of the production environment-variable listing failed: Node received `EPERM` while trying to access `C:\Users\howdy\AppData`. I could not verify production variable names or targets for `VITE_FIREBASE_*`, `VITE_RECAPTCHA_SITE_KEY`, or `VITE_YOUTUBE_API_KEY`; no environment values were exposed and no settings were changed.

The connected browser rendered `https://kovaschool.vercel.app/` and allowed the guest onboarding path. The live AI-status panel states “AI keys are not set in this build,” shows **0 on-device responses, 0 cloud responses, and 0 offline-bank uses**, and says the on-device model has not been downloaded. It reports an offline bank of 470 questions and stored lessons. It also labels cloud AI as Gemini 2.5 Flash Lite, unlike the current local model identifiers in this audit; this is evidence that the live build is stale, although the deployed commit could not be checked. A “Continue with Google” button is visible, but OAuth was not started and sign-in was not verified. The installed Chrome executable is version 158.0.8127.37; the connected in-app browser did not expose its own version, so this is not proof that the tested tab ran in that exact Chrome binary.

## What is already implemented locally

The central AI layer in `src/ai/hybrid.ts` uses Firebase AI Logic's `PREFER_ON_DEVICE` mode for ordinary prompts, initializes the device model from a user interaction, and reads the inference source from the SDK response. It has a cloud-only retry when an on-device attempt errors. This is the right general hybrid pattern for the contest's Web/Chrome category, but the required live proof is still missing: production reports that its AI keys are not set and the on-device model is not downloaded. The official web guide also requires App Check and calls for initializing the on-device model after a user interaction. [3] [4]

The current local cloud model identifiers are `gemini-3.5-flash-lite` for ordinary requests, `gemini-3.8-flash` for image input, and `gemini-3.8-flash-lite-tts` for generated speech. Firebase's current model catalog lists these IDs, including the TTS model, so the names themselves are not a blocker. Their presence in source does not prove the Firebase project, App Check, quotas, or production deployment are configured correctly. [3]

The tutor photo path is implemented locally. It downsizes a selected image in the browser and sends it as inline image input through Firebase AI Logic to the cloud multimodal model; it is not a Firebase Storage upload, and the source labels chat photos as not saved. Quiz hints are wired to the AI hint function with an offline lesson-text fallback. Voice mode has Gemini TTS with a browser `speechSynthesis` fallback and uses browser speech recognition for spoken quiz answers/navigation when that API is available. These features need a real browser smoke test before they are claimed as live or demonstrated.

The intended lesson-video flow is dynamic, not based on manually curated IDs. For a lesson topic, the app searches YouTube (trying the relevant TLMaths topic first where applicable), displays the first valid result, and lets the learner advance through the returned results with “Watch another video.” Results are cached for 30 days. An empty `VIDEO_IDS` map is therefore intentional. If there is no API key, the search fails, or it returns no videos, the app falls back to a YouTube search link. The local key is present, but production configuration and live search are not verified. Restrict the browser-visible YouTube key to the intended site referrers and YouTube Data API in Google Cloud.

I found no Firebase Authentication or Google sign-in implementation in `src`. Google sign-in and Firestore are optional Firebase products in the contest description, not baseline submission requirements. The app is currently designed to be guest-first. Adding sign-in at this point is lower priority than verifying the hybrid path and finishing the submission materials.

## Current local verification

`npm run doctor` passed again, reporting “environment looks good.” `npm run build` passed again: TypeScript checking completed and Vite 7.3.8 built the production bundle successfully.

The full suite command `npm test -- --testTimeout=90000` completed with exit code 0 when the process used `VITE_YOUTUBE_API_KEY=disabled`. This short sentinel is treated by the app as no usable key and prevents Vite from replacing a blank test-process value with the real value in the ignored local `.env`. The background runner preserved the exit code but not Vitest's summary, so this audit does not claim an exact total for that run. The isolated `tests/explain.test.ts` run passed **9/9**, and the slow `tests/concepts.test.ts` generator test passed **12/12** with a 90-second timeout.

The earlier default-timeout run was 216/218: the video test observed calls because Vite still loaded `.env`, and the many-seed generator exceeded Vitest's default 30 seconds. The controlled full-suite run is green with the sentinel and extended timeout; the unchanged bare `npm test` command has not been shown to pass with its default timeout/configuration.

## What the contest requires — and what it does not

The entry must be a functioning GenAI app using Firebase AI Logic, and the Web/Chrome category specifically calls for Gemini Nano 4 through Firebase AI Logic. App Check is required; the rules say debug tokens are accepted for submissions. The repository must be public, include an open-source license, and contain code that actually imports and calls Firebase AI Logic. The submission also needs a truthful project description, judging/testing access, and a public YouTube demonstration no longer than three minutes, in English or with English subtitles. If this is an existing app, the submission must explain what was built during the competition period and the existing app's core value. The hosted project URL is strongly encouraged. [1] [2]

The supplied contest page and rules list a deadline of **November 30, 2026 at 2:00 p.m. Pacific Time** (23:00 in Nigeria/WAT). At this report update, about **21 hours 37 minutes** remained. Do not leave the Devpost submission or video until the last minute. [1] [2]

A public learner-facing Google sign-in is **not** required. Embedded educational YouTube videos are also not a contest requirement. The required YouTube item is the short, public project demonstration video. Multi-platform apps receive strong consideration for the Grand Prize, but the official page says a strong single-platform app can still win; under this deadline, Android/iOS expansion would be a poor trade against testing and submission completion. Judging gives equal weight to technical implementation, design, potential impact, and idea quality. [1] [2]

The local `LICENSE` file is Apache 2.0, and `package.json` declares `Apache-2.0`. Before submission, verify that the GitHub repository is public and that GitHub visibly detects the license in the repository's About area, as the rules request. The repository link is the supplied `https://github.com/thelennyjohnson/kova-school`.

## Prioritized remaining work

1. **Stabilize the release candidate.** The template is restored and matches the index; doctor/build pass, and the full suite passes with the no-key sentinel and a 90-second timeout. Keep the sentinel and timeout conditions explicit in any release claim. If the default `npm test` command must be green without overrides, shorten or give the slow generator a test-specific timeout and isolate tests from `.env` loading.
2. **Prove the required hybrid experience in Chrome.** The production panel currently reports missing AI keys, an undownloaded on-device model, and zero inference counts. First make the intended Firebase/App Check configuration available in a new deployment, then record one on-device response, one cloud fallback, and the source counters. Also test photo-to-tutor, quiz hint, Gemini TTS/local speech fallback, and microphone interaction. The installed Chrome executable is 158.0.8127.37, but confirm the actual browser used for judging. Keep debug tokens out of GitHub and ensure the hosted domain is permitted by the chosen App Check provider. Firebase says AI Logic App Check is enforced and production apps need an appropriate attestation provider; contest rules separately accept debug tokens for judging. [1] [4]
3. **Verify Vercel production settings and deployment.** The CLI could not inspect production variables because of the local `AppData` permissions error, and the live build says its AI keys are unset. Verify production has the Firebase config, reCAPTCHA site key, and YouTube key for the dynamic lesson-video flow; confirm the reCAPTCHA allowed domain includes `kovaschool.vercel.app`; then test the newly deployed app itself. No Vercel settings or deployment were changed in this audit.
4. **Finish README and Devpost content.** Replace the live/GitHub placeholders, correct the stale Gemini 2.5 Flash Lite claims to the models actually used, describe photo/hint/voice/YouTube accurately, record only observed N2 results, resolve every `[ADD]` and `[CONFIRM]`, and explain the hackathon-period work honestly. Do not claim measured learning gains without learner testing.
5. **Record and submit the required demo.** Produce a public English YouTube video of at most 3:00, showing the real app functioning in the target Chrome environment. A compelling sequence is the root-gap diagnosis, a tutor response with a true on-device/cloud label, cloud fallback, and continued offline learning. Include the live test URL and public repository link in Devpost, then submit before the deadline.
6. **Defer Google sign-in unless it is essential to the product.** It adds configuration, account/data handling, privacy disclosures, and another live path to test; the contest does not require it. Spend the remaining time on actual hybrid evidence, working deployment, and the required public video instead.

## References

[1]: https://firebasehybridaihackathon.devpost.com/rules "Official BuildHybridAI 2026 rules"
[2]: https://firebasehybridaihackathon.devpost.com/ "Official BuildHybridAI 2026 challenge page"
[3]: https://firebase.google.com/docs/ai-logic/models "Firebase AI Logic supported models"
[4]: https://firebase.google.com/docs/ai-logic/hybrid/web/get-started "Firebase AI Logic hybrid inference for Web"
