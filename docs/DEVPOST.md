<!--
DEVPOST DRAFT. Paste each section into the matching Devpost field.
Before you submit, search this file for "[CONFIRM]" and "[ADD]" and resolve every one.
Rule: only claim what you actually saw run. Remove any sentence you did not verify.
-->

# KOVA SCHOOL

**Free learning that finds the one gap behind your wrong answers, then teaches it. It keeps working when the internet does not.**

## Inspiration (the problem)

Many learners in Nigeria are not stuck on today's lesson. They are stuck on an idea from two years ago that nobody noticed they missed. A student who gets a decimals question wrong may really have a gap in place value, and a tutor, a video or a quiz that only repeats decimals will never fix that.

Two other things make it harder. Data is expensive and unreliable, so cloud-only tutors are out of reach for many families. And a child's questions to an AI are personal: a shared family phone is not a place to send every confused thought to a server.

**Who it is for:** a primary or secondary school learner in Nigeria, studying for school or for exams such as WAEC, often on a limited data plan and a shared device. [CONFIRM: wording of audience. Add one real quote from a real learner here if you get one: [ADD]]

## What it does

KOVA SCHOOL is a free, mobile-first adaptive learning app. It runs in the browser; nothing to install and no sign-up (guests collect no personal data).

1. **Placement that finds the root gap.** A short adaptive test walks a prerequisite map of 62 concepts (32 Mathematics, 16 Physics, 14 English). A correct answer lets KOVA infer the prerequisites are understood. A wrong answer triggers one confirming question, then KOVA searches downward to the earliest concept where the chain breaks. The learner sees their strengths and the root gap, not just a score.
2. **A personal track.** Each concept is a short module (lessons, a worked example, curated video, a quiz). The track starts at the root gap.
3. **KOVA AI, the tutor.** Explains why an answer is right and the most likely mistake, answers free questions in a guiding style (it does not just hand over homework answers), and writes extra worked examples.
4. **Millionaire-style game.** Practice with AI-written questions and an "Ask KOVA AI" lifeline, with points on the report card.
5. **Works offline.** A built-in bank of 470 questions and stored lesson text means the app is fully usable with no keys and no connection. AI is an upgrade, never a requirement.
6. **Focus music, no downloads.** A profile menu lets learners pick House, Classical (Pachelbel's Canon) or Nature sound, or mute. All three are generated in the browser, so they cost no data and work offline.
7. **Install it and learn offline.** KOVA is a PWA: after one visit it opens without internet, can be added to the home screen, and the AI status panel shows "Offline: ready / installed / not yet" from what is really saved on the device. Honest limits: YouTube videos and cloud AI still need internet, and the on-device model works offline only if Chrome has already downloaded it.

## How we use Firebase AI Logic

Every model call goes through one file, `src/ai/hybrid.ts`, using the Firebase AI Logic web SDK (`firebase/ai`) with `InferenceMode.PREFER_ON_DEVICE`:

- **Hybrid inference.** When Chrome has Gemini Nano available, KOVA's prompts run on the device. When it does not (most phones, older browsers, model not downloaded), the same call falls back to the cloud (Gemini 2.5 Flash Lite). The learner does not have to choose.
- **Honest source labels.** Each AI answer shows an "On device" or "Cloud" chip read from `result.response.inferenceSource`. We never guess or hardcode it.
- **AI status panel (footer).** A button at the bottom of every screen opens a panel with the active source, the on-device model download progress, a live count of answers written on the device versus in the cloud, average speed for each, a per-feature breakdown, and how often KOVA had to use its offline bank. It is a visible, measurable view of hybrid inference.
- **Structured output on both paths.** Question and lesson generation use a JSON schema: `responseConstraint` for the on-device model and `responseJsonSchema` for the cloud model, so both paths return the same shape.
- **Safety net.** The SDK falls back to the cloud when the device model is unavailable, but not when it is "available" and then fails. We catch that case and retry in the cloud, with a timeout and a pause after repeated failures, so a learner never sees a spinner forever.
- **The model never decides what is correct.** For maths, the model also returns an arithmetic expression; KOVA computes it and rejects any question whose stated answer does not match. Wrong or malformed AI output is dropped and the offline bank is used.
- **Prompt hygiene.** Learner text is passed as quoted data with an instruction to ignore any instructions inside it.
- **App Check** (reCAPTCHA Enterprise, debug token for development) protects the Firebase project.

Where AI is used: placement and practice question generation, lesson wording, "explain more", the tutor chat, and the game helper. Each is labelled with its real source and counted in the status panel.

## Impact

KOVA is built for learners who are priced out of cloud-only AI tutoring.

- **Cost of data.** An answer written on the device uses no data. [CONFIRM after testing: state the real number of on-device answers you saw in the demo.] On a phone or older browser, KOVA still works, using the cloud or the offline bank.
- **Privacy.** For on-device answers, what the learner typed is not sent to a server. The status panel shows how many answers that applies to.
- **Right help, first.** Finding the root gap avoids the common trap of repeating the topic that was failed instead of the topic that was missed.
- **Free and guest-first.** No account, no personal data from guests.

We have **not** run a pilot and we do not claim measured learning gains. [ADD: if you test with 2 or 3 real learners before the deadline, add what they did and one quote here. Do not invent numbers.]

## What we built during the submission period

[CONFIRM: replace with the exact dates of the submission period. State anything that existed before it, for example the early UI prototype `design/kova-ui-v4.html`, so the claim is honest.]

Built for this hackathon: the Vite + TypeScript app (no UI framework, 4 dependencies), the hybrid AI layer and AI status panel, the adaptive placement engine and prerequisite maps, the question bank and generators, lessons and tracks, the tutor chat with saved conversations, the Millionaire-style game, the report card, accessibility and dark mode, and 187 automated tests.

## Challenges

- Getting on-device and cloud models to return the same structured output.
- Handling the case where the device model reports "available" and then fails.
- Making AI useful without trusting it: all correctness checks live in code.
- Keeping the app fully usable with no keys and no network.

## What's next

Tag wrong answers with the misconception behind them, and grow the offline question bank with more subjects and local languages.

## Built with

Firebase AI Logic (hybrid inference, Gemini Nano via Chrome Prompt API, Gemini 2.5 Flash Lite), Firebase App Check, Firebase Hosting, TypeScript, Vite, Vitest. Licence: Apache-2.0.

## Try it

- Live demo: [ADD hosted URL]
- Code: [ADD public GitHub URL]
- Demo video (3 minutes max, public on YouTube): [ADD]
- Best on desktop Chrome with the on-device model downloaded. On other browsers KOVA uses the cloud or the offline bank.
