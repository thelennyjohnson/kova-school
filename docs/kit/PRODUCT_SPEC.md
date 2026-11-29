# KOVA SCHOOL — Product Specification MVP 1

## 1. Product statement

KOVA SCHOOL is a free, mobile-first, adaptive learning platform. Learners choose what they want to achieve, take a placement assessment, receive a recommended learning path, study through free videos and reading resources, practise with AI support, demonstrate their reasoning and track progress.

**Positioning:** An adaptive school with an AI teacher that helps each learner understand what they struggle with and practise until they improve, including in low-connectivity environments.

## 2. Users and entry modes

### Guest learner
- Default and lowest-friction entry.
- No account, email, phone, full name, birth date or precise location required.
- Can complete onboarding, placement, tracks, lessons and quizzes.
- Progress stored locally on the device.
- No public profile, public leaderboard identity or community posting.
- Can optionally choose a nickname stored locally for the demo.

### Google account
- Google sign-in through Firebase Authentication, when configured.
- Intended for adults or appropriately consented/guardian-managed child accounts.
- Sync learning tracks and progress.
- Google sign-in is optional, not a condition for accessing learning.
- Google authentication alone does not establish parental consent.

### Parent/guardian
- Explain that a production child-account workflow requires verified guardian consent and a legally reviewed process.
- MVP may present a guardian information/interest flow and a prototype child-profile management UI.
- Do not enable cloud child-account creation or child data sync unless consent verification and approval have actually been implemented.
- Parent view can display a sample report card in demo mode, clearly marked as sample data.

### Schools
- A public "For Schools" page describing potential adoption.
- Enquiry button opens an email addressed to `hibytemojo@gmail.com`.
- Subject: `KOVA SCHOOL Partnership Enquiry`.
- No school admin portal in MVP.

## 3. Onboarding priority

Ask: "What brings you to KOVA?"

Options:
1. Personal Learning.
2. School Learning.
3. Exam Preparation.

### Personal Learning
- Choose one or more subjects/topics: Mathematics, Physics, Chemistry, Biology, English, Computer Science.
- Offer "Let KOVA choose for me".
- For AI-selected tracks, ask a few lightweight questions about goals and current confidence.
- Use fixture-driven recommendations initially; AI can personalize explanations and suggest a next activity.

### School Learning
- Select country.
- Select school level.
- Select class/grade/year.
- Select subjects.
- Select curriculum for the selected country and academic year.
- Explain that curriculum catalogue coverage is limited in MVP and do not falsely claim official completeness.
- Nigeria is the initial populated example.

### Exam Preparation
- Select country, exam, target date (optional) and subjects.
- Nigerian sample exams: WAEC, NECO, JAMB.
- Create a preparation track with modules, practice quizzes and upcoming milestones.
- Do not claim to reproduce official examination papers unless properly licensed.

## 4. Placement

- Short placement quiz per selected subject or track.
- Show one question at a time, progress and answer feedback.
- Use curated, tagged questions and deterministic scoring.
- Do not infer a complete ability profile from one question.
- Result page shows strengths, gaps, recommended starting modules and why they were recommended.
- The initial placement algorithm can use rules over question tags and difficulty.

## 5. Homepage

The homepage includes:
- Welcome message and learner level.
- Language selector.
- XP, streak and daily goal.
- Daily task / "something to do today".
- My Learning Tracks, each with progress and Continue button.
- Create New Track.
- Upcoming tests and exam milestones.
- Report Card summary and detailed report.
- Recent activity and subject strengths / topics to revisit.
- Optional weekly progress chart.
- No public exposure of a child's identity.

Tracks can be created after onboarding and can coexist.

## 6. Learning tracks and modules

Example Mathematics track:
1. Number sense and place value.
2. Fractions.
3. Decimals.
4. Percentages.
5. Ratios.
6. Algebra foundations.

Each module has:
- Title, summary, learning objectives and estimated duration.
- Resource/video recommendations.
- Reading notes and references.
- Five-question assessment.
- Question bank and pass status.
- Completion and XP status.
- Remediation path.

## 7. Module player

### Watch & Learn tab
- YouTube iframe embed using a curated, valid video ID.
- Video title, creator/channel label and language.
- "Find another video" button swaps to another curated video for the same objective.
- Optional 1–5 star rating.
- Show aggregate rating only when there are enough genuine ratings.
- If a video cannot be embedded, show a safe link to YouTube and an alternative resource.
- Do not scrape YouTube or invent video IDs.

### Reading Resources tab
- Notes, articles, study guides and PDF links.
- Clearly identify source, author/contributor and license/permission where known.
- Link to resources unless KOVA has redistribution rights.
- Only free-to-access resources.
- Do not upload or redistribute copyrighted material without permission.

### Community notes
- Submit note/resource title, topic, description, type and content/link.
- MVP contributions enter `pending_review` state.
- Only approved contributions become visible to other learners.
- Users earn contribution reputation for approved, helpful resources, not raw upload volume.
- No direct messaging, public student contact details or unmoderated uploads.

## 8. Assessment and practice

Every learning module has a five-question assessment. The five questions may be a mix of MCQ and short-answer/worked-solution prompts. Some higher-level questions should require a written explanation or photograph of working.

- 80% pass threshold: 4/5 or better.
- Below 80%: show explanations, recommend reviewing the video/notes and allow a fresh retry.
- Passing marks the module complete and unlocks the next module.
- Students can revisit completed modules.
- Use deterministic grading for fixed MCQs.
- For short answers, use deterministic validators where possible.
- For image-based working, AI can transcribe and explain likely steps; a maths engine or rules should validate supported mathematics.
- If handwriting is unclear, ask the student to confirm the transcription.
- Never let an LLM alone be the final authority for mathematical correctness.

### Practice with AI
After a quiz, show "Practise with KOVA AI":
- Explain my mistake.
- Explain it more simply.
- Show another worked example.
- Give me a similar question.
- Let me submit a photo of my working.

The AI tutor must use the question, expected answer, student's response, topic, level and concise learning context. Do not send unnecessary personal information.

## 9. Gamification

- XP for lessons and quizzes.
- Streak and daily goal.
- Levels and badges.
- Weekly challenge.
- Progress celebration.
- Subject mastery.
- Sample leaderboard can be shown in demo but should be opt-in, nickname-only and disabled for child/guest profiles by default.
- Reward learning and improvement, not screen time.

## 10. Language support

Five UI languages:
- English (default)
- French
- Arabic
- Spanish
- Portuguese

Requirements:
- Use proper i18n dictionaries, not scattered conditionals.
- Changing language translates static interface text.
- Support RTL layout for Arabic.
- Clearly label the original language of YouTube videos.
- Do not imply that the language selector automatically translates video audio.
- AI explanations can be requested in the selected language, subject to model capability and tested quality.
- For production, have translations reviewed by fluent speakers.

## 11. Offline-first

Must remain useful without connectivity:
- App shell.
- Previously downloaded lesson text.
- Cached question bank.
- Quiz scoring.
- Saved notes.
- Local progress.
- Queued non-sensitive actions where appropriate.

Online-required:
- Cloud AI.
- Community sync.
- YouTube streaming.
- Cloud photo analysis.
- Google sign-in.

On-device AI is only available when the browser/device supports it and the model is installed/available. Do not claim all inexpensive Android phones support local AI.

## 12. School contact

"Bring KOVA to your school" page:
- Short explanation of institutional use.
- Benefits: curriculum-aligned learning, diagnostics, learning tracks, progress reports and AI-supported practice.
- Contact email: `hibytemojo@gmail.com`.
- Mailto link with prefilled subject and body.
