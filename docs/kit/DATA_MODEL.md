# Suggested Data Model

Keep MVP simple. Use TypeScript types and local fixtures first; migrate the required synchronized entities to Firestore only when needed.

## Core entities

### UserPreferences
- `preferredLanguage`: `en | fr | ar | es | pt`
- `learningPriority`: `personal | school | exam`
- `guestMode`: boolean
- `theme`: optional
- `dailyGoalMinutes`: number

### LearningTrack
- `id`
- `ownerId` (local guest key or authenticated UID; do not expose publicly)
- `title`
- `trackType`: `personal | school | exam`
- `countryCode`
- `curriculumId`
- `academicYear`
- `examType`
- `subjectIds`
- `moduleIds`
- `createdAt`
- `progressPercent`
- `status`

### Module
- `id`
- `subjectId`
- `title`
- `summary`
- `learningObjectives`
- `prerequisiteModuleIds`
- `difficulty`
- `estimatedMinutes`
- `videoResourceIds`
- `readingResourceIds`
- `questionSetId`

### VideoResource
- `id`
- `topicId`
- `youtubeVideoId`
- `title`
- `channel`
- `language`
- `level`
- `durationSeconds`
- `verifiedAt`
- `ratingAverage`
- `ratingCount`

### ReadingResource
- `id`
- `topicId`
- `title`
- `type`: `note | article | pdf | guide`
- `url` or `body`
- `contributorDisplayName`
- `licenseNote`
- `moderationStatus`: `pending | approved | rejected`

### Question
- `id`
- `moduleId`
- `type`: `multiple_choice | numeric | short_working | photo_working`
- `prompt`
- `options`
- `correctAnswer` (never sent to client before submission if server-backed)
- `explanation`
- `requiresWorking`
- `difficulty`
- `tags`

### QuizAttempt
- `id`
- `trackId`
- `moduleId`
- `answers`
- `score`
- `passed`
- `completedAt`
- `feedback`

### ProgressRecord
- `moduleId`
- `status`
- `bestScore`
- `attemptCount`
- `completedAt`
- `lastViewedAt`

### VideoRating
- `videoResourceId`
- `rating` (1–5)
- `createdAt`
- `anonymousOrOwnerKey`

### CommunityContribution
- `id`
- `topicId`
- `title`
- `description`
- `resourceType`
- `bodyOrUrl`
- `moderationStatus`
- `helpfulnessScore`
- `createdAt`

### AIInteractionMetadata
Store minimal metadata only:
- task type
- inference source as returned by SDK
- success/failure
- timestamp
- latency if available

Do not store full prompts or student images by default.

## Example curriculum catalogue

Country/curriculum data must be versioned and source-attributed. MVP may include clearly labelled sample Nigerian curriculum mappings. Do not assert exhaustive or official coverage until validated against authoritative curriculum documents.
