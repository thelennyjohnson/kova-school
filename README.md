# KOVA SCHOOL

Free, adaptive learning that works on any device. Built for **#BuildHybridAI 2026** with **Firebase AI Logic hybrid inference**: prompts run on-device (Gemini Nano in Chrome) when available and fall back to the cloud when not. The app also works offline from a built-in question bank.

**Status:** in progress. See `docs/AI_HANDOFF.md` and `docs/CHUNKS.md`.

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

## Licence
Apache-2.0 (see `LICENSE`).
