# KOVA SCHOOL

Free, adaptive learning that works on any device. Built for **#BuildHybridAI 2026** with **Firebase AI Logic hybrid inference**: prompts run on-device (Gemini Nano in Chrome) when available and fall back to the cloud when not. The app also works offline from a built-in question bank.

**Live app:** [kovaschool.vercel.app](https://kovaschool.vercel.app/)

**Status:** feature complete for the hackathon build (placement, lessons, KOVA AI tutor that knows the learner's gaps, Millionaire, report card, AI status panel, offline PWA). Production Cloud AI and on-device offline AI responses were verified on 2026-11-30. See `docs/NEXT_CHUNK.md` and `docs/AI_HANDOFF.md`.

## Run it
Needs Node 22 LTS (20.19+ works).
```
npm ci
cp .env.example .env     # Windows: copy .env.example .env  (then add Firebase keys)
npm run dev
```
Checks: `npm run doctor`, `npm run build`, `npm test`.

## Where Firebase AI Logic is used
`src/ai/hybrid.ts`: `getGenerativeModel(ai, { mode: InferenceMode.PREFER_ON_DEVICE })`; the inference source shown in the UI is read from `result.response.inferenceSource` (never guessed). With no keys, or when the AI fails, KOVA uses its offline question bank.

### Try it with real keys
1. Firebase console: create a project, add a Web app, enable **AI Logic** (Gemini Developer API), and enable **App Check** with a reCAPTCHA Enterprise score-based key for the app.
2. `cp .env.example .env` and fill in the values. For local dev register a debug token (App Check > Manage debug tokens) and put it in `VITE_APPCHECK_DEBUG_TOKEN`.
3. `npm run dev`, open in desktop Chrome, start placement (up to 25 adaptive questions). AI-written questions show an "On device" or "Cloud" chip. For Gemini Nano on-device, use a recent desktop Chrome with the Prompt API available (chrome://on-device-internals); the first click starts the model download.

## Works offline (PWA)
Open KOVA once with internet and it is saved on the device: it then opens without internet, and on Android or desktop Chrome a dismissible card on the Menu offers to install it (on iPhone it says "Tap Share, then Add to Home Screen"). The footer AI panel shows **Offline: ready / installed / not yet** from what is really in the browser's cache. Limits, stated plainly: YouTube videos and cloud AI still need internet, and the on-device AI works offline only if Chrome has already downloaded the model (Chrome keeps the model itself; KOVA saves the app code that starts it). The service worker is registered in production builds only, so `npm run dev` never caches. It never touches Firebase, Gemini or YouTube requests.

## Verified by automated checks (no API keys needed)
`npm ci && npm run build && npm test` pass on Node 22. In headless Chromium on the production build: the service worker saves all build files, the app reloads and runs with the network off, and 9 screens show no horizontal overflow at 360px and 1280px in light and dark. Script: `docs/qa/final_qa.py`. Demo script: `docs/DEMO_SCRIPT.md`.

## Verified with Firebase AI Logic
- 2026-11-30: a production tutor request returned a real **Cloud** response through Firebase AI Logic.
- 2026-11-30: on-device inference was verified offline on a supported desktop Chrome device.
- The app's source labels are read from the SDK's `inferenceSource` response metadata.

## Demo

[Watch the 3-minute KOVA School demo on YouTube](https://youtu.be/-nCg4GgBWgI)

## Deploy (Firebase Hosting)
1. Fill `.env` from `.env.example` (never commit it or put it in a zip).
2. `npm ci && npm run build && npm test`, then `npx firebase-tools login` and `npx firebase-tools deploy --only hosting` (`.firebaserc` points to project `kova-school`; change it if your project id differs). `firebase.json` already serves `index.html` and `sw.js` fresh and `/assets/**` as immutable.
3. Add the hosted domain to the App Check reCAPTCHA Enterprise key's allowed domains, or AI fails on the live site.
4. Open the hosted link once, check Lighthouse "installable", then test offline: DevTools > Network > Offline > reload.
5. Put the link at the top of this file and in `docs/DEVPOST.md`.

## Licence
Apache-2.0 (see `LICENSE`).
