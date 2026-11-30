# Devpost submission copy: KOVA SCHOOL

# KOVA SCHOOL

**Free learning that finds the one gap behind your wrong answers, then teaches it. It keeps working when the internet does not.**

## Inspiration

I dropped out of university in Nigeria when I was 17. Long lectures in cramped, hot, noisy halls made learning feel like something to endure rather than something to love. But leaving school did not mean giving up on education. Before university, I had discovered free online courses, and they showed me that learning could be flexible, clear, practical, and free.

I wrote about choosing self-education at the time in [A Dropout's Guide to Self Education](https://thelennyjohnson.medium.com/a-dropouts-guide-to-self-education-632d2fbb22?source=user_profile_page---------1-------------f994a8d676aa-------------------------). More than seven years later, learning online has changed my life. I have worked with global companies including HubSpot, monday.com, and the Ethereum Foundation alongside people with many different educational paths. It increased my income and changed the course of my life and my family's life.

Talent is everywhere, but access to opportunity is not. In Nigeria, too many children and adults are out of school or cannot learn consistently because of cost, distance, unreliable internet, or classrooms that cannot meet every learner where they are. If free online learning could change my life, I believe it can create new possibilities for learners around the world. That is why KOVA School matters to me.

## What it does

KOVA School is an adaptive, AI-powered STEM learning app built for learners who need education to fit around real life. Learners can study at their own pace, follow school subjects, prepare for WAEC and JAMB, practise Mathematics, Physics, and English, and receive explanations when they get stuck.

KOVA begins with placement questions to understand what a learner knows, then helps them focus on gaps instead of repeating everything. Core lessons, practice questions, learner progress, and the app shell work offline as a PWA. When AI is available, KOVA can explain concepts, generate support, answer questions, and help learners understand maths working through text or an image.

## How we built it

I built KOVA School as a lightweight TypeScript and Vite web app designed to run well on everyday devices. It combines an offline question bank and adaptive placement engine; personalised Mathematics, Physics, and English tracks; lessons, quizzes, progress tracking, awards, and a learner profile; a PWA with local progress storage; and KOVA AI tutor support through Firebase AI Logic.

I also built features that make learning feel encouraging rather than intimidating: a friendly KOVA octopus mascot, short explanations, a Millionaire-style revision game, and a nature park that grows as the learner progresses. KOVA is designed to support multilingual learning choices, including Nigerian languages.

## How we use Firebase AI Logic

Every model call goes through one file, `src/ai/hybrid.ts`, using the Firebase AI Logic web SDK (`firebase/ai`) with `InferenceMode.PREFER_ON_DEVICE`:

- **Hybrid inference.** When Chrome has Gemini Nano available, KOVA's prompts run on the device. When it does not, the same request can fall back to the cloud (Gemini 3.5 Flash Lite). The learner does not have to choose.
- **Verified paths.** A real Cloud response and an on-device response while offline were both verified in the production app on 2026-11-30.
- **Honest source labels.** Each AI answer shows an "On device" or "Cloud" chip read from `result.response.inferenceSource`. We never guess or hardcode it.
- **AI status panel (footer).** A button at the bottom of every screen opens a panel with the active source, the on-device model download progress, a live count of answers written on the device versus in the cloud, average speed for each, a per-feature breakdown, and how often KOVA had to use its offline bank. It is a visible, measurable view of hybrid inference.
- **Structured output on both paths.** Question and lesson generation use a JSON schema: `responseConstraint` for the on-device model and `responseJsonSchema` for the cloud model, so both paths return the same shape.
- **Safety net.** The SDK falls back to the cloud when the device model is unavailable, but not when it is "available" and then fails. We catch that case and retry in the cloud, with a timeout and a pause after repeated failures, so a learner never sees a spinner forever.
- **The model never decides what is correct.** For maths, the model also returns an arithmetic expression; KOVA computes it and rejects any question whose stated answer does not match. Wrong or malformed AI output is dropped and the offline bank is used.
- **Prompt hygiene.** Learner text is passed as quoted data with an instruction to ignore any instructions inside it.
- **App Check** (reCAPTCHA Enterprise, debug token for development) protects the Firebase project.

Where AI is used: placement and practice question generation, lesson wording, "explain more", the tutor chat, and the game helper. Each is labelled with its real source and counted in the status panel.

## Challenges we ran into

Activating AI was harder than expected. I did not initially realise billing had to be enabled for the API flow I was testing, and the setup spans several dashboards. Clearer billing and quota guidance at the start would have helped.

The deeper product challenge was designing for low-connectivity learning without pretending AI is always available. On-device models need to download, cloud models can face rate limits, and not every learner has a reliable connection. KOVA therefore keeps the curriculum, practice bank, progress, and lessons usable offline. I also had to balance personalisation with simplicity, so learners feel guided rather than overwhelmed by dashboards or technical language.

## Accomplishments that we're proud of

I am proud that KOVA School is more than an AI chat interface. It is the app I wanted when I left school confused about what my future held.

KOVA combines adaptive placement, structured lessons, quizzes, personalised progress, offline support, learner profiles, revision games, and supportive explanations. Most importantly, it is built around the belief that education should continue even when data is expensive or the internet disappears.

## What we learned

Offline-first is not a backup feature. For many learners, it is the difference between being able to learn and being left behind.

I also learned that AI is most useful when it supports a real learning system. A good answer is not enough: learners need practice, feedback, repetition, confidence, and a gentle path forward after mistakes. Personally, building KOVA School reminded me that access to free education did not just teach me skills; it gave me options. I want to help give those options to other people.

## What we built during the submission period

During the hackathon, I substantially developed KOVA School into a working web application: its hybrid Firebase AI Logic layer and AI-status panel; adaptive placement and prerequisite maps; offline question bank and lesson tracks; tutor chat with saved conversations; the Millionaire-style game; PWA and offline support; a report card; accessibility and dark-mode support; the KOVA Park progress experience; and automated tests. The repository includes an earlier UI prototype in `design/`; the working application and the features described above were developed and integrated for this submission.

## What's next for KOVA School

I want KOVA School to become a learning companion and community for students and out-of-school learners around the world. Next priorities are reliable AI tutoring, more WAEC, JAMB, SAT, and standardised-test content, additional subjects, full local-language support for Hausa, Igbo, and Yoruba, teacher and parent tools, deeper offline content packs, and partnerships with schools, community centres, and organisations serving out-of-school children.

KOVA School began with a personal question: what if every learner could access the kind of free, flexible education that changed my life? KOVA School is building that future.

## Built with

Firebase AI Logic, Gemini Nano via Chrome Prompt API, Gemini 3.5 Flash Lite, Firebase App Check, TypeScript, Vite, Vercel, HTML, CSS, and Vitest. Licence: Apache-2.0.

## Try it

- Live demo: [kovaschool.vercel.app](https://kovaschool.vercel.app/)
- Code: [github.com/thelennyjohnson/kova-school](https://github.com/thelennyjohnson/kova-school)
- Demo video: [Watch on YouTube](https://youtu.be/-nCg4GgBWgI)
- Best on desktop Chrome with the on-device model downloaded. On other browsers KOVA uses the cloud or the offline bank.
