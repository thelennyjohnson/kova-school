# KOVA SCHOOL: 3-minute demo script (English)

Target length 2:55 to 3:00. Hard limit 3:00 (Devpost). Record on **desktop Chrome**, window about 1280x800, light theme, public YouTube upload.

## Before you record (10 minutes, once)
1. Use the **deployed https link**, not localhost, so the offline beat is real.
2. Profile A ("on-device"): Chrome with Gemini Nano already downloaded (chrome://on-device-internals shows it ready). Open KOVA, click anything once so the model is warm.
3. Profile B ("cloud"): a second Chrome profile with no model. Open KOVA there once, so it is saved for offline too. Keep it in a second window, ready.
4. In profile A, start from a clean state: DevTools > Application > Clear site data, then reload (the service worker re-saves the app). Footer panel: press **Reset** so the counts start at zero.
5. Close other tabs, silence notifications, hide bookmarks bar. Do one dry run with a timer.
6. Do not show keys, the `.env` file or the Firebase console.

## Shot by shot

| Time | On screen | Say (read it, do not improvise) |
|---|---|---|
| 0:00-0:20 | Welcome page, then slow scroll of the Menu | "Many learners in Nigeria are not stuck on today's lesson. They are stuck on an idea from two years ago that nobody noticed they missed. Data is expensive, and a child's questions to an AI are personal. KOVA SCHOOL is a free learning app built for that." |
| 0:20-0:50 | Continue as guest, pick Mathematics, start placement. Answer one wrong on purpose. Show the "questions left" loader. Result screen: strengths and **root gap** | "KOVA asks a short adaptive test. When I get a decimals question wrong, it does not just repeat decimals. It walks a map of prerequisites to the earliest idea where my understanding breaks, here place value. That is my root gap, and my track starts there." |
| 0:50-1:20 | Open KOVA AI (tutor). Pick the starter about the gap. Ask: "How do I add decimals?" Reply arrives; point at the **On device** chip | "This is KOVA AI. It knows my gaps and the lesson I am on, and it guides me instead of handing over answers. Look at the chip: On device. That label is read from Firebase AI Logic's `inferenceSource`, never guessed. This answer ran on my laptop and used no data." |
| 1:20-1:45 | Scroll to the footer, click **AI status**. Show source, counts (on device vs cloud), average speed, per-feature rows | "Every answer is counted. Here you can see how many were written on the device versus in the cloud, and how fast. Hybrid inference, made visible." Close with Esc. |
| 1:45-2:10 | Switch to the profile B window (no model). Ask the same tutor question. Chip says **Cloud**. Open the panel: Cloud count is 1 | "On a phone or a browser without the model, the same call falls back to the cloud automatically. Same app, same prompt, and the chip changes to Cloud. The learner does not have to choose." |
| 2:10-2:30 | Back to profile A. Menu > Millionaire > Play. Use 50:50, then Ask KOVA AI, lock an answer | "Practice can be a game. Questions are written by the AI, but the code checks every answer. The model never decides what is correct. If a question fails the check, KOVA uses its offline bank." |
| 2:30-2:50 | Open footer panel: point at **Offline: ready**. DevTools > Network > **Offline**, reload. App still opens. Open a lesson and answer a quiz question | "KOVA is a PWA. After one visit it opens with no internet, and the panel shows what is really saved. Wi-Fi is off and I am still learning. Honest limits: videos and cloud AI need internet, and on-device AI needs the model already downloaded." |
| 2:50-3:00 | Optional (2 s): open the profile menu to show streak, XP and the music picker, then Menu and end card (repo URL and live link) | "Free, private on-device, works offline. KOVA SCHOOL. Built with Firebase AI Logic." |

## If something goes wrong on the take
- **Chip shows Cloud in profile A:** the model is not ready. Wait for the panel to say the device model is ready, or record the Cloud beat first and cut order in editing.
- **Tutor reply is slow:** the first on-device call downloads or warms the model. Ask one throwaway question before recording.
- **Offline reload fails:** you were not on the deployed https site, or the first visit did not finish. Reload online once, check the panel says "Offline: ready", try again.
- Never claim learning gains or a pilot. Say only what the screen shows.

## Claims you may make (all checked in this build)
- Source chip is read from the SDK. Maths correctness is decided by code. The app works with no keys and no network (bank of 470 questions). 62 concepts in the prerequisite map (32 Maths, 16 Physics, 14 English).

## Claims to avoid unless you saw them on the take
- Any speed number, any "x answers saved data" figure, any real-learner result.
