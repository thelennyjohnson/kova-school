# Hackathon Strategy and Demo Plan

## Core narrative

**KOVA is an adaptive school with an AI teacher that helps learners understand what they struggle with and practise until they improve—even when connectivity is unreliable.**

Do not pitch this as simply a video course website or chatbot.

## What judges should see

### 1. Complete learner journey
- Enter as guest.
- Choose Personal Learning.
- Select Mathematics.
- Complete a short placement quiz.
- Receive a recommended starting module and explanation.
- Open a module.
- Watch a curated YouTube lesson.
- Read supporting notes.
- Complete a five-question quiz.
- Fail one question.
- Ask KOVA AI to explain more.
- Receive an alternative explanation and fresh practice question.
- Submit a photo of handwritten working.
- See transcription/feedback and the maths validation status.
- See progress, XP and report card update.

### 2. Genuine hybrid AI
- Demonstrate on-device inference on a compatible Chrome desktop with local model available.
- Show actual SDK-reported inference source.
- Demonstrate cloud fallback.
- Explain unsupported local devices gracefully.
- Do not simulate or hardcode source labels.

### 3. Offline value
- Download/cache a lesson and question set.
- Disconnect the network.
- Complete the cached lesson and quiz.
- Show local progress update.
- Explain that cloud AI, YouTube streaming and community sync require connectivity unless local capability is actually available.

## Suggested three-minute video structure

0:00–0:20 — Problem: learners face gaps in foundational understanding and unreliable connectivity.

0:20–0:45 — Guest onboarding and placement quiz.

0:45–1:15 — Personalized track, YouTube lesson and reading resources.

1:15–1:45 — Quiz, incorrect answer and AI teacher explanation.

1:45–2:15 — Real local inference, then real cloud fallback with source indicators.

2:15–2:40 — Photo of handwritten working and cautious feedback/validation.

2:40–3:00 — Offline lesson/quiz and impact vision.

Adapt to the actual official submission video limit and rules. Verify the current official hackathon requirements before submitting.

## Four judging dimensions to address

### Technological implementation
Show actual Firebase AI Logic SDK usage at runtime, local inference and cloud fallback. Provide clean code and clear diagnostics.

### Design
Show a coherent, polished, responsive student journey. Prioritize clarity, accessibility and fast mobile performance.

### Potential impact
Explain why offline-first, free learning matters for underserved and out-of-school learners. Do not claim measured impact without evidence.

### Quality of idea
Show the distinctive combination of adaptive placement, AI tutoring, visible student working and hybrid inference.

## Submission checklist

Verify the official rules for:
- Eligible technology and category.
- Firebase AI Logic requirement.
- Public repository and open-source licence.
- Working deployed demo.
- Demo video duration and hosting.
- Project description and submission fields.
- Deadline and time zone.
- Any restrictions on use of pre-existing code or services.

Do not assume a prior year's rules remain unchanged.
